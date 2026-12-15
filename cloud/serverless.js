export const BINDING_KINDS = {
  trigger: 'Käivitab funktsiooni. Päästikuid on täpselt üks.',

  input: 'Platvorm loeb sisendandmed enne funktsiooni käivitamist.',

  output: 'Platvorm kirjutab väärtuse, mille funktsioonist tagastad.'
};

export const TWO_SHAPES = {
  byHand: [
    'Loo ühendus',
    'Loe sisendandmed',
    'Töötle andmeid',
    'Kirjuta tellimus',
    'Saada sõnum'
  ],

  binding: [
    'Kirjelda sidumised',
    'Töötle andmeid ja tagasta väljundid'
  ]
};

export function makeFunction({
  trigger,
  inputs = [],
  outputs = []
} = {}) {
  if (
    typeof trigger !== 'string' ||
    !trigger.trim()
  ) {
    throw new RangeError('Päästik puudub');
  }

  return {
    bindingCount: 1 + inputs.length + outputs.length,

    async start(input, handler) {
      const result = await handler(input);

      return Object.fromEntries(
        outputs.map(name => [
          name,
          result?.[name] ?? null
        ])
      );
    }
  };
}

export const BINDING_LIMIT =
  'Sidumine vähendab SDK-koodi, kuid idempotentsus on ikka sinu vastutus.';

export const FREE_QUOTA = {
  calls: 1000000,
  gbs: 400000
};

export const COST = {
  perMillionCalls: 0.20,
  perGbSecond: 0.000016
};

export function gbSeconds({
  calls,
  lengthMs,
  memMb
}) {
  if (
    !Number.isSafeInteger(calls) ||
    calls < 0 ||
    !Number.isFinite(lengthMs) ||
    lengthMs <= 0 ||
    !Number.isFinite(memMb) ||
    memMb <= 0
  ) {
    throw new RangeError('Vigased arvutusandmed');
  }

  const billedMs = Math.ceil(lengthMs / 100) * 100;

  const billedMb = Math.ceil(memMb / 128) * 128;

  const seconds = billedMs / 1000;

  const gb = billedMb / 1024;

  return Number(
    (calls * seconds * gb).toFixed(8)
  );
}

export function costPerMonth({
  calls,
  lengthMs,
  memMb
}) {
  const gbs = gbSeconds({
    calls,
    lengthMs,
    memMb
  });

  const callsOver = Math.max(
    0,
    calls - FREE_QUOTA.calls
  );

  const gbsOver = Math.max(
    0,
    gbs - FREE_QUOTA.gbs
  );

  const usd = Number((
    callsOver / 1000000 * COST.perMillionCalls +
    gbsOver * COST.perGbSecond
  ).toFixed(2));

  return {
    calls,
    gbs,
    callsOver,
    gbsOver,

    freeInside:
      callsOver === 0 && gbsOver === 0,

    usd
  };
}

export const COLD_START_CURE = {
  always_ready:
    'Hoia vähemalt üks isend valmis, kuid see maksab kogu aeg.',

  premium:
    'Kasuta Premium-plaani ja eelsoojendatud isendeid. See suurendab püsikulu.',

  dedicated:
    'Kasuta Dedicated-plaani ja Always On seadistust. Ressursi eest tuleb pidevalt maksta.',

  smaller_bundle:
    'Väiksem pakett, vähem sõltuvusi ja kiirem alglaadimine.'
};

export const EDGE = {
  runtime: 'V8-isolaat kasutaja lähedal',

  start: 'Käivitusaeg on tavaliselt millisekundid',

  missing: [
    'fs ja failisüsteem',
    'toored TCP net-pesad',
    'pikad protsessorimahukad tööd',
    'püsiv kohalik protsess'
  ],

  suitable:
    'Lühikesed päringud, autentimise kontroll, vahemälu ja vastuste töötlemine.'
};

export const EDGE_STORE = {
  r2: 'Objektihoidla ilma tavapärase väljundliikluse tasuta.',

  d1: 'SQLite andmebaas serva rakenduste jaoks.',

  kv: 'Hajutatud võtme-väärtuse hoidla kiireks lugemiseks.'
};

export function suitableRuntime({
  needsFile = false,
  needsTcp = false,
  cpuMs = 0,
  usersWorldwide = false,
  requestsPerSecond = 1
} = {}) {
  if (
    !Number.isFinite(cpuMs) ||
    cpuMs < 0 ||
    !Number.isFinite(requestsPerSecond) ||
    requestsPerSecond < 0
  ) {
    throw new RangeError('Vigased koormusandmed');
  }

  if (
    needsFile ||
    needsTcp ||
    cpuMs > 50
  ) {
    return 'Node — App Service or Functions';
  }

  if (usersWorldwide) {
    return 'edge — V8 isolate near the user';
  }

  if (requestsPerSecond < 1) {
    return 'Functions on consumption plan';
  }

  return 'App Service';
}

export const EDGE_LIMIT =
  'Serv toob koodi kasutaja lähedale, kuid andmed jäävad sinna, kus nad on. Kaugandmebaasi päring vajab endiselt võrguühendust.';