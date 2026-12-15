export { readSettings } from '../materials/settings.js';

export const SETTINGS_PLACE = {
  local: 'Kohalik .env fail -> process.env',

  cloud: 'Azure App Service Application Settings -> process.env',

  secret: 'KeyVault viide -> Application Settings -> process.env'
};

export const SLOTS = {
  production: 'Kasutajatele mõeldud töötav rakendus',

  staging: 'Uue versiooni kontrollimise keskkond',

  swap: 'Rakenduse versioonide ja mittekleepuvate seadete vahetamine',

  rollback: 'Teine vahetus taastab eelmise versiooni',

  cost: 'Tasuta astmel juurutuspesasid EI OLE'
};

export const STICKY = Object.freeze([
  'DB_HOST',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'ENVIRONMENT'
]);

export function swapPreview({
  production,
  staging
}, sticky = []) {
  const keys = new Set([
    ...Object.keys(production),
    ...Object.keys(staging)
  ]);

  const changes = [];

  for (const setting of keys) {
    if (sticky.includes(setting)) {
      continue;
    }

    const from = production[setting];
    const to = staging[setting];

    if (from !== to) {
      changes.push({
        setting,
        from,
        to
      });
    }
  }

  return changes;
}

export function ipToNumber(ip) {
  if (
    typeof ip !== 'string' ||
    !/^(0|[1-9]\d{0,2})(\.(0|[1-9]\d{0,2})){3}$/.test(ip)
  ) {
    throw new RangeError('Vigane IPv4 aadress');
  }

  const parts = ip.split('.').map(Number);

  if (parts.some(part => part > 255)) {
    throw new RangeError('Vigane IPv4 aadress');
  }

  return parts.reduce(
    (result, part) => result * 256 + part,
    0
  );
}

export function ipAllowed(ip, rules = []) {
  const address = ipToNumber(ip);

  const ranges = rules.map(rule => {
    const from = ipToNumber(rule.from);
    const end = ipToNumber(rule.end);

    if (from > end) {
      throw new RangeError('Vigane IP vahemik');
    }

    return {
      name: rule.name,
      from,
      end
    };
  });

  for (const rule of ranges) {
    if (
      address >= rule.from &&
      address <= rule.end
    ) {
      return {
        allowed: true,
        rule: rule.name
      };
    }
  }

  return {
    allowed: false,
    rule: null
  };
}

export const AZURE_RULE_TRAP =
  'Luba Azure teenused tähendab, et ühendust võivad proovida kõik Azure kliendid, mitte ainult minu rakendus.';

export const REAL_FIX =
  'Kasutan privaatset otspunkti ja privaatset võrku. Andmebaas ei ole avalikus võrgus.';

export const BACKUP = {
  automatic: 'Platvorm teeb automaatseid varukoopiaid',

  pointInTime: 'Taastamine valitud ajahetke seisuga',

  whereTo: 'Taastamine loob UUE serveri, mitte ei kirjuta vana serverit üle',

  original: 'Algne andmebaas jääb puutumata',

  verify: 'Võrdlen originaali ja taastatud andmebaasi ridade arvu',

  cleanup: 'Pärast kontrollimist eemaldan mittevajaliku taastatud andmebaasi'
};