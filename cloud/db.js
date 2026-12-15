export { SDK, ADMIN_RULE } from '../materials/sdk-table.js';
export { SPARK } from '../materials/spark-plan.js';

export const DOES_IT = [
  'Authentication: kasutajad ja sisselogimine',
  'Firestore: andmebaas ja reaalajakuulajad',
  'Storage: failide hoidmine',
  'Hosting: veebilehe majutus ja HTTPS',
  'Functions: serverikood ja skaleerimine'
];

export const PAYS = [
  'Turvaloogika elab REEGLIKEELES',
  'Hind kasvab LUGEMISTE arvuga',
  'Sõltuvus teenusepakkujast',
  'Piiratud päringud ja aruandlus',
  'Kolimine nõuab rakenduse ümberkirjutamist'
];

export function suitableSdk({ where }) {
  if (where === 'browser') {
    return 'client';
  }

  if (where === 'server') {
    return 'admin';
  }

  return null;
}

export function readsPerDay({
  listenerCount,
  docCount,
  changesPerHourPerDoc
}) {
  const first = listenerCount * docCount;

  const changes =
    listenerCount *
    docCount *
    changesPerHourPerDoc *
    24;

  return {
    first,
    changes,
    total: first + changes
  };
}

export function fitsSpark(reads) {
  return Number.isFinite(reads) &&
    reads >= 0 &&
    reads <= 50000;
}

export const WHERE_IT_WENT = {
  'routing (C06)': 
    'Kliendi päringud lähevad otse Firebase teenustesse',

  'file upload (C08 Ex3)':
    'Failide kontroll kolib Storage turvareeglitesse',

  'database (C09–C10)':
    'Andmed ja päringud kolivad Firestore teenusesse',

  'authentication (C11)':
    'Paroolid ja ID-märgid haldab Firebase Auth',

  'permissions and IDOR (C11 Ex5)':
    'Õigused kolivad turvareeglitesse, kuid SAMA viga on seal võimalik',

  'rate limiting (C12 Ex4)':
    'Teenuse kvoodid ja platvormi piirangud, MITTE sinu kood; äriloogika piirangud jäävad rakendusse'
};

export const ADMIN_TRAP =
  'IDOR: kliendilt saadud dokumendi id ei tõesta kasutaja õigust sellele dokumendile';

export function makeAdminGuard({ adminDb }) {
  const collections = ['orders'];

  function validId(id) {
    return typeof id === 'string' &&
      id.length > 0 &&
      id !== '.' &&
      id !== '..' &&
      !id.includes('/');
  }

  function mayAccess(data, askerUid, askerRole) {
    return typeof askerUid === 'string' &&
      askerUid.length > 0 &&
      (
        askerRole === 'admin' ||
        data.userId === askerUid
      );
  }

  async function read({
    collectionName,
    id,
    askerUid,
    askerRole
  }) {
    if (!collections.includes(collectionName) ||
        !validId(id)) {
      return {
        ok: false,
        code: 404
      };
    }

    const snapshot = await adminDb
      .collection(collectionName)
      .doc(id)
      .get();

    if (!snapshot.exists) {
      return {
        ok: false,
        code: 404
      };
    }

    const data = snapshot.data();

    if (!mayAccess(data, askerUid, askerRole)) {
      return {
        ok: false,
        code: 404
      };
    }

    return {
      ok: true,
      data
    };
  }

  async function modify({
    collectionName,
    id,
    askerUid,
    askerRole,
    change,
    allowedFields = []
  }) {
    if (!collections.includes(collectionName) ||
        !validId(id)) {
      return {
        ok: false,
        code: 404
      };
    }

    const ref = adminDb
      .collection(collectionName)
      .doc(id);

    return adminDb.runTransaction(async transaction => {
      const snapshot = await transaction.get(ref);

      if (!snapshot.exists ||
          !mayAccess(
            snapshot.data(),
            askerUid,
            askerRole
          )) {
        return {
          ok: false,
          code: 404
        };
      }

      if (!change ||
          typeof change !== 'object' ||
          Array.isArray(change)) {
        return {
          ok: false,
          code: 400
        };
      }

      const denied = Object.keys(change).filter(
        field =>
          !allowedFields.includes(field) ||
          ['userId', 'cost', 'state', 'eventId']
            .includes(field)
      );

      if (denied.length > 0) {
        return {
          ok: false,
          code: 400,
          denied
        };
      }

      if (Object.hasOwn(change, 'seats') &&
          (!Number.isInteger(change.seats) ||
           change.seats < 1 ||
           change.seats > 500)) {
        return {
          ok: false,
          code: 400
        };
      }

      if (Object.keys(change).length > 0) {
        transaction.update(ref, change);
      }

      return {
        ok: true
      };
    });
  }

  return {
    read,
    modify
  };
}