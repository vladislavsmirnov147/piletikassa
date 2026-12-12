export function readCookie(line, name) {
  if (typeof line !== 'string') {
    return null;
  }

  for (const part of line.split(';')) {
    const index = part.indexOf('=');

    if (index === -1) {
      continue;
    }

    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();

    if (key === name) {
      return value;
    }
  }

  return null;
}

export function makeAuth({ readSession }) {
  return async function (p, res, next) {
    p.user = null;

    const id = readCookie(
      p.headers?.cookie,
      '__Host-session'
    );

    if (id) {
      const session = await readSession(id);

      if (session) {
        p.user = {
          id: session.userId,
          role: session.role
        };
      }
    }

    return next();
  };
}

export function requireSignIn(p) {
  if (!p.user) {
    return {
      ok: false,
      code: 401
    };
  }

  return { ok: true };
}

export const ROLES = Object.freeze({
  guest: Object.freeze([]),

  user: Object.freeze([
    'event:view',
    'order:create',
    'order:view_own'
  ]),

  organizer: Object.freeze([
    'event:view',
    'order:create',
    'order:view_own',
    'event:create',
    'event:update_own',
    'event:delete_own'
  ]),

  admin: Object.freeze([
    'event:view',
    'order:create',
    'order:view_own',
    'order:view_all',
    'event:create',
    'event:update_own',
    'event:update_all',
    'event:delete_own',
    'event:delete_all',
    'user:manage'
  ])
});

export function permissionsOf(role) {
  if (!Object.hasOwn(ROLES, role)) {
    return [];
  }

  return [...ROLES[role]];
}

export function may(user, permission) {
  if (!user) {
    return false;
  }

  return permissionsOf(user.role)
    .includes(permission);
}

export function requirePermission(p, permission) {
  const signedIn = requireSignIn(p);

  if (!signedIn.ok) {
    return signedIn;
  }

  if (!may(p.user, permission)) {
    return {
      ok: false,
      code: 403
    };
  }

  return { ok: true };
}

export function mayWithObject(
  user,
  permission,
  object
) {
  if (!user) {
    return {
      ok: false,
      code: 401
    };
  }

  if (!object) {
    return {
      ok: false,
      code: 404
    };
  }

  if (may(user, `${permission}_all`)) {
    return {
      ok: true,
      base: 'all'
    };
  }

  if (may(user, `${permission}_own`)) {
    if (
      user.id != null &&
      object.ownerId === user.id
    ) {
      return {
        ok: true,
        base: 'owner'
      };
    }

    return {
      ok: false,
      code: 404
    };
  }

  return {
    ok: false,
    code: 403
  };
}

export const PUBLIC = Object.freeze([
  Object.freeze({
    method: 'GET',
    path: '/api/events'
  }),

  Object.freeze({
    method: 'GET',
    path: '/api/events/:id'
  }),

  Object.freeze({
    method: 'POST',
    path: '/api/auth/sign-in'
  }),

  Object.freeze({
    method: 'POST',
    path: '/api/auth/register'
  }),

  Object.freeze({
    method: 'POST',
    path: '/api/auth/reset'
  })
]);

function matchesPath(pattern, path) {
  if (typeof path !== 'string') {
    return false;
  }

  const expected = pattern.split('/');
  const actual = path.split('/');

  if (expected.length !== actual.length) {
    return false;
  }

  return expected.every((part, index) => {
    if (part.startsWith(':')) {
      return actual[index].length > 0;
    }

    return part === actual[index];
  });
}

export function isPublic(method, path) {
  return PUBLIC.some(route =>
    route.method === method &&
    matchesPath(route.path, path)
  );
}

export function protectedByDefault(p) {
  if (isPublic(p.method, p.path)) {
    return { ok: true };
  }

  return requireSignIn(p);
}

export const UI_ROLE = Object.freeze({
  purpose: 'Kasutajakogemuse parandamine',

  not_purpose:
    'Liides ei taga turvalisust, server kontrollib õigusi',

  checkResult:
    'Lõplik ligipääsuotsus tehakse serveris'
});