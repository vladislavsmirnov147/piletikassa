import { onSnapshot } from 'firebase/firestore';

import { ticketsRules } from '../materials/rules-base.js';

import {
  myOrdersQuery,
  makeOrderStore
} from '../materials/data-layer-base.js';

export {
  RULE_DOES_NOT_FILTER,
  TWO_RESOURCE
} from '../materials/rules-facts.js';

export const ALL_ALLOWED = `rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`;

export const ONLY_SIGNED_IN = `rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}`;

export const EVENT_RULES = `
    match /events/{id} {
      allow read: if true;

      allow create: if signedIn()
        && request.auth.token.firebase.sign_in_provider != 'anonymous'
        && request.resource.data.organizerId == request.auth.uid;

      allow update: if isAdmin()
        || (
          owner(resource.data.organizerId)
          && request.resource.data.organizerId == resource.data.organizerId
        );

      allow delete: if isAdmin()
        || owner(resource.data.organizerId);

      match /seats/{seatId} {
        allow read: if true;

        allow create, update, delete: if isAdmin()
          || (
            signedIn()
            && owner(
              get(/databases/$(db)/documents/events/$(id))
                .data.organizerId
            )
          );
      }
    }
`;

export const TICKETS = ticketsRules(EVENT_RULES);

export function queryMatchesRule({
  collectionName,
  filters = [],
  userId
}) {
  if (collectionName === 'events') {
    return {
      ok: true
    };
  }

  if (collectionName === 'orders') {
    const matches =
      typeof userId === 'string' &&
      userId.length > 0 &&
      filters.some(filter =>
        filter.field === 'userId' &&
        filter.op === '==' &&
        filter.value === userId
      );

    return matches
      ? { ok: true }
      : {
          ok: false,
          reason: 'Päring peab piirama ostud kasutaja uid järgi'
        };
  }

  return {
    ok: false,
    reason: 'Päringu õigused ei ole tõestatud'
  };
}

export function testCases({
  path,
  ownerUid,
  foreignUid
}) {
  return [
    {
      name: 'omanik loeb',
      path,
      uid: ownerUid,
      operation: 'read',
      expected: 'ALLOWED'
    },
    {
      name: 'omanik kirjutab',
      path,
      uid: ownerUid,
      operation: 'write',
      expected: 'ALLOWED'
    },
    {
      name: 'võõras loeb',
      path,
      uid: foreignUid,
      operation: 'read',
      expected: 'DENIED'
    },
    {
      name: 'võõras kirjutab',
      path,
      uid: foreignUid,
      operation: 'write',
      expected: 'DENIED'
    },
    {
      name: 'sisse logimata kasutaja',
      path,
      uid: null,
      operation: 'write',
      expected: 'DENIED'
    }
  ];
}

function ruleBlocks(rules) {
  const clean = rules
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');

  const tokens = clean.match(
    /match\s+\/(?:[^\s{}]+|\{[^{}]+\})+|\{|\}/g
  ) ?? [];

  const blocks = [];
  const stack = [];
  let pending = null;

  for (const token of tokens) {
    if (token.startsWith('match')) {
      pending = token.replace(/^match\s+/, '');
      continue;
    }

    if (token === '{') {
      const parent = stack.length
        ? stack[stack.length - 1]
        : '';

      let path = parent;

      if (pending !== null) {
        if (/^\/databases\/\{[^}]+\}\/documents$/.test(pending)) {
          path = '';
        } else {
          path = parent + pending;
          blocks.push(path);
        }
      }

      stack.push(path);
      pending = null;
      continue;
    }

    if (token === '}') {
      stack.pop();
    }
  }

  return [...new Set(blocks)];
}

function matchesBlock(block, path) {
  const expected = block.split('/').filter(Boolean);
  const actual = path.split('/').filter(Boolean);

  if (expected.length !== actual.length) {
    return false;
  }

  return expected.every((part, index) => {
    return /^\{[^}]+\}$/.test(part)
      || part === actual[index];
  });
}

export function uncoveredBlocks(rules, touched = []) {
  return ruleBlocks(rules).filter(block =>
    !touched.some(path => matchesBlock(block, path))
  );
}

export function makeDataLayer(db, { userId }) {
  const store = makeOrderStore(db, { userId });

  function listenMyOrders(callback) {
    return onSnapshot(
      myOrdersQuery(db, userId),

      snapshot => {
        callback({
          all: snapshot.docs.map(document => ({
            ...document.data(),
            id: document.id
          })),

          changeCount: snapshot.docChanges().length,

          fromCache: snapshot.metadata.fromCache
        });
      },

      error => {
        callback({
          err: error.code ?? 'unknown'
        });
      }
    );
  }

  return {
    ...store,
    listenMyOrders
  };
}

export const LISTENER_COST =
  'Esimene teade loeb kõik dokumendid, järgmised teated sisaldavad muutusi; lõpetamata kuulaja võib suurendada kulusid';