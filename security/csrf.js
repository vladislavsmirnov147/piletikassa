import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import net from 'node:net';
import {
  makeCsrfToken,
  checkCsrfToken
} from '../materials/csrf-token.js';

export { makeCsrfToken, checkCsrfToken };

export function sameSiteEnough({ method, sameSite }) {
  const name = String(sameSite).toLowerCase();
  const action = String(method).toUpperCase();

  if (name === 'strict') {
    return {
      enough: true,
      reason: 'Strict ei saada küpsist võõra saidi päringuga.'
    };
  }

  if (name === 'lax') {
    if (action === 'GET') {
      return {
        enough: false,
        reason: 'Lax lubab GET-navigeerimise. GET ei tohi olekut muuta.'
      };
    }

    return {
      enough: true,
      reason: 'Lax piirab võõra saidi POST-päringuid.'
    };
  }

  return {
    enough: false,
    reason: 'None ei kaitse võõra saidi päringute eest.'
  };
}

export function makeSecretRing({
  periodMs = 24 * 60 * 60 * 1000,
  now = Date.now
} = {}) {
  if (!Number.isFinite(periodMs) || periodMs <= 0) {
    throw new Error('Vigane periood');
  }

  const secrets = new Map();

  const period = () => Math.floor(now() / periodMs);

  const getSecret = (number) => {
    if (!secrets.has(number)) {
      secrets.set(number, crypto.randomBytes(32));
    }

    return secrets.get(number);
  };

  const rotate = () => {
    const current = period();

    getSecret(current);

    for (const number of secrets.keys()) {
      if (number < current - 1) {
        secrets.delete(number);
      }
    }

    return current;
  };

  return {
    makeToken(sessionId) {
      const current = rotate();

      return makeCsrfToken(
        sessionId,
        getSecret(current)
      );
    },

    checkToken(token, sessionId) {
      const current = rotate();

      for (const number of [current, current - 1]) {
        const secret = secrets.get(number);

        if (secret &&
            checkCsrfToken(token, sessionId, secret)) {
          return true;
        }
      }

      return false;
    }
  };
}

export function needsCsrfToken(method) {
  return !['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(
    String(method).toUpperCase()
  );
}

export function denyList(value) {
  return !String(value).includes('<script>');
}

export const BYPASSES = [
  {
    input: '<ScRiPt>',
    why: 'Suur- ja väiketähtede vahetamine läheb lihtsast keelu loendist mööda.'
  },
  {
    input: '<script src=kuri.js>',
    why: 'Keelu loend ei arvesta kõiki võimalikke skripti kasutusviise.'
  },
  {
    input: '..%2f..%2f',
    why: 'Kodeeritud kaldkriipsud võivad kontrollist mööda minna.'
  },
  {
    input: '<img src=x onerror=alert(1)>',
    why: 'JavaScript võib käivituda ka ilma script-elemendita.'
  }
];

export const NORMALISATION = [
  'NFC Unicode normaliseerimine',
  'Tühikute eemaldamine sõne algusest ja lõpust',
  'Arvuliste väärtuste teisendamine',
  'Lubatud väljade ja piirangute kontrollimine'
];

export function validate(body, schema) {
  const clean = {};
  const errors = [];

  const source = body &&
    typeof body === 'object' &&
    !Array.isArray(body)
    ? body
    : {};

  for (const [field, rule] of Object.entries(schema)) {
    const raw = source[field];

    if (raw === undefined || raw === null || raw === '') {
      if (rule.required) {
        errors.push(`${field}: kohustuslik väli puudub`);
      }

      continue;
    }

    let value = raw;

    if (rule.type === 'string') {
      if (typeof value !== 'string') {
        errors.push(`${field}: peab olema sõne`);
        continue;
      }

      value = value.normalize('NFC').trim();

      if (rule.required && !value) {
        errors.push(`${field}: väärtus on tühi`);
        continue;
      }

      if (rule.maxLength !== undefined &&
          value.length > rule.maxLength) {
        errors.push(`${field}: liiga pikk`);
        continue;
      }

      if (rule.minLength !== undefined &&
          value.length < rule.minLength) {
        errors.push(`${field}: liiga lühike`);
        continue;
      }
    } else if (rule.type === 'number') {
      if (typeof value === 'string' && !value.trim()) {
        errors.push(`${field}: vigane arv`);
        continue;
      }

      value = Number(value);

      if (!Number.isFinite(value)) {
        errors.push(`${field}: vigane arv`);
        continue;
      }

      if (rule.min !== undefined && value < rule.min) {
        errors.push(`${field}: liiga väike`);
        continue;
      }

      if (rule.max !== undefined && value > rule.max) {
        errors.push(`${field}: liiga suur`);
        continue;
      }
    } else if (rule.type === 'boolean') {
      if (typeof value !== 'boolean') {
        errors.push(`${field}: peab olema tõeväärtus`);
        continue;
      }
    } else {
      errors.push(`${field}: tundmatu tüüp`);
      continue;
    }

    if (rule.allowed && !rule.allowed.includes(value)) {
      errors.push(`${field}: väärtus ei ole lubatud`);
      continue;
    }

    clean[field] = value;
  }

  return {
    ok: errors.length === 0,
    clean,
    errors
  };
}

function ipv4Private(value) {
  const parts = value.split('.').map(Number);

  if (parts.length !== 4 ||
      parts.some(n => !Number.isInteger(n) || n < 0 || n > 255)) {
    return false;
  }

  const [a, b] = parts;

  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

function expandIpv6(value) {
  let text = value.toLowerCase().split('%')[0];

  if (text.includes('.')) {
    const lastColon = text.lastIndexOf(':');
    const ipv4 = text.slice(lastColon + 1);

    if (net.isIP(ipv4) !== 4) {
      return null;
    }

    const numbers = ipv4.split('.').map(Number);
    const first = (numbers[0] * 256 + numbers[1]).toString(16);
    const second = (numbers[2] * 256 + numbers[3]).toString(16);

    text = `${text.slice(0, lastColon + 1)}${first}:${second}`;
  }

  const groups = text.split('::');

  if (groups.length > 2) {
    return null;
  }

  const left = groups[0] ? groups[0].split(':') : [];
  const right = groups.length === 2 && groups[1]
    ? groups[1].split(':')
    : [];

  let result;

  if (groups.length === 2) {
    const missing = 8 - left.length - right.length;

    if (missing < 1) {
      return null;
    }

    result = [
      ...left,
      ...Array(missing).fill('0'),
      ...right
    ];
  } else {
    result = left;
  }

  if (result.length !== 8 ||
      result.some(part => !/^[0-9a-f]{1,4}$/.test(part))) {
    return null;
  }

  return result.map(part => parseInt(part, 16));
}

export function isPrivateAddress(ip) {
  let value = String(ip).trim();

  if (value.startsWith('[') && value.endsWith(']')) {
    value = value.slice(1, -1);
  }

  const family = net.isIP(value);

  if (family === 4) {
    return ipv4Private(value);
  }

  if (family !== 6) {
    return false;
  }

  const groups = expandIpv6(value);

  if (!groups) {
    return false;
  }

  const [first] = groups;

  if (groups.every(number => number === 0)) {
    return true;
  }

  if (groups.slice(0, 7).every(number => number === 0) &&
      groups[7] === 1) {
    return true;
  }

  if ((first & 0xfe00) === 0xfc00) {
    return true;
  }

  if ((first & 0xffc0) === 0xfe80) {
    return true;
  }

  const mapped =
    groups.slice(0, 5).every(number => number === 0) &&
    groups[5] === 0xffff;

  if (mapped) {
    const ipv4 = [
      groups[6] >> 8,
      groups[6] & 255,
      groups[7] >> 8,
      groups[7] & 255
    ].join('.');

    return ipv4Private(ipv4);
  }

  return false;
}

export async function isAllowedExternalUrl(
  value,
  { lookup = dns.lookup } = {}
) {
  let url;

  try {
    url = new URL(value);
  } catch {
    return {
      ok: false,
      reason: 'Vigane URL'
    };
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    return {
      ok: false,
      reason: 'Skeem ei ole lubatud'
    };
  }

  if (url.username || url.password) {
    return {
      ok: false,
      reason: 'URL-i kasutajatunnused ei ole lubatud'
    };
  }

  const host = url.hostname.replace(/^\[|\]$/g, '');

  if (!host || host.toLowerCase() === 'localhost' ||
      host.toLowerCase().endsWith('.localhost')) {
    return {
      ok: false,
      reason: 'Kohalik aadress ei ole lubatud'
    };
  }

  if (net.isIP(host)) {
    return isPrivateAddress(host)
      ? {
          ok: false,
          reason: 'Sisevõrgu aadress'
        }
      : {
          ok: true,
          address: host
        };
  }

  let rows;

  try {
    rows = await lookup(host, { all: true });
  } catch {
    return {
      ok: false,
      reason: 'Nime lahendamine ebaõnnestus'
    };
  }

  const addresses = Array.isArray(rows)
    ? rows.map(row => row.address)
    : [rows?.address];

  if (!addresses.length ||
      addresses.some(address =>
        !address ||
        !net.isIP(address) ||
        isPrivateAddress(address)
      )) {
    return {
      ok: false,
      reason: 'Vähemalt üks aadress ei ole lubatud'
    };
  }

  return {
    ok: true,
    address: addresses[0]
  };
}