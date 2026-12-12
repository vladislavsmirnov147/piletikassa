import { randomBytes } from 'node:crypto';

export const COOKIE_NAME = '__Host-session';

export const LIFETIME = {
  idle: 30 * 60_000,
  absolute: 12 * 60 * 60_000
};

export const SAMESITE = {
  Strict: 'Küpsis saadetakse ainult sama saidi päringutega',
  Lax: 'Lubatud on ka teatud saidiülesed navigatsioonid',
  None: 'Lubatud on saidiülesed päringud, nõuab Secure'
};

export function makeId() {
  return randomBytes(32).toString('base64url');
}

export function isValid(
  session,
  { now = Date.now(), lastSeen = session?.lastSeen } = {}
) {
  if (!session) {
    return { valid: false, reason: 'missing' };
  }

  if (now >= session.expires) {
    return { valid: false, reason: 'absolute' };
  }

  if (now - lastSeen >= LIFETIME.idle) {
    return { valid: false, reason: 'idle' };
  }

  return { valid: true };
}

export function makeMemoryStore({ now = Date.now } = {}) {
  const sessions = new Map();

  return {
    async make(userId, options = {}) {
      const {
        lifetimeMs = LIFETIME.absolute,
        ...metadata
      } = options;

      const id = makeId();
      const created = now();

      sessions.set(id, {
        ...metadata,
        userId,
        created,
        lastSeen: created,
        expires: created + lifetimeMs
      });

      return id;
    },

    async read(id) {
      const session = sessions.get(id);

      if (!session) {
        return null;
      }

      const current = now();

      const result = isValid(session, {
        now: current,
        lastSeen: session.lastSeen
      });

      if (!result.valid) {
        sessions.delete(id);
        return null;
      }

      session.lastSeen = current;

      return { ...session };
    },

    async remove(id) {
      return sessions.delete(id);
    },

    async deleteUser(userId) {
      let count = 0;

      for (const [id, session] of sessions) {
        if (session.userId === userId) {
          sessions.delete(id);
          count++;
        }
      }

      return count;
    },

    size() {
      return sessions.size;
    }
  };
}

export function cookieOptions(
  { lifetimeMs = LIFETIME.absolute } = {}
) {
  return {
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
    path: '/',
    maxAge: Math.max(0, Math.floor(lifetimeMs / 1000))
  };
}

export function cookieLine(id, options = cookieOptions()) {
  const p = {
    ...cookieOptions(),
    ...options
  };

  return [
    `${COOKIE_NAME}=${encodeURIComponent(id)}`,
    'Path=/',
    `Max-Age=${p.maxAge}`,
    'HttpOnly',
    'Secure',
    'SameSite=Lax'
  ].join('; ');
}

export function clearLine() {
  return cookieLine('', cookieOptions({
    lifetimeMs: 0
  }));
}

export function sameSiteFor(a, b) {
  try {
    const first = new URL(a);
    const second = new URL(b);

    return (
      first.protocol === second.protocol &&
      first.hostname === second.hostname
    );
  } catch {
    return false;
  }
}

export async function bindSignIn(
  store,
  oldId,
  userId,
  options = {}
) {
  if (oldId) {
    await store.remove(oldId);
  }

  return store.make(userId, options);
}