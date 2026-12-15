import { REGION_KM } from '../materials/regions.js';

export const LAYERS = Object.freeze([
  'hardware',
  'network',
  'virtualization',
  'operating system',
  'runtime',
  'application',
  'data',
  'access'
]);

export const MODELS = Object.freeze({
  iaas: 3,
  paas: 5,
  faas: 5,
  saas: 6
});

export const ALWAYS_YOURS = Object.freeze([
  'data',
  'access'
]);

export function whoManages(model, layer) {
  if (!Object.hasOwn(MODELS, model)) {
    throw new RangeError('Tundmatu pilvemudel');
  }

  const index = LAYERS.indexOf(layer);

  if (index === -1) {
    throw new RangeError('Tundmatu kiht');
  }

  return index >= MODELS[model]
    ? 'you'
    : 'provider';
}

export function yourLayers(model) {
  return LAYERS.filter(
    layer => whoManages(model, layer) === 'you'
  ).length;
}

export const PAAS_VS_FAAS = {
  responsibility: 'Mõlemas mudelis vastutan rakenduse koodi, andmete ja ligipääsu eest.',

  lifetime: 'PaaS sobib pikalt töötavale rakendusele, FaaS sündmuste põhjal käivitatavale funktsioonile.',

  invoice: 'PaaS-i hind sõltub kasutatavast ressursist ja ajast, FaaS-i hind kutsete arvust ja täitmisajast.'
};

export function suitableModel({
  persistentConnection = false,
  rareUse = false,
  own_os = false,
  readyMadeSolution = false
} = {}) {
  if (own_os) {
    return 'iaas';
  }

  if (readyMadeSolution) {
    return 'saas';
  }

  if (persistentConnection) {
    return 'paas';
  }

  if (rareUse) {
    return 'faas';
  }

  return 'paas';
}

export const SPEED_OF_LIGHT_KM_S = 200000;

export function minRttMs(km) {
  if (!Number.isFinite(km) || km < 0) {
    throw new RangeError('Vigane vahemaa');
  }

  return Number(
    (2 * km / SPEED_OF_LIGHT_KM_S * 1000)
      .toFixed(1)
  );
}

const EU_REGIONS = new Set([
  'north-europe',
  'west-europe',
  'sweden-central'
]);

export const REGIONS = Object.fromEntries(
  Object.entries(REGION_KM).map(
    ([code, region]) => [
      code,
      {
        ...region,
        eu: EU_REGIONS.has(code)
      }
    ]
  )
);

export function isInEurope(code) {
  if (!Object.hasOwn(REGIONS, code)) {
    throw new RangeError('Tundmatu piirkond');
  }

  return REGIONS[code].eu;
}

export function regionRtt() {
  return Object.entries(REGIONS)
    .map(([code, region]) => ({
      code,
      city: region.city,
      km: region.km,
      eu: region.eu,
      rttMs: minRttMs(region.km)
    }))
    .sort((a, b) => a.km - b.km);
}

export const TIERS = {
  zone: {
    protects: 'Ühe hoone, andmekeskuse, elektri või jahutuse rikke eest.'
  },

  region: {
    protects: 'Terve linna või piirkonna rikke ja looduskatastroofi eest, kui teenus töötab mitmes piirkonnas.'
  }
};

export const ZONE_LIMIT =
  'Kolm tsooni kaitsevad ühe hoone rikke eest, mitte piirkonna eest.';

export function pickRegion({
  personalData = false
} = {}) {
  const available = regionRtt().filter(
    region => !personalData || region.eu
  );

  return {
    ...available[0],
    inChoice: available.length
  };
}

export const BACKUP_RULE =
  'Varukoopia asukoht on sama juriidiline küsimus nagu põhiandmete asukoht. Ka varukoopia peab vastama andmekaitse nõuetele.';