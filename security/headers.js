import { HEADERS, REMOVE } from '../materials/headers-table.js';

export { HEADERS, REMOVE };

export function securityHeaders({
  csp = "default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'",
  hstsSeconds = 31536000
} = {}) {
  return {
    'Content-Security-Policy': csp,
    'Strict-Transport-Security': `max-age=${hstsSeconds}; includeSubDomains`,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'X-Frame-Options': 'DENY'
  };
}

export function gradeHeaders(headers) {
  const values = new Map(
    Object.entries(headers).map(([name, value]) => [
      name.toLowerCase(),
      value
    ])
  );

  const missing = Object.keys(HEADERS).filter(
    name => !values.get(name.toLowerCase())
  );

  const tooMuch = REMOVE.filter(
    name => values.has(name.toLowerCase())
  );

  return {
    ok: missing.length === 0 && tooMuch.length === 0,
    missing,
    tooMuch
  };
}

export const LIMITS = {
  browsing: {
    allowed: 300,
    window: 60_000,
    per_what: 'IP'
  },
  signIn: {
    allowed: 5,
    window: 900_000,
    per_what: 'IP + kasutajanimi'
  },
  purchase: {
    allowed: 10,
    window: 60_000,
    per_what: 'sessioon'
  }
};

export function makeRateLimiter({
  window,
  allowed,
  now = Date.now
}) {
  if (!Number.isFinite(window) || window <= 0 ||
      !Number.isInteger(allowed) || allowed <= 0) {
    throw new Error('Vigane sageduspiirang');
  }

  const requests = new Map();

  return {
    check(key) {
      const current = now();

      const times = (requests.get(key) ?? []).filter(
        time => current - time < window
      );

      if (times.length >= allowed) {
        requests.set(key, times);

        return {
          allowed: false,
          remaining: 0,
          retryAfter: Math.max(
            1,
            Math.ceil((times[0] + window - current) / 1000)
          )
        };
      }

      times.push(current);
      requests.set(key, times);

      return {
        allowed: true,
        remaining: allowed - times.length,
        retryAfter: 0
      };
    }
  };
}

export function lockMs(attempts) {
  if (attempts < 5) {
    return 0;
  }

  return Math.min(
    60_000 * 2 ** (attempts - 5),
    3_600_000
  );
}

export const NEVER_IN_GIT = [
  '.env ja tegelikud keskkonnamuutujad',
  'Andmebaasi paroolid',
  'API-võtmed ja ligipääsumärgid',
  'Privaatsed krüptograafilised võtmed',
  'Isikuandmetega andmebaasi varukoopiad'
];

const PUBLIC_ENV = new Set([
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'PORT',
  'NODE_ENV',
  'HOST'
]);

export function makeExample(env) {
  return Object.entries(env)
    .map(([name, value]) => {
      const safe = PUBLIC_ENV.has(name) &&
        !/[\r\n]/.test(String(value));

      return `${name}=${safe ? value : ''}`;
    })
    .join('\n');
}

export function requireSecrets(env, required) {
  const result = {};

  for (const name of required) {
    const value = env[name];

    if (typeof value !== 'string' || !value.trim()) {
      throw new Error(`Puuduv saladus: ${name}`);
    }

    result[name] = value;
  }

  return result;
}