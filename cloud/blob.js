export const ACCESS_LEVELS = {
  privateBox: {
    byDefault: true,
    read: false,
    list: false,
    write: false
  },

  blob: {
    byDefault: false,
    read: true,
    list: false,
    write: false
  },

  container: {
    byDefault: false,
    read: true,
    list: true,
    write: false
  }
};

export const LISTING_TRAP =
  'Konteineri tasemel on failide loetelu avalik ja faili nimi ei kaitse enam.';

export function pickTier({
  publicBox = false,
  listing = false
} = {}) {
  if (!publicBox) {
    return 'privateBox';
  }

  return listing ? 'container' : 'blob';
}

export const THREE_WAYS = {
  accountKey: {
    toWhom: 'Serverile, kliendile mitte kunagi',
    scope: 'Kogu salvestuskonto',
    expires: false
  },

  sas: {
    toWhom: 'Kliendile pärast ligipääsu kontrollimist',
    scope: 'Piiratud ressurss ja õigused',
    expires: true
  },

  identity: {
    toWhom: 'Rakenduse identiteedile',
    scope: 'RBAC rolliga määratud õigused',
    expires: true
  }
};

export function makeSasPolicy({
  activity,
  fileSizeMb = 0
} = {}) {
  if (
    !Number.isFinite(fileSizeMb) ||
    fileSizeMb < 0
  ) {
    throw new RangeError('Vigane faili suurus');
  }

  if (activity === 'download') {
    return {
      permissions: 'r',
      lengthMin: 5
    };
  }

  if (activity === 'upload') {
    return {
      permissions: 'cw',
      lengthMin: fileSizeMb >= 40 ? 20 : 5
    };
  }

  throw new RangeError('Tundmatu tegevus');
}

export const SAS_REVOCATION =
  'Kontovõtmega allkirjastatud sõltumatu SAS-i ennetähtaegseks tühistamiseks tuleb vahetada konto võti. Salvestatud ligipääsupoliitikaga SAS-i saab tühistada ka poliitika muutmise kaudu.';

export const STORAGE_TIERS = {
  hot: {
    minDays: 0,
    latency: 'Millisekundid',
    storageCost: 'kõrge',
    accessCost: 'madal'
  },

  cool: {
    minDays: 30,
    latency: 'Millisekundid',
    storageCost: 'madalam',
    accessCost: 'kõrgem'
  },

  cold: {
    minDays: 90,
    latency: 'Millisekundid',
    storageCost: 'madal',
    accessCost: 'kõrge'
  },

  archive: {
    minDays: 180,
    latency: 'Taastamine võtab TUNDE',
    storageCost: 'kõige madalam',
    accessCost: 'kõige kõrgem'
  }
};

export function actualRetention(tier, days) {
  if (!Object.hasOwn(STORAGE_TIERS, tier)) {
    throw new RangeError('Tundmatu salvestustase');
  }

  if (!Number.isFinite(days) || days < 0) {
    throw new RangeError('Vigane päevade arv');
  }

  const minimum = STORAGE_TIERS[tier].minDays;
  const billed = Math.max(days, minimum);

  return {
    actual: days,
    billed,
    penalty: days < minimum,
    extraDays: billed - days
  };
}

export function pickStorageTier({
  requestsPerMonth = 0,
  ageInDays = 0
} = {}) {
  if (
    !Number.isFinite(requestsPerMonth) ||
    !Number.isFinite(ageInDays) ||
    requestsPerMonth < 0 ||
    ageInDays < 0
  ) {
    throw new RangeError('Vigased kasutusandmed');
  }

  if (requestsPerMonth >= 10 || ageInDays < 30) {
    return 'hot';
  }

  if (requestsPerMonth === 0 && ageInDays >= 365) {
    return 'archive';
  }

  if (requestsPerMonth <= 1 && ageInDays >= 90) {
    return 'cold';
  }

  return 'cool';
}

export const CONNECTION_LEVELS = [
  {
    level: 1,
    how: 'võti lähtekoodis',
    secrets: 1,
    recommended: false
  },

  {
    level: 2,
    how: 'keskkonnamuutuja',
    secrets: 1,
    recommended: true
  },

  {
    level: 3,
    how: 'Key Vault',
    secrets: 1,
    recommended: true
  },

  {
    level: 4,
    how: 'hallatud identiteet',
    secrets: 0,
    recommended: true
  }
];

export function bestConnection({
  azureInside = false,
  keyVault = false
} = {}) {
  if (azureInside) {
    return CONNECTION_LEVELS.find(
      item => item.level === 4
    );
  }

  if (keyVault) {
    return CONNECTION_LEVELS.find(
      item => item.level === 3
    );
  }

  return CONNECTION_LEVELS.find(
    item => item.level === 2
  );
}

export function maskSecret(value) {
  if (typeof value !== 'string') {
    throw new TypeError('Ühendussõne peab olema tekst');
  }

  return value
    .replace(
      /(\bAccountKey\s*=\s*)[^;]*/gi,
      '$1***'
    )
    .replace(
      /(\bSharedAccessSignature\s*=\s*)[^;]*/gi,
      '$1***'
    )
    .replace(
      /(\bPassword\s*=\s*)[^;]*/gi,
      '$1***'
    )
    .replace(
      /([?&]sig=)[^&;\s]*/gi,
      '$1***'
    );
}