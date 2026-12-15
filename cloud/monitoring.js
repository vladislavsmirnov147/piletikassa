export function sampling({
  eventCount,
  percent
}) {
  if (
    !Number.isSafeInteger(eventCount) ||
    eventCount < 0 ||
    !Number.isFinite(percent) ||
    percent <= 0 ||
    percent > 100
  ) {
    throw new RangeError('Vigased proovivõtu andmed');
  }

  const still = Math.round(
    eventCount * percent / 100
  );

  const itemCount = 100 / percent;

  return {
    still,
    itemCount,
    naiveList: still,
    scaledList: Math.round(still * itemCount)
  };
}

export function countingError({
  eventCount,
  percent
}) {
  const result = sampling({
    eventCount,
    percent
  });

  if (eventCount === 0) {
    return 0;
  }

  return Number((
    (eventCount - result.naiveList) /
    eventCount * 100
  ).toFixed(2));
}

export const SAMPLING_RULE =
  'Tavalisi päringuid võib proovivõtuga vähendada, kuid vead ja hoiatused hoia täies mahus.';

export function reviewScaleRule(rule, env) {
  const problems = [];

  if (
    !Number.isFinite(rule.outCooldownMin) ||
    rule.outCooldownMin < env.startMin
  ) {
    problems.push(
      'Jahtumine on lühem kui eksemplari käivitus.'
    );
  }

  if (
    !Number.isFinite(rule.inCooldownMin) ||
    rule.inCooldownMin <= rule.outCooldownMin
  ) {
    problems.push(
      'Sisse-skaleerimine peab olema aeglasem kui välja-skaleerimine.'.toLowerCase()
    );
  }

  if (
    !Number.isInteger(rule.min) ||
    rule.min < 2
  ) {
    problems.push(
      'Üks eksemplar tähendab rikke korral seisakut.'
    );
  }

  if (
    !Number.isSafeInteger(rule.max) ||
    rule.max < 1
  ) {
    problems.push(
      'Maksimum puudub ja arve võib piiramatult kasvada.'
    );
  } else {
    if (rule.max < rule.min) {
      problems.push(
        'Maksimum ei tohi olla väiksem kui miinimum.'
      );
    }

    const connections = rule.max * env.poolSize;

    if (connections > env.dbConnections) {
      problems.push(
        `Andmebaasi ühendused: ${connections} > ${env.dbConnections}.`
      );
    }
  }

  return {
    ok: problems.length === 0,
    problems
  };
}

export function maxMonthCost({
  max,
  eurPerInstanceDay
}) {
  if (
    !Number.isSafeInteger(max) ||
    max < 1 ||
    !Number.isFinite(eurPerInstanceDay) ||
    eurPerInstanceDay < 0
  ) {
    throw new RangeError('Vigased kuluandmed');
  }

  return Number((
    max * eurPerInstanceDay * 30
  ).toFixed(2));
}

export const TWO_DIRECTIONS = {
  vertical: {
    how: 'Rohkem protsessorit ja mälu ühele eksemplarile',

    helps: 'Kui üks päring on aeglane või vajab rohkem ressursse',

    limit: 'Ühe masina maksimaalne võimsus',

    availability: 'Ühe eksemplari rike võib teenuse peatada',

    cost: 'Suurema masina hind',

    example: 'Suurem App Service plaan'
  },

  horizontal: {
    how: 'Rohkem paralleelselt töötavaid eksemplare',

    helps: 'Paljude samaaegsete päringute teenindamine',

    limit: 'Rakendus peab olema OLEKUTA',

    availability: 'Ühe eksemplari rikke korral jäävad teised tööle',

    cost: 'Eksemplaride arv korda ühe eksemplari hind',

    example: 'Automaatskaleerimine mitme eksemplariga'
  }
};

export function doesScale({
  sessionsInMemory = false,
  filesOnDisk = false
} = {}) {
  const obstacles = [];

  if (sessionsInMemory) {
    obstacles.push(
      'Seansid asuvad ainult ühe eksemplari mälus.'
    );
  }

  if (filesOnDisk) {
    obstacles.push(
      'Failid asuvad ainult ühe eksemplari kohalikul kettal.'
    );
  }

  return {
    scales: obstacles.length === 0,
    obstacles
  };
}

export const STICKY_COST = [
  'Kasutaja sõltub ühest kindlast eksemplarist.',

  'Päringud ei jaotu eksemplaride vahel ühtlaselt.',

  'Taaskäivitus logib välja KÕIK selle eksemplari kasutajad.',

  'automaatskaleerimine ei jaga mälus olevaid seansse teiste eksemplaridega.'
];

export const ONE_IS_NEVER_ENOUGH = [
  'Eksemplari ootamatu rike',

  'Rakenduse uuendamine ja taaskäivitamine',

  'Platvormi hooldus'
];

export function instancesNeeded({
  requestsPerSecond,
  perInstance
}) {
  if (
    !Number.isFinite(requestsPerSecond) ||
    requestsPerSecond < 0 ||
    !Number.isFinite(perInstance) ||
    perInstance <= 0
  ) {
    throw new RangeError('Vigased skaleerimisandmed');
  }

  return Math.max(
    2,
    Math.ceil(requestsPerSecond / perInstance) + 1
  );
}

export const BUDGET = {
  does:
    'Saadab eelarve piiri saavutamisel hoiatuse.',

  does_not:
    'Eelarve hoiatus ei peata teenust ega kulude tekkimist.',

  real_limit:
    'Tegelik kulupiir on ressursside automaatne peatamine või kasutamise piiramine.',

  forStudent:
    'Tudengikonto krediidi lõppedes peatatakse teenused vastavalt konto tingimustele.'
};

export function spendPerMonth({
  appServiceEurPerDay,
  dbEurPerDay,
  storageGb,
  outputGb
}) {
  const values = [
    appServiceEurPerDay,
    dbEurPerDay,
    storageGb,
    outputGb
  ];

  if (
    values.some(value =>
      !Number.isFinite(value) || value < 0
    )
  ) {
    throw new RangeError('Vigased kuluandmed');
  }

  const services = Number((
    (appServiceEurPerDay + dbEurPerDay) * 30
  ).toFixed(2));

  const retention = Number((
    storageGb * 0.018
  ).toFixed(2));

  const output = Number((
    Math.max(0, outputGb - 100) * 0.081
  ).toFixed(2));

  const total = Number((
    services + retention + output
  ).toFixed(2));

  return {
    services,
    retention,
    output,
    total
  };
}

export const TERMINATION_RULE =
  'Katsetus lõpeb ressursirühma kustutamisega pärast vajalike andmete säilitamist ja ressursside kontrollimist.';