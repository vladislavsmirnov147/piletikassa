export const STUDENT_ACCOUNT = {
  credit: '100 USD õppimiseks ja katsetamiseks',

  card: 'Pangakaarti EI OLE vaja',

  atEnd: 'Krediidi lõppedes teenused PEATUVAD, kui kontot ei muudeta tasuliseks',

  free_tiers: [
    'App Service',
    'Azure Functions',
    'Azure SQL Database',
    'Azure Blob Storage'
  ]
};

export const GROUP = {
  purpose: 'Seotud ressursside haldamise ja kustutamise ühik',

  region: 'Rühma piirkond määrab METAANDMETE asukoha',

  rule: 'üks katsetus, üks rühm'
};

export function makeGroup(resources = []) {
  const alive = new Set(
    resources.map(resource => resource.name)
  );

  return {
    deleteOneByOne(names) {
      for (const name of names) {
        alive.delete(name);
      }

      return [...alive];
    },

    deleteGroup() {
      alive.clear();

      return [...alive];
    },

    aliveCount() {
      return alive.size;
    }
  };
}

export const NAME_RULES = {
  storageAccount: {
    min: 3,
    max: 24,
    pattern: /^[a-z0-9]+$/,
    global: true,
    why: 'Nimi on osa avalikust domeenist'
  },

  resourceGroup: {
    min: 1,
    max: 90,
    pattern: /^[a-zA-Z0-9_.()-]+$/,
    global: false,
    why: 'Nimi peab olema unikaalne tellimuse sees'
  },

  webApp: {
    min: 2,
    max: 60,
    pattern: /^[a-zA-Z0-9-]+$/,
    global: true,
    why: 'Nimi on osa veebirakenduse domeenist'
  },

  keyVault: {
    min: 3,
    max: 24,
    pattern: /^[a-zA-Z0-9-]+$/,
    global: true,
    why: 'Nimi on osa hoidla domeenist'
  }
};

export function checkName(type, name) {
  if (!Object.hasOwn(NAME_RULES, type)) {
    throw new RangeError('Tundmatu ressursi tüüp');
  }

  const rule = NAME_RULES[type];
  const errors = [];

  if (typeof name !== 'string') {
    return {
      ok: false,
      errors: ['nimi peab olema tekst']
    };
  }

  if (
    name.length < rule.min ||
    name.length > rule.max
  ) {
    errors.push(
      `pikkus ${name.length}, lubatud ${rule.min}-${rule.max}`
    );
  }

  if (!rule.pattern.test(name)) {
    errors.push('lubamatu märk');
  }

  if (
    type === 'webApp' &&
    (name.startsWith('-') || name.endsWith('-'))
  ) {
    errors.push('sidekriips nime alguses või lõpus');
  }

  if (
    type === 'resourceGroup' &&
    name.endsWith('.')
  ) {
    errors.push('punkt nime lõpus');
  }

  if (type === 'keyVault') {
    if (!/^[a-zA-Z]/.test(name)) {
      errors.push('nimi peab algama tähega');
    }

    if (name.endsWith('-')) {
      errors.push('sidekriips nime lõpus');
    }

    if (name.includes('--')) {
      errors.push('järjestikused sidekriipsud');
    }
  }

  return {
    ok: errors.length === 0,
    errors
  };
}

export function makeRegistry(taken = []) {
  const names = new Set(
    taken.map(name => name.toLowerCase())
  );

  return {
    attempt(name) {
      if (
        typeof name !== 'string' ||
        !name.trim()
      ) {
        throw new RangeError('Vigane nimi');
      }

      const key = name.toLowerCase();

      if (names.has(key)) {
        return {
          free: false,
          name
        };
      }

      names.add(key);

      return {
        free: true,
        name
      };
    }
  };
}

export const ACRONYMS = {
  'north-europe': 'neu',
  'west-europe': 'weu',
  'sweden-central': 'swc',
  'east-us': 'eus',
  'southeast-asia': 'sea'
};

const PREFIXES = {
  storageAccount: 'st',
  resourceGroup: 'rg',
  webApp: 'app',
  keyVault: 'kv'
};

export function makeName({
  type,
  project,
  env,
  region
}) {
  if (!Object.hasOwn(PREFIXES, type)) {
    throw new RangeError('Tundmatu ressursi tüüp');
  }

  if (!Object.hasOwn(ACRONYMS, region)) {
    throw new RangeError('Tundmatu piirkond');
  }

  if (
    typeof project !== 'string' ||
    !project ||
    typeof env !== 'string' ||
    !env
  ) {
    throw new RangeError('Vigased nime osad');
  }

  const parts = [
    PREFIXES[type],
    project.toLowerCase(),
    env.toLowerCase(),
    ACRONYMS[region]
  ];

  const name = type === 'storageAccount'
    ? parts.join('').replaceAll('-', '')
    : parts.join('-');

  return {
    name,
    ...checkName(type, name)
  };
}

function cliValue(value) {
  if (
    typeof value !== 'string' ||
    !/^[a-zA-Z0-9_.-]+$/.test(value) ||
    value.startsWith('-')
  ) {
    throw new RangeError('Vigane käsurea väärtus');
  }

  return value;
}

export function azCmd(action, p = {}) {
  switch (action) {
    case 'group':
      return `az group create --name ${cliValue(p.group)} --location ${cliValue(p.region)}`;

    case 'storage':
      return `az storage account create --name ${cliValue(p.name)} --resource-group ${cliValue(p.group)} --location ${cliValue(p.region)} --sku Standard_LRS`;

    case 'webapp':
      return `az webapp create --name ${cliValue(p.name)} --resource-group ${cliValue(p.group)} --plan ${cliValue(p.plan)}`;

    case 'settings':
      return `az webapp config appsettings set --name ${cliValue(p.name)} --resource-group ${cliValue(p.group)} --settings @secret.json --output none`;

    case 'remove':
      return `az group delete --name ${cliValue(p.group)} --yes --no-wait`;

    default:
      throw new RangeError('Tundmatu tegevus');
  }
}

export const CLEANUP_RULE =
  'Iga katsetus lõpeb az group delete käsuga. Pärast kustutamist kontrollin, et rühma ressursid on eemaldatud.';