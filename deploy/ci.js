import { createHash } from 'node:crypto';

export const STEPS = [
  'npm ci',
  'lint',
  'tests (node --test)',
  'npm audit',
  'build',
  'deploy'
];

export function runPipeline(steps, results) {
  const ran = [];

  for (const step of steps) {
    ran.push(step);

    if (results[step] !== true) {
      return {
        succeeded: false,
        failed: step,
        ran,
        skipped: steps.length - ran.length
      };
    }
  }

  return {
    succeeded: true,
    failed: null,
    ran,
    skipped: 0
  };
}

export function doesDeploy({
  branch,
  testsGreen,
  env = 'production',
  approved = false
} = {}) {
  if (branch !== 'main') {
    return {
      deploys: false,
      reason: 'ainult main haru'
    };
  }

  if (testsGreen !== true) {
    return {
      deploys: false,
      reason: 'testid ei ole rohelised'
    };
  }

  if (!['production', 'staging'].includes(env)) {
    return {
      deploys: false,
      reason: 'tundmatu keskkond'
    };
  }

  if (env === 'production' && approved !== true) {
    return {
      deploys: false,
      reason: 'tootmine vajab kinnitust'
    };
  }

  return {
    deploys: true,
    reason: 'kõik tingimused täidetud'
  };
}

export const WORKFLOW_RULES = {
  needs: 'Juurutus ootab ehituse ja testide lõppu.',
  if: 'Juurutamine toimub ainult main harust.',
  environment: 'Keskkond määrab kinnitajad ja saladused.',
  install: 'npm ci tagab lukustusfaili kasutamise.'
};

export function checkWorkflow(yaml) {
  const errors = [];

  const source = String(yaml)
    .split(/\r?\n/)
    .filter(line => !line.trim().startsWith('#'))
    .join('\n');

  const deploy = source.match(
    /^  deploy:\s*\r?\n([\s\S]*?)(?=^  \S|$)/m
  );

  const deployBlock = source
    .split(/\r?\n/)
    .slice(
      source.split(/\r?\n/)
        .findIndex(line => /^  deploy:\s*$/.test(line)) + 1
    );

  const lines = [];

  for (const line of deployBlock) {
    if (/^  \S/.test(line)) {
      break;
    }

    lines.push(line);
  }

  const block = deploy ? lines.join('\n') : '';

  if (!/^\s+needs:\s*(?:build|\[build\])\s*$/m.test(block)) {
    errors.push('Puudub needs: build');
  }

  if (!/^\s+if:.*refs\/heads\/main/m.test(block)) {
    errors.push('Puudub main haru tingimus');
  }

  if (!/^\s+environment:\s*production\s*$/m.test(block)) {
    errors.push('Puudub environment: production');
  }

  if (!/^\s*-\s*run:\s*npm ci\s*$/m.test(source)) {
    errors.push('Puudub npm ci');
  }

  return {
    ok: errors.length === 0,
    errors
  };
}

export const FLAGS = {
  new_checkout: {
    percent: 10,
    owner: 'checkout',
    expires: '2026-10-01'
  },

  dark_theme: {
    percent: 100,
    owner: 'frontend',
    expires: '2026-09-30'
  },

  new_search: {
    percent: 0,
    owner: 'search',
    expires: '2026-12-31'
  }
};

export function flagDecision({
  flag,
  userId
}) {
  if (!Object.hasOwn(FLAGS, flag)) {
    throw new RangeError(`Tundmatu lipp: ${flag}`);
  }

  const percent = FLAGS[flag].percent;

  if (percent === 0) {
    return false;
  }

  if (percent === 100) {
    return true;
  }

  const hash = createHash('sha256')
    .update(`${flag}:${userId}`)
    .digest();

  const bucket = hash.readUInt32BE(0) % 10000;

  return bucket < percent * 100;
}

export function staleFlags(
  flags = FLAGS,
  now = new Date()
) {
  return Object.entries(flags)
    .filter(([, config]) =>
      new Date(config.expires) < now
    )
    .map(([name, config]) =>
      `${name}: omanik ${config.owner}, tähtaeg ${config.expires}`
    );
}

export const SECRET_PLACE = {
  inRepo: {
    estimate: 'VALE: saladus on Git-ajaloos ja lekib kõigile hoidla lugejatele.',
    visibleTo: 'Hoidla lugejad ja koopiate omanikud'
  },

  inImage: {
    estimate: 'VALE: saladus on kujutisest välja loetav.',
    visibleTo: 'Kujutise kasutajad'
  },

  asBuildArg: {
    estimate: 'VALE: ARG võib jääda ehituse ajalukku ja metaandmetesse.',
    visibleTo: 'Ehituse ja kujutise andmete lugejad'
  },

  atRuntime: {
    estimate: 'ÕIGE: saladus antakse rakendusele käivitamisel.',
    visibleTo: 'Rakendus ja volitatud administraatorid'
  }
};

export function secretsInDockerfile(dockerfile) {
  const candidates = [];

  const lines = String(dockerfile)
    .split(/\r?\n/);

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index].trim();

    const instruction = line.match(
      /^(ENV|ARG)\s+(.+)$/i
    );

    if (!instruction) {
      continue;
    }

    const names = instruction[2].match(
      /\b[A-Z_][A-Z0-9_]*\b/gi
    ) ?? [];

    const secretName = names.find(name =>
      /SECRET|PASSWORD|PASSWD|TOKEN|API_KEY|PRIVATE_KEY|DB_URL|DATABASE_URL/i.test(name)
    );

    if (secretName) {
      candidates.push({
        row: index + 1,
        instruction: instruction[1].toUpperCase(),
        name: secretName,
        reason: 'Võimalik saladus kujutises'
      });
    }
  }

  return candidates;
}

export const LIFECYCLE = [
  'loo saladus',
  'hoia turvaliselt',
  'anna vähim vajalik ligipääs',
  'vaheta regulaarselt',
  'tühista vana saladus'
];

export function leakSteps({
  whereLeaked
} = {}) {
  const steps = [
    'vaheta saladus',
    'tühista vana saladus'
  ];

  if (whereLeaked === 'repo') {
    steps.push(
      'Ainult failist kustutamine EI aita, sest saladus jääb Git-ajalukku.'
    );
  }

  if (whereLeaked === 'image') {
    steps.push(
      'Ehita uus kujutis ilma saladuseta.',
      'Eemalda lekkinud kujutis kasutusest ja registrist.'
    );
  }

  steps.push(
    'Kontrolli logisid ja võimalikku väärkasutust.',
    'Uuenda rakenduse seadistust.',
    'Kontrolli, et vana saladus enam ei tööta.'
  );

  return steps;
}