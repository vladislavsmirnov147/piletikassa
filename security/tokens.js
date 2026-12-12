import crypto from 'node:crypto';

export { sign } from '../materials/token-base.js';

export const ALLOWED_ALG = 'HS256';

export function verifyToken(
  token,
  secret,
  {
    issuer = 'piletikassa',
    now = Math.floor(Date.now() / 1000)
  } = {}
) {
  try {
    if (typeof token !== 'string') {
      return { ok: false, err: 'format' };
    }

    const parts = token.split('.');

    if (parts.length !== 3) {
      return { ok: false, err: 'format' };
    }

    const [header64, body64, signature64] = parts;

    const validBase64 = /^[A-Za-z0-9_-]+$/;

    if (
      !validBase64.test(header64) ||
      !validBase64.test(body64)
    ) {
      return { ok: false, err: 'format' };
    }

    const header = JSON.parse(
      Buffer.from(header64, 'base64url').toString('utf8')
    );

    const content = JSON.parse(
      Buffer.from(body64, 'base64url').toString('utf8')
    );

    if (
      !header ||
      !content ||
      typeof header !== 'object' ||
      typeof content !== 'object' ||
      Array.isArray(header) ||
      Array.isArray(content)
    ) {
      return { ok: false, err: 'format' };
    }

    if (header.alg !== ALLOWED_ALG) {
      return { ok: false, err: 'algorithm' };
    }

    if (!validBase64.test(signature64)) {
      return { ok: false, err: 'format' };
    }

    const expected = crypto
      .createHmac('sha256', secret)
      .update(`${header64}.${body64}`)
      .digest();

    const received = Buffer.from(
      signature64,
      'base64url'
    );

    if (
      received.length !== expected.length ||
      received.toString('base64url') !== signature64 ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return { ok: false, err: 'signature' };
    }

    if (content.iss !== issuer) {
      return { ok: false, err: 'issuer' };
    }

    if (
      typeof content.exp !== 'number' ||
      !Number.isFinite(content.exp)
    ) {
      return { ok: false, err: 'format' };
    }

    if (content.exp <= now) {
      return { ok: false, err: 'expired' };
    }

    return {
      ok: true,
      content
    };
  } catch {
    return { ok: false, err: 'format' };
  }
}

export function makeRevocationList(
  { now = () => Math.floor(Date.now() / 1000) } = {}
) {
  const revoked = new Map();

  function cleanup() {
    let count = 0;

    for (const [jti, expires] of revoked) {
      if (expires <= now()) {
        revoked.delete(jti);
        count++;
      }
    }

    return count;
  }

  return {
    revoke(content) {
      revoked.set(content.jti, content.exp);
    },

    isRevoked(jti) {
      return revoked.has(jti);
    },

    cleanup,

    size() {
      return revoked.size;
    }
  };
}

export function makeRefreshChain() {
  const tokens = new Map();
  const chains = new Map();

  function createToken(chainId) {
    const token = crypto
      .randomBytes(32)
      .toString('base64url');

    const hash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    tokens.set(hash, {
      chainId,
      used: false
    });

    return {
      token,
      chainId
    };
  }

  return {
    issue() {
      const chainId = crypto.randomUUID();

      chains.set(chainId, {
        revoked: false
      });

      return createToken(chainId);
    },

    use(token) {
      if (typeof token !== 'string') {
        return {
          ok: false,
          reason: 'unknown'
        };
      }

      const hash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

      const record = tokens.get(hash);

      if (!record) {
        return {
          ok: false,
          reason: 'unknown'
        };
      }

      const chain = chains.get(record.chainId);

      if (!chain || chain.revoked) {
        return {
          ok: false,
          reason: 'ahel tühistatud'
        };
      }

      if (record.used) {
        chain.revoked = true;

        return {
          ok: false,
          reason: 'Varguse kahtlus: ahel tühistatud'
        };
      }

      record.used = true;

      return {
        ok: true,
        ...createToken(record.chainId)
      };
    }
  };
}

export const FLOW = [
  'Rakendus loob state ja PKCE ning suunab kasutaja pakkuja juurde scope=openid abil',
  'Kasutaja autendib ennast pakkuja juures, parool ei puutu meie serverit',
  'Pakkuja suunab kasutaja tagasi koos autoriseerimiskoodi ja state väärtusega',
  'Meie server kontrollib state väärtust',
  'Server vahetab koodi märkide vastu koos PKCE verifieriga',
  'Server kontrollib ID-märgi allkirja, väljastajat, sihtrühma ja aegumist',
  'Kasutaja tuvastatakse ning luuakse MEIE oma sessioon'
];

export function makeState() {
  return crypto
    .randomBytes(32)
    .toString('base64url');
}

export function makePkce() {
  const verifier = crypto
    .randomBytes(32)
    .toString('base64url');

  const challenge = crypto
    .createHash('sha256')
    .update(verifier)
    .digest('base64url');

  return {
    verifier,
    challenge,
    method: 'S256'
  };
}

export function checkPkce(verifier, challenge) {
  if (
    typeof verifier !== 'string' ||
    typeof challenge !== 'string' ||
    !/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)
  ) {
    return false;
  }

  const expected = crypto
    .createHash('sha256')
    .update(verifier)
    .digest('base64url');

  const a = Buffer.from(expected);
  const b = Buffer.from(challenge);

  return (
    a.length === b.length &&
    crypto.timingSafeEqual(a, b)
  );
}