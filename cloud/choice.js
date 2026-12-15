import {
  MIN_READS_PER_QUERY
} from '../materials/cost-table.js';

export {
  COST,
  MIN_READS_PER_QUERY
} from '../materials/cost-table.js';

export function readCost({
  docCount,
  timesPerDay,
  pricePerMillion = 0.36
}) {
  if (
    !Number.isSafeInteger(docCount) ||
    docCount < 0 ||
    !Number.isSafeInteger(timesPerDay) ||
    timesPerDay < 0 ||
    !Number.isFinite(pricePerMillion) ||
    pricePerMillion < 0
  ) {
    throw new RangeError('Vigased hinnaarvutuse andmed');
  }

  const perDay =
    Math.max(MIN_READS_PER_QUERY, docCount) *
    timesPerDay;

  const perMonth = perDay * 30;

  const eurPerMonth = Number(
    (perMonth / 1_000_000 * pricePerMillion)
      .toFixed(2)
  );

  return {
    perDay,
    perMonth,
    eurPerMonth
  };
}

export function cheaperChoice({
  docCount,
  timesPerDay
}) {
  const aggregation = readCost({
    docCount,
    timesPerDay
  }).perMonth;

  const counterInDoc = readCost({
    docCount: 1,
    timesPerDay
  }).perMonth;

  const diff = aggregation - counterInDoc;

  const ratio = counterInDoc > 0
    ? aggregation / counterInDoc
    : 1;

  return {
    aggregation,
    counterInDoc,
    diff,

    advice: ratio >= 10 && diff >= 10000
      ? 'counter in document'
      : 'either fits'
  };
}

export const BUDGET = {
  does: 'Saadab eelarve piiri saavutamisel hoiatuse',

  doesNotDo: 'Eelarve hoiatus ei peata teenust ega takista edasiste kulude tekkimist',

  realLimit: 'Hoiatus käivitab funktsiooni, mis vajadusel lülitab arvelduse välja'
};

export function needsBudget(plan) {
  const name = String(plan)
    .trim()
    .toLowerCase();

  if (name === 'spark') {
    return {
      needs: false,
      reason: 'Spark-plaan piirab kasutamist tasuta kvoodi järgi'
    };
  }

  if (name === 'blaze') {
    return {
      needs: true,
      reason: 'Blaze-plaanis võivad tasuta kvoodi ületamisel tekkida kulud'
    };
  }

  throw new RangeError('Tundmatu hinnaplaan');
}

export const FITS = [
  'Firebase sobib väikese meeskonna kiireks prototüüpimiseks.',
  'Firebase sobib reaalajas uuenevate andmetega rakendustele.',
  'Firebase sobib mobiili- ja veebirakendustele, mis vajavad ühist autentimist.',
  'Firebase sobib projektidele, kus ei soovita ise serverit hallata.',
  'Firebase sobib lihtsate dokumendipõhiste andmemudelite korral.'
];

export const BAD_FOR = [
  'Keeruline aruandlus paljude omavahel seotud andmetega.',
  'Rakendused, mis vajavad sagedasi JOIN-päringuid.',
  'Projektid, kus kogu infrastruktuur peab olema ise majutatud.',
  'Rakendused, mille lugemiste arv võib kontrollimatult kasvada.',
  'Projektid, kus platvormi vahetamine peab olema võimalikult lihtne.'
];

export const LOCK = {
  securityRules: 'Firebase turvareeglid EI PORTEERU otse teisele platvormile.',

  listeners: 'Reaalajas kuulajad ja nende elutsükkel tuleb uuel platvormil uuesti ehitada.',

  auth: 'Paroolidest liiguvad ainult RÄSID koos vajalike räsimisparameetritega.'
};

export function lockLevel({
  usesRules = false,
  usesListeners = false,
  usesAuth = false
} = {}) {
  const points = [
    usesRules,
    usesListeners,
    usesAuth
  ].filter(Boolean).length;

  const levels = [
    'low',
    'medium',
    'high',
    'very high'
  ];

  return {
    points,
    level: levels[points]
  };
}

export const COMPARISON = {
  model: {
    firebase: 'Dokumendipõhine NoSQL-andmemudel',

    supabase: 'PostgreSQL ja relatsiooniline andmemudel'
  },

  queries: {
    firebase: 'Dokumendipäringud, filtrid ja indeksid; ei JOIN',

    supabase: 'SQL-päringud, JOIN, GROUP BY ja koondfunktsioonid'
  },

  rules: {
    firebase: 'Firestore Security Rules',

    supabase: 'PostgreSQL RLS ehk reapõhine ligipääsukontroll'
  },

  auth: {
    firebase: 'Firebase Authentication ja ID-märgid',

    supabase: 'Supabase Auth ja JWT-märgid'
  },

  realtime: {
    firebase: 'onSnapshot kuulajad ja dokumentide muutused',

    supabase: 'Realtime kanalid ja PostgreSQL andmete muutused'
  },

  hosting: {
    firebase: 'Google hallatud pilveplatvorm',

    supabase: 'Hallatud pilveteenus või ise majutatud platvorm'
  }
};

export function suitableBaaS({
  needsSelfHosting = false,
  needsReports = false,
  needsRealtime = false
} = {}) {
  if (needsSelfHosting || needsReports) {
    return 'Supabase';
  }

  if (needsRealtime) {
    return 'Firebase';
  }

  return 'either fits';
}

export const EXIT_PATH = [
  'Andmed: eksport olemasolevast andmebaasist ja import uude andmebaasi.',
  'Failid: failide ja metaandmete kopeerimine uude hoidlasse.',
  'Autentimine: kasutajate, parooliräside ja vajalike parameetrite üleviimine.',
  'Turvareeglid ja kuulajad: ligipääsukontrolli ning reaalaja ühenduste uuesti ehitamine.',
  'KOOD: SDK-kutsete, andmekihi, äriloogika ja testide ümberkirjutamine on kõige kallim osa.'
];