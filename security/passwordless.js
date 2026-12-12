import crypto from 'node:crypto';

export const LIFETIME_MS = 15 * 60 * 1000;

export const SEND_RESPONSE =
  'Kui aadress on registreeritud, saadame sisselogimislingi.';

export function hashToken(token) {
  return crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
}

export function makeToken() {
  const token = crypto
    .randomBytes(32)
    .toString('base64url');

  return {
    token,
    hash: hashToken(token)
  };
}

export function makeStore(
  { now = Date.now, lifetimeMs = LIFETIME_MS } = {}
) {
  const records = new Map();

  return {
    save(hash, email) {
      for (const record of records.values()) {
        if (record.email === email && !record.used) {
          record.used = true;
        }
      }

      records.set(hash, {
        email,
        expires: now() + lifetimeMs,
        used: false
      });
    },

    redeem(token) {
      if (typeof token !== 'string') {
        return { ok: false, reason: 'unknown' };
      }

      const record = records.get(hashToken(token));

      if (!record) {
        return { ok: false, reason: 'unknown' };
      }

      if (record.used) {
        return { ok: false, reason: 'already used' };
      }

      if (now() >= record.expires) {
        return { ok: false, reason: 'expired' };
      }

      record.used = true;

      return {
        ok: true,
        email: record.email
      };
    }
  };
}

export function makeChallenge() {
  return crypto
    .randomBytes(32)
    .toString('base64url');
}

export function rpIdHash(rpId) {
  return crypto
    .createHash('sha256')
    .update(rpId)
    .digest();
}

function checkData(
  response,
  { expectedChallenge, expectedOrigin, rpId },
  expectedType
) {
  try {
    const clientDataJSON = Buffer.from(
      response.clientDataJSON
    );

    const authData = Buffer.from(
      response.authData
    );

    const client = JSON.parse(
      clientDataJSON.toString('utf8')
    );

    if (client.type !== expectedType) {
      return { ok: false, err: 'vale tüüp' };
    }

    if (client.challenge !== expectedChallenge) {
      return {
        ok: false,
        err: 'väljakutse ei klapi'
      };
    }

    if (
      client.origin !== expectedOrigin ||
      client.crossOrigin === true
    ) {
      return { ok: false, err: 'lähtekoht' };
    }

    if (authData.length < 37) {
      return { ok: false, err: 'vigased andmed' };
    }

    const receivedHash = authData.subarray(0, 32);
    const expectedHash = rpIdHash(rpId);

    if (
      !crypto.timingSafeEqual(
        receivedHash,
        expectedHash
      )
    ) {
      return { ok: false, err: 'rpId ei klapi' };
    }

    const flags = authData[32];

    const userPresent = (flags & 0x01) !== 0;
    const userVerified = (flags & 0x04) !== 0;

    if (!userPresent) {
      return {
        ok: false,
        err: 'kasutaja ei olnud kohal'
      };
    }

    const counter = authData.readUInt32BE(33);

    return {
      ok: true,
      clientDataJSON,
      authData,
      userPresent,
      userVerified,
      counter
    };
  } catch {
    return { ok: false, err: 'vigased andmed' };
  }
}

export function verifyRegistration(
  response,
  options
) {
  const result = checkData(
    response,
    options,
    'webauthn.create'
  );

  if (!result.ok) {
    return result;
  }

  try {
    const key = crypto.createPublicKey(
      response.publicKey
    );

    if (
      key.asymmetricKeyType !== 'ec' ||
      key.asymmetricKeyDetails?.namedCurve !==
        'prime256v1'
    ) {
      return {
        ok: false,
        err: 'vigane avalik võti'
      };
    }

    return {
      ok: true,
      publicKey: key.export({
        type: 'spki',
        format: 'pem'
      }),
      counter: result.counter,
      userVerified: result.userVerified
    };
  } catch {
    return {
      ok: false,
      err: 'vigane avalik võti'
    };
  }
}

export function verifySignIn(
  response,
  options
) {
  const result = checkData(
    response,
    options,
    'webauthn.get'
  );

  if (!result.ok) {
    return result;
  }

  try {
    const clientHash = crypto
      .createHash('sha256')
      .update(result.clientDataJSON)
      .digest();

    const message = Buffer.concat([
      result.authData,
      clientHash
    ]);

    const valid = crypto.verify(
      'sha256',
      message,
      options.publicKey,
      response.signature
    );

    if (!valid) {
      return {
        ok: false,
        err: 'allkiri ei klapi'
      };
    }
  } catch {
    return {
      ok: false,
      err: 'allkiri ei klapi'
    };
  }

  if (
    options.storedCounter !== undefined &&
    result.counter <= options.storedCounter
  ) {
    return {
      ok: false,
      err: 'loendur ei kasvanud — võimalik kloon'
    };
  }

  return {
    ok: true,
    counter: result.counter,
    userVerified: result.userVerified
  };
}

export function adviseMethod({
  role,
  devicesPerUser = 1,
  emailDependencyOk = true
}) {
  if (role === 'organizer') {
    return 'passkey';
  }

  if (
    devicesPerUser === 1 &&
    emailDependencyOk
  ) {
    return 'magic_link';
  }

  return 'passkey';
}