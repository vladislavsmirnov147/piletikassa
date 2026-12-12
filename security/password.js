import crypto from 'node:crypto';
import { promisify } from 'node:util';
import {
  check as baseCheck,
  signIn as baseSignIn
} from '../materials/password-base.js';

const scrypt = promisify(crypto.scrypt);

export const DEFAULTS = {
  N: 2 ** 17,
  r: 8,
  p: 1,
  keylen: 64,
  saltlen: 16,
  maxmem: 512 * 1024 * 1024
};

export const SAME_ERROR = 'Vale e-post või parool';

export async function hash(password, options = {}) {
  const settings = { ...DEFAULTS, ...options };

  const salt = crypto.randomBytes(settings.saltlen);

  const key = await scrypt(
    String(password).normalize('NFC'),
    salt,
    settings.keylen,
    {
      N: settings.N,
      r: settings.r,
      p: settings.p,
      maxmem: settings.maxmem
    }
  );

  return [
    'scrypt',
    settings.N,
    settings.r,
    settings.p,
    salt.toString('base64'),
    key.toString('base64')
  ].join('$');
}

export async function check(password, stored) {
  try {
    const parts = String(stored).split('$');

    if (
      parts.length !== 6 ||
      parts[0] !== 'scrypt' ||
      Buffer.from(parts[4], 'base64').length < 16 ||
      Buffer.from(parts[5], 'base64').length !== 64
    ) {
      return false;
    }

    return await baseCheck(String(password), stored);
  } catch {
    return false;
  }
}

export const FAKE_HASH = await hash(
  crypto.randomBytes(32).toString('hex')
);

export async function calibrate(targetMs = 250) {
  const attempts = [];

  await hash('Kalibreerimine', { N: 2 ** 12 });

  for (let cost = 12; cost <= 17; cost++) {
    const durations = [];

    for (let i = 0; i < 5; i++) {
      const start = performance.now();

      await hash('Kalibreerimine', {
        N: 2 ** cost
      });

      durations.push(performance.now() - start);
    }

    durations.sort((a, b) => a - b);

    attempts.push({
      cost,
      ms: Math.round(durations[2])
    });
  }

  const suitable = attempts.filter(
    (attempt) => attempt.ms <= targetMs
  );

  const best = suitable.at(-1) ?? attempts[0];

  return {
    cost: best.cost,
    ms: best.ms,
    attempts
  };
}

export async function signIn(
  credentials,
  { findUser }
) {
  return baseSignIn(credentials, {
    findUser,
    fakeHash: FAKE_HASH,
    sameError: SAME_ERROR
  });
}

export async function signInNaive(
  { email, password },
  { findUser }
) {
  const user = await findUser(
    String(email).trim().toLowerCase()
  );

  if (!user) {
    return {
      ok: false,
      err: SAME_ERROR
    };
  }

  const matches = await check(
    password,
    user.passwordHash
  );

  if (!matches) {
    return {
      ok: false,
      err: SAME_ERROR
    };
  }

  return {
    ok: true,
    userId: user.id,
    role: user.role
  };
}

export function checkPassword(
  password,
  { denied = [] } = {}
) {
  const value = String(password).normalize('NFC');
  const errors = [];
  const length = [...value].length;

  if (length < 15) {
    errors.push('Parool peab olema vähemalt 15 märki pikk');
  }

  if (length > 128) {
    errors.push('Parool võib olla kuni 128 märki pikk');
  }

  if (
    denied.some(
      (item) =>
        String(item).normalize('NFC').toLowerCase() ===
        value.toLowerCase()
    )
  ) {
    errors.push('See parool on teadaolevalt lekkinud');
  }

  return {
    ok: errors.length === 0,
    errors
  };
}

export function needsRehash(stored) {
  const parts = String(stored).split('$');

  if (
    parts.length !== 6 ||
    parts[0] !== 'scrypt'
  ) {
    return true;
  }

  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);

  if (
    !Number.isSafeInteger(N) ||
    !Number.isSafeInteger(r) ||
    !Number.isSafeInteger(p)
  ) {
    return true;
  }

  return (
    N < DEFAULTS.N ||
    r !== DEFAULTS.r ||
    p !== DEFAULTS.p ||
    Buffer.from(parts[4], 'base64').length < DEFAULTS.saltlen ||
    Buffer.from(parts[5], 'base64').length !== DEFAULTS.keylen
  );
}