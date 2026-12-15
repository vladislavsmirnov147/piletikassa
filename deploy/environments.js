export const ENVIRONMENTS = {
  development: {
    cache: 'off',
    err: 'teade ja virn',
    logLevel: 'debug'
  },
  test: {
    cache: 'off',
    err: 'teade ja virn',
    logLevel: 'warn'
  },
  production: {
    cache: 'on',
    err: 'ainult id, mitte virn',
    logLevel: 'info'
  }
};

export const NODE_ENV_EFFECT = [
  'Express peidab tootmises kliendi eest veateate ja virna jälje.',
  'Express lülitab tootmises sisse mallide vahemälu.',
  'npm jätab tootmises vaikimisi arendussõltuvused välja.'
];

export function readEnvConfig(env = process.env) {
  const name = env.NODE_ENV ?? 'development';

  if (!Object.hasOwn(ENVIRONMENTS, name)) {
    throw new RangeError(`Tundmatu keskkond: ${name}`);
  }

  for (const key of ['DB_URL', 'SESSION_SECRET']) {
    if (typeof env[key] !== 'string' || !env[key].trim()) {
      throw new Error(`Puuduv kohustuslik seade: ${key}`);
    }
  }

  const port = Number(env.PORT ?? 3000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new RangeError('Vigane PORT');
  }

  const pool = Number(env.DB_POOL ?? 10);

  if (!Number.isInteger(pool) || pool < 1) {
    throw new RangeError('Vigane DB_POOL');
  }

  const config = ENVIRONMENTS[name];

  return {
    env: name,
    port,
    dbUrl: env.DB_URL,
    sessionSecret: env.SESSION_SECRET,
    pool,
    logLevel: env.LOG_LEVEL ?? config.logLevel,
    cache: config.cache,
    err: config.err
  };
}

export function isAllowedDefault(name) {
  return [
    'PORT',
    'LOG_LEVEL',
    'NODE_ENV',
    'DB_POOL'
  ].includes(name);
}

export const JOBS = [
  'os_updates',
  'runtime_updates',
  'https',
  'firewall',
  'restart',
  'scaling',
  'deployment',
  'backups',
  'application'
];

export const HOSTING = {
  paas: {
    name: 'PaaS',
    yours: ['backups', 'application'],
    included: [
      'os_updates',
      'runtime_updates',
      'https',
      'firewall',
      'restart',
      'scaling',
      'deployment'
    ],
    price: 'Tasuta kiht või tasuline teenuseplaan'
  },
  vps: {
    name: 'VPS',
    yours: [...JOBS],
    included: [],
    price: 'Virtuaalmasina ja võrguressursside hind'
  },
  edge: {
    name: 'Serv',
    yours: ['application'],
    included: JOBS.filter(job => job !== 'application'),
    price: 'Tasuta kvoot või kasutuspõhine hind'
  }
};

export function jobsForYou(choice) {
  if (!Object.hasOwn(HOSTING, choice)) {
    throw new RangeError(`Tundmatu majutus: ${choice}`);
  }

  const hosting = HOSTING[choice];

  return {
    choice,
    jobs: [...hosting.yours],
    jobCount: hosting.yours.length,
    included: [...hosting.included],
    includedCount: hosting.included.length
  };
}

export function adviseHosting({
  learningGoal = false,
  team = 1,
  needsFilesystem = false
} = {}) {
  if (learningGoal) {
    return 'vps';
  }

  if (needsFilesystem || team > 1) {
    return 'paas';
  }

  return 'edge';
}