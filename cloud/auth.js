export { CLAIM_LIMITS } from '../materials/claim-limits.js';
export { ANON_PATH } from '../materials/anon-path.js';

export function makeAuth({ adminAuth, checkRevoked = true }) {
  return async function (req, res, next) {
    req.user = null;
    delete req.authError;

    const header = req.headers?.authorization;

    if (!header) {
      return next();
    }

    const match = typeof header === 'string'
      ? header.match(/^Bearer\s+(\S+)$/i)
      : null;

    if (!match) {
      req.authError = 'Vigane Authorization päis';
      return next();
    }

    try {
      const decoded = await adminAuth.verifyIdToken(
        match[1],
        checkRevoked
      );

      req.user = {
        id: decoded.uid,
        email: decoded.email ?? null,
        role: decoded.role ?? 'user',
        provider: decoded.firebase?.sign_in_provider ?? null,
        emailVerified: decoded.email_verified === true
      };
    } catch (error) {
      req.authError = String(
        error?.message ?? 'Märk ei kehti'
      );
    }

    return next();
  };
}

export async function setRole(adminAuth, uid, role) {
  const allowedRoles = ['user', 'admin'];

  if (!allowedRoles.includes(role)) {
    throw new RangeError('Tundmatu roll');
  }

  const user = await adminAuth.getUser(uid);

  const claims = {
    ...(user.customClaims ?? {}),
    role
  };

  await adminAuth.setCustomUserClaims(uid, claims);

  return claims;
}

export function isStrongEnough(
  decoded,
  { requireEmailVerified = false } = {}
) {
  if (!decoded || !decoded.uid) {
    return {
      ok: false,
      reason: 'Kasutaja ei ole sisse logitud'
    };
  }

  if (decoded.firebase?.sign_in_provider === 'anonymous') {
    return {
      ok: false,
      reason: 'Kasutaja on anonüümne'
    };
  }

  if (requireEmailVerified &&
      decoded.email_verified !== true) {
    return {
      ok: false,
      reason: 'E-post ei ole kinnitatud'
    };
  }

  return {
    ok: true
  };
}

export const PROVIDERS = {
  password: {
    binds: 'E-POSTIGA',
    risk: 'Nõrk või korduv parool'
  },

  google: {
    binds: 'GOOGLE KONTOGA',
    risk: 'Sõltuvus välisest kontost ja teenusest'
  },

  phone: {
    binds: 'TELEFONINUMBRIGA',
    risk: 'SIM-kaardi ülevõtmine ja SMS-i kuritarvitamine'
  },

  emailLink: {
    binds: 'POSTKASTIGA',
    risk: 'Postkasti ülevõtmine või lingi lekkimine'
  },

  anonymous: {
    binds: 'SEADMEGA',
    risk: 'Seadme või brauseri andmete kadumisel võib konto kaduda'
  }
};

export function requireAccess(
  req,
  {
    role,
    requireEmailVerified = false
  } = {}
) {
  if (req.authError) {
    return {
      ok: false,
      code: 401,
      err: 'märk ei kehti'
    };
  }

  if (!req.user || !req.user.id) {
    return {
      ok: false,
      code: 401,
      err: 'sisselogimine on vajalik'
    };
  }

  if (req.user.provider === 'anonymous') {
    return {
      ok: false,
      code: 403,
      err: 'anonüümne kasutaja ei ole lubatud'
    };
  }

  if (requireEmailVerified &&
      req.user.emailVerified !== true) {
    return {
      ok: false,
      code: 403,
      err: 'e-post ei ole kinnitatud'
    };
  }

  if (role && req.user.role !== role) {
    return {
      ok: false,
      code: 403,
      err: 'puudub vajalik roll'
    };
  }

  return {
    ok: true
  };
}