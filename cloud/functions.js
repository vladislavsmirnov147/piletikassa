import { FieldValue } from 'firebase-admin/firestore';

import {
  EMULATORS,
  KNOWN_DIFFERS,
  servicesFor
} from '../materials/functions-base.js';

import {
  SPA_REWRITE
} from '../materials/spa-rewrite.js';

export {
  COUNTER,
  CONNECTION_PLACE,
  BLAZE,
  EMULATORS
} from '../materials/functions-base.js';

export const TRIGGERS = {
  http: {
    fits: 'Toimingud, mida turvareeglid EI SAA teha: maksed, välised teenused ja serveripoolne äriloogika',
    badFor: 'Lugemine, mida klient saab ise teha, on lisatasu ilma kasuta'
  },

  event: {
    fits: 'Andmete muutmisele reageerimine, loendurid ja failide töötlemine',
    badFor: 'Keelatud kirjutamise ennetamine'
  }
};

export const TRIGGER_LIMIT =
  'Päästik käivitub PÄRAST kirjutamist. Halva kirjutamise ennetamine on turvareeglite töö.';

export const MARKERS = 'processedEvents';

export async function applyOnce(db, eventId, work) {
  if (
    typeof eventId !== 'string' ||
    !eventId ||
    eventId.includes('/')
  ) {
    throw new RangeError('Vigane sündmuse tunnus');
  }

  const marker = db
    .collection(MARKERS)
    .doc(eventId);

  return db.runTransaction(async transaction => {
    const previous = await transaction.get(marker);

    if (previous.exists) {
      return false;
    }

    await work(transaction);

    transaction.create(marker, {
      eventId,
      processedAt: FieldValue.serverTimestamp()
    });

    return true;
  });
}

export const COLD_START = {
  increases: [
    'Suur sõltuvuste puu',
    'Raske töö mooduli laadimisel',
    'Aeglane väliste ühenduste loomine'
  ],

  reduces: [
    'Väiksem sõltuvuste arv',
    'Laisk ühenduse loomine',
    'Olemasoleva ühenduse korduskasutamine'
  ]
};

export const EMULATOR_DIFFERS = [
  ...KNOWN_DIFFERS,
  'Külmkäivitus: kohalik käivitus ei näita päris pilvekeskkonna külmkäivituse aega'
];

export const DATA = {
  exportCmd: 'firebase emulators:export ./emulator-data',

  importCmd: 'firebase emulators:start --import=./emulator-data',

  saveOnExit: 'firebase emulators:start --import=./emulator-data --export-on-exit=./emulator-data'
};

function pathParts(path) {
  return String(path)
    .split('/')
    .filter(Boolean);
}

function isVariable(part) {
  return /^\{[^{}]+\}$/.test(part);
}

export function isCycle({
  triggerPath,
  writePath
}) {
  const trigger = pathParts(triggerPath);
  const target = pathParts(writePath);

  if (
    trigger.length === 0 ||
    trigger.length !== target.length
  ) {
    return {
      cycle: false,
      reason: null
    };
  }

  const sameCollection = trigger.every(
    (part, index) => {
      if (
        trigger.length % 2 === 0 &&
        index === trigger.length - 1
      ) {
        return true;
      }

      return part === target[index] ||
        isVariable(part) ||
        isVariable(target[index]);
    }
  );

  if (sameCollection) {
    return {
      cycle: true,
      reason: `LÕPUTU TSÜKKEL: ${triggerPath} ja ${writePath} võivad käivitada sama päästiku`
    };
  }

  return {
    cycle: false,
    reason: null
  };
}

export function makeTrigger({
  connect,
  listens = 'orders',
  writes = 'events'
}) {
  const risk = isCycle({
    triggerPath: listens,
    writePath: writes
  });

  if (risk.cycle) {
    throw new Error(risk.reason);
  }

  let connection;

  async function getConnection() {
    if (!connection) {
      connection = Promise.resolve()
        .then(() => connect())
        .catch(error => {
          connection = undefined;
          throw error;
        });
    }

    return connection;
  }

  return async function handleEvent(event) {
    const eventId = event?.eventId;
    const data = event?.data;

    if (
      typeof eventId !== 'string' ||
      !eventId ||
      eventId.includes('/') ||
      typeof data?.eventId !== 'string' ||
      !data.eventId ||
      data.eventId.includes('/') ||
      !Number.isSafeInteger(data.seats) ||
      data.seats <= 0
    ) {
      throw new RangeError('Vigased sündmuse andmed');
    }

    const db = await getConnection();

    const done = await applyOnce(
      db,
      eventId,

      async transaction => {
        const target = db
          .collection(writes)
          .doc(data.eventId);

        transaction.set(
          target,
          {
            changedSeats: FieldValue.increment(
              data.seats
            )
          },
          {
            merge: true
          }
        );
      }
    );

    if (!done) {
      return {
        done: false,
        reason: 'juba nähtud'
      };
    }

    return {
      done: true
    };
  };
}

export function makeFirebaseJson() {
  const services = servicesFor();

  const emulators = Object.fromEntries(
    Object.entries(EMULATORS).map(
      ([name, port]) => [
        name,
        {
          host: '127.0.0.1',
          port
        }
      ]
    )
  );

  emulators.ui.enabled = true;
  emulators.singleProjectMode = true;

  return {
    ...services,

    hosting: {
      ...services.hosting,
      rewrites: [SPA_REWRITE]
    },

    emulators
  };
}