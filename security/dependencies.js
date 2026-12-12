import { RANGE, INSTALL, BUILT_IN } from '../materials/dependency-tables.js';

export { RANGE, INSTALL, BUILT_IN };

export const RED_FLAGS = [
  {
    id: 'typosquatting',
    why: 'Tüpo-skvottimine kasutab tuntud paketiga sarnast nime.'
  },
  {
    id: 'new',
    why: 'Väga uuel paketil puudub pikk kasutusajalugu.'
  },
  {
    id: 'postinstall',
    why: 'Postinstall käivitab koodi sinu õigustega.'
  },
  {
    id: 'no_repository',
    why: 'Ilma hoidlata on lähtekoodi raskem kontrollida.'
  },
  {
    id: 'few_downloads',
    why: 'Väheste kasutajatega paketti on vähem kontrollitud.'
  },
  {
    id: 'abandoned',
    why: 'Hüljatud pakett ei pruugi saada turvaparandusi.'
  }
];

export function gradePackage(pkg = {}) {
  const findings = [];

  if (pkg.typosquatting === true) {
    findings.push('typosquatting');
  }

  if (typeof pkg.ageInDays === 'number' &&
      pkg.ageInDays < 30) {
    findings.push('new');
  }

  if (pkg.postinstall === true) {
    findings.push('postinstall');
  }

  if (Object.hasOwn(pkg, 'store') && !pkg.store) {
    findings.push('no_repository');
  }

  if (typeof pkg.downloadsPerWeek === 'number' &&
      pkg.downloadsPerWeek < 1000) {
    findings.push('few_downloads');
  }

  if (typeof pkg.lastReleaseMonthsAgo === 'number' &&
      pkg.lastReleaseMonthsAgo >= 24) {
    findings.push('abandoned');
  }

  return {
    ok: findings.length === 0,
    findings
  };
}

export function readAudit(report) {
  const metadata = report?.metadata ?? {};
  const vulnerabilities = metadata.vulnerabilities ?? {};

  const packages = metadata.dependencies?.total ?? 0;

  const weaknesses = vulnerabilities.total ??
    ['info', 'low', 'moderate', 'high', 'critical']
      .reduce((sum, key) => sum + (vulnerabilities[key] ?? 0), 0);

  const hard = (vulnerabilities.high ?? 0) +
    (vulnerabilities.critical ?? 0);

  const ratioPercent = packages > 0
    ? Math.round(weaknesses / packages * 1000) / 10
    : 0;

  return {
    packages,
    weaknesses,
    hard,
    ratioPercent,
    breaksBuild: hard > 0
  };
}

export const NEVER_LOGGED = [
  'password',
  'passwordHash',
  'authorization',
  'cookie',
  'set-cookie',
  'token',
  'accessToken',
  'refreshToken',
  'sessionId',
  'secret',
  'apiKey',
  'privateKey',
  'email',
  'phone',
  'personalCode',
  'address',
  'creditCard',
  'firstName',
  'lastName',
  'fullName',
  'connectionString',
  'dbPassword',
  'csrfToken',
  'resetToken'
];

function normaliseKey(key) {
  return key.toLowerCase().replace(/[-_\s]/g, '');
}

const blockedKeys = new Set(
  NEVER_LOGGED.map(normaliseKey)
);

export function scrubForLog(value) {
  const visited = new WeakSet();

  function clean(item) {
    if (item === null || typeof item !== 'object') {
      return item;
    }

    if (visited.has(item)) {
      return '[ringviide]';
    }

    visited.add(item);

    if (Array.isArray(item)) {
      const result = item.map(clean);
      visited.delete(item);
      return result;
    }

    const result = Object.fromEntries(
      Object.entries(item).map(([key, val]) => [
        key,
        blockedKeys.has(normaliseKey(key))
          ? '[eemaldatud]'
          : clean(val)
      ])
    );

    visited.delete(item);
    return result;
  }

  return value !== null && typeof value === 'object'
    ? clean(value)
    : {};
}

export const AI_REVIEW = [
  {
    what: 'SQL ja käsurea sisend',
    check: 'Kontrolli, et sisendit ei liideta päringu ega käsuga.'
  },
  {
    what: 'HTML-väljund',
    check: 'Kontrolli innerHTML kasutamist ja väljundi põgendamist.'
  },
  {
    what: 'Ligipääsuõigused',
    check: 'Kontrolli kasutaja rolli ja konkreetse objekti omanikku.'
  },
  {
    what: 'Veakäsitlus',
    check: 'Kontrolli, et catch ei neelaks vigu vaikides alla.'
  },
  {
    what: 'Väljamõeldud paketinimi',
    check: 'Kontrolli enne paigaldamist paketi olemasolu ja päritolu.'
  },
  {
    what: 'Saladused lähtekoodis',
    check: 'Kontrolli, et saladused tulevad keskkonnamuutujatest.'
  }
];

export const NOT_IN_PROMPT = [
  'Paroolid ja API-võtmed',
  'Privaatsed võtmed ja ühendusstringid',
  'Klientide isikuandmed',
  'Päris andmebaasi väljavõtted',
  'Konfidentsiaalne lähtekood',
  'Parandamata turvaaukude üksikasjad'
];

export function reviewPoints(code) {
  const source = String(code ?? '');

  const rules = [
    {
      id: 'innerHTML',
      pattern: /\binnerHTML\s*=/g
    },
    {
      id: 'shell_concat',
      pattern: /\bexec(?:Sync)?\s*\([^;\n]*\+/g
    },
    {
      id: 'empty_catch',
      pattern: /\bcatch\s*(?:\([^)]*\))?\s*\{\s*\}/g
    },
    {
      id: 'sql_concat',
      pattern: /\b(?:query|execute)\s*\([^;\n]*\+/g
    },
    {
      id: 'hardcoded_secret',
      pattern: /\b(?:password|apiKey|secret|privateKey)\s*[:=]\s*["'][^"'\r\n]+["']/gi
    }
  ];

  const candidates = [];

  for (const rule of rules) {
    for (const match of source.matchAll(rule.pattern)) {
      candidates.push({
        type: rule.id,
        line: source.slice(0, match.index).split('\n').length
      });
    }
  }

  return {
    candidateCount: candidates.length,
    candidates,
    inToken: 'KANDIDAADID, mitte kinnitatud leiud. Vajalik käsitsi ülevaatus.'
  };
}