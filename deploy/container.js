import { matchesGlob } from 'node:path';

export const NAIVE = `FROM node:22
WORKDIR /app
COPY . .
RUN npm install
EXPOSE 3000
CMD ["node", "server.js"]
`;

export const NAIVE_FLAWS = [
  'Suur baaskujutis sisaldab liigseid tööriistu.',
  'Koodi kopeerimine enne paigaldust tühistab vahemälu.',
  'npm install võib muuta lukustusfaili.',
  'Lõppkujutis sisaldab arendussõltuvusi.'
];

export const MULTISTAGE = `FROM node:22 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY server.js ./
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist/server.cjs ./server.cjs
USER node
EXPOSE 3000
CMD ["node", "server.cjs"]
`;

export function layerOrder(steps) {
  let codeCopied = false;

  for (const raw of steps) {
    const step = raw.trim();

    if (/^FROM\s/i.test(step)) {
      codeCopied = false;
      continue;
    }

    if (/^COPY\s/i.test(step)) {
      if (
        !step.includes('--from=') &&
        !/^COPY\s+package(?:\.json|\*\.json)/i.test(step)
      ) {
        codeCopied = true;
      }
    }

    if (
      /^RUN\s+npm\s+(ci|install)\b/i.test(step) &&
      codeCopied
    ) {
      return {
        ok: false,
        reason: 'Koodi muutmine tühistab vahemälu ja sõltuvused paigaldatakse uuesti.'
      };
    }
  }

  return {
    ok: true,
    reason: 'Sõltuvused paigaldatakse enne rakenduse koodi kopeerimist.'
  };
}

export function buildTime({
  installS = 0,
  copyS = 0,
  codeChange = false,
  orderOk = true
} = {}) {
  if (
    !Number.isFinite(installS) ||
    !Number.isFinite(copyS) ||
    installS < 0 ||
    copyS < 0
  ) {
    throw new RangeError('Vigane ehitusaeg');
  }

  const seconds = !codeChange
    ? 0
    : orderOk
      ? copyS
      : installS + copyS;

  return {
    seconds,
    savedSeconds: codeChange && orderOk ? installS : 0
  };
}

export const DOCKERIGNORE = [
  'node_modules',
  '.git',
  '*.log',
  '.env',
  '.env.*',
  'dist',
  'coverage'
];

function ignored(path, patterns) {
  const clean = path
    .replaceAll('\\', '/')
    .replace(/^\.\//, '');

  const parts = clean.split('/');

  return patterns.some(pattern => {
    const rule = pattern
      .trim()
      .replace(/\/$/, '');

    if (!rule || rule.startsWith('#')) {
      return false;
    }

    if (!rule.includes('/')) {
      return parts.some(part =>
        matchesGlob(part, rule)
      );
    }

    return parts.some((_, index) =>
      matchesGlob(
        parts.slice(0, index + 1).join('/'),
        rule
      )
    );
  });
}

export function contextSize(
  files,
  patterns = DOCKERIGNORE
) {
  if (typeof patterns === 'string') {
    patterns = patterns.split(/\r?\n/);
  }

  let bytes = 0;
  let fileCount = 0;
  let excluded = 0;
  let savedBytes = 0;

  for (const file of files) {
    if (
      !Number.isFinite(file.bytes) ||
      file.bytes < 0
    ) {
      throw new RangeError('Vigane faili suurus');
    }

    if (ignored(file.path, patterns)) {
      excluded++;
      savedBytes += file.bytes;
    } else {
      fileCount++;
      bytes += file.bytes;
    }
  }

  return {
    bytes,
    fileCount,
    excluded,
    savedBytes
  };
}

export const CI_VS_INSTALL = {
  'npm install': {
    repeatable: false,
    lockRequired: false,
    changesLock: true,
    cleanInstall: false,
    purpose: 'Arendus ja sõltuvuste muutmine'
  },

  'npm ci': {
    repeatable: true,
    lockRequired: true,
    changesLock: false,
    cleanInstall: true,
    purpose: 'CI/CD ja korratav ehitus'
  }
};

export function isRepeatable({
  lockFileExists = false,
  cmd
} = {}) {
  if (!lockFileExists) {
    return {
      repeatable: false,
      reason: 'Ilma lukustusfailita sõltub tulemus juhusest.'
    };
  }

  if (cmd !== 'npm ci') {
    return {
      repeatable: false,
      reason: 'npm install võib muuta sõltuvuste versioone ja lukustusfaili.'
    };
  }

  return {
    repeatable: true,
    reason: 'npm ci kasutab lukustusfailis määratud sõltuvusi.'
  };
}