import crypto from 'node:crypto';

import {
  makeToken,
  makeStore as defaultMakeStore
} from './passwordless.js';

export async function changePassword(
  { userId, oldPassword, newPassword, sessionId },
  helpers
) {
  const user = await helpers.findUser(userId);

  if (!user) {
    return {
      ok: false,
      code: 404
    };
  }

  const valid = await helpers.checkPassword(
    oldPassword,
    user.passwordHash
  );

  if (!valid) {
    return {
      ok: false,
      code: 403
    };
  }

  const passwordHash = await helpers.hash(
    newPassword
  );

  await helpers.storeHash(
    userId,
    passwordHash
  );

  const killed = await helpers.clearUserSessions(
    userId
  );

  const newSessionId = await helpers.make(
    userId
  );

  return {
    ok: true,
    killed,
    newSessionId
  };
}

export const RESET_LIFETIME_MS =
  10 * 60 * 1000;

export const RESET_RESPONSE =
  'Kui konto on olemas, saadame taastamislingi.';

export function makeReset({
  now = Date.now,
  makeStore = defaultMakeStore
} = {}) {
  const store = makeStore({
    now,
    lifetimeMs: RESET_LIFETIME_MS
  });

  const pending = new Map();

  return {
    ask(userId) {
      const { token, hash } = makeToken();

      store.save(hash, userId);

      if (!pending.has(userId)) {
        pending.set(userId, new Map());
      }

      pending.get(userId).set(hash, {
        expires: now() + RESET_LIFETIME_MS
      });

      return token;
    },

    redeem(token) {
      const result = store.redeem(token);

      if (!result.ok) {
        return result;
      }

      pending.delete(result.email);

      return {
        ok: true,
        userId: result.email
      };
    },

    revokeOld(userId) {
      const records = pending.get(userId);

      if (!records) {
        return 0;
      }

      let count = 0;

      for (const record of records.values()) {
        if (record.expires > now()) {
          count++;
        }
      }

      const { token, hash } = makeToken();

      store.save(hash, userId);
      store.redeem(token);

      pending.delete(userId);

      return count;
    }
  };
}

export function totp(
  secret,
  { at = Date.now() } = {}
) {
  const counter = Math.floor(at / 30000);

  const buffer = Buffer.alloc(8);

  buffer.writeBigUInt64BE(
    BigInt(counter)
  );

  const digest = crypto
    .createHmac('sha1', secret)
    .update(buffer)
    .digest();

  const offset =
    digest[digest.length - 1] & 0x0f;

  const number =
    digest.readUInt32BE(offset) & 0x7fffffff;

  return String(number % 1000000)
    .padStart(6, '0');
}

export function checkTotp(
  secret,
  code,
  { at = Date.now(), window = 1 } = {}
) {
  if (
    typeof code !== 'string' ||
    !/^\d{6}$/.test(code)
  ) {
    return { ok: false };
  }

  const received = Buffer.from(code);

  for (
    let offset = -window;
    offset <= window;
    offset++
  ) {
    const expected = totp(secret, {
      at: at + offset * 30000
    });

    if (
      crypto.timingSafeEqual(
        received,
        Buffer.from(expected)
      )
    ) {
      return {
        ok: true,
        offset
      };
    }
  }

  return { ok: false };
}

export function makeTotpGuard({
  now = Date.now
} = {}) {
  const used = new Map();

  function cleanup() {
    for (const [userId, codes] of used) {
      for (const [code, expires] of codes) {
        if (now() >= expires) {
          codes.delete(code);
        }
      }

      if (codes.size === 0) {
        used.delete(userId);
      }
    }
  }

  return {
    isUsed(userId, code) {
      cleanup();

      return used.get(userId)?.has(code)
        ?? false;
    },

    markUsed(userId, code) {
      cleanup();

      if (!used.has(userId)) {
        used.set(userId, new Map());
      }

      used.get(userId).set(
        code,
        now() + 90000
      );
    }
  };
}

export const STATE_PATH = 'GET /api/me';

export function isSafePath(path) {
  if (
    typeof path !== 'string' ||
    !path.startsWith('/')
  ) {
    return false;
  }

  try {
    let decoded = path;

    for (let i = 0; i < 5; i++) {
      if (
        !decoded.startsWith('/') ||
        decoded.startsWith('//') ||
        /[\\\s\u0000-\u001f\u007f]/.test(decoded)
      ) {
        return false;
      }

      const next = decodeURIComponent(decoded);

      if (next === decoded) {
        return true;
      }

      decoded = next;
    }

    return false;
  } catch {
    return false;
  }
}

export function redirectTarget({
  signedIn,
  triedFrom
}) {
  const target = isSafePath(triedFrom)
    ? triedFrom
    : '/';

  if (signedIn) {
    return target;
  }

  return '/login?next=' +
    encodeURIComponent(target);
}

export function deletionPlan({
  hasOrders
}) {
  if (hasOrders) {
    return {
      canFullyDelete: false,
      steps: [
        'Kustuta kõik sessioonid',
        'anonümiseeri ostud ja eemalda seos kasutajaga',
        'Kustuta parooliräsi ja autentimisandmed',
        'Kustuta kasutaja isikuandmed',
        'Säilita vajalikud tehinguandmed isikuta'
      ]
    };
  }

  return {
    canFullyDelete: true,
    steps: [
      'Kustuta kõik sessioonid',
      'Kustuta taastamislingid ja autentimisandmed',
      'Kustuta kasutaja isikuandmed',
      'Kustuta kasutajakonto'
    ]
  };
}