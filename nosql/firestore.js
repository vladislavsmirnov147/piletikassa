export const DOC_LIMIT = 1024 * 1024;

export function seatId(row, number) {
  return `r${row}n${number}`;
}

export const PATHS = {
  events: 'events',

  event: (id) => `events/${id}`,

  seats: (id) => `events/${id}/seats`,

  seat: (id, row, number) =>
    `events/${id}/seats/${seatId(row, number)}`
};

export const INDEXES = [
  {
    collection: 'events',
    fields: ['venue.city', 'startsAt']
  },
  {
    collection: 'events',
    fields: ['price', 'startsAt']
  }
];

export const CANNOT_DO = [
  'JOIN eri kollektsioonide vahel',
  'Täistekstiotsing',
  'Suvaline agregaat',
  'GROUP BY nagu SQL-is',
  'Indeksita päring'
];

export function neededIndex({
  collection,
  equalities = [],
  inequalities = [],
  order = []
} = {}) {
  const fields = [...new Set([
    ...equalities,
    ...inequalities,
    ...order
  ])];

  return {
    collection,
    fields,
    composite: fields.length > 1
  };
}

export async function makeEvent(db, id, data) {
  await db.doc(PATHS.event(id)).set(data);
  return id;
}

export async function readEvent(db, id) {
  const snapshot = await db.doc(PATHS.event(id)).get();

  if (!snapshot.exists) {
    return null;
  }

  return {
    ...snapshot.data(),
    id: snapshot.id
  };
}

export async function readAll(query) {
  const snapshot = await query.get();

  return snapshot.docs.map((doc) => ({
    ...doc.data(),
    id: doc.id
  }));
}

export async function makeSeats(db, eventId, rows, cols) {
  const paths = [];
  let batch = db.batch();
  let pending = 0;

  for (let row = 1; row <= rows; row++) {
    for (let number = 1; number <= cols; number++) {
      const path = PATHS.seat(eventId, row, number);

      batch.set(db.doc(path), {
        eventId,
        row,
        number,
        sold: false
      });

      paths.push(path);
      pending++;

      if (pending === 500) {
        await batch.commit();
        batch = db.batch();
        pending = 0;
      }
    }
  }

  if (pending > 0) {
    await batch.commit();
  }

  return paths;
}

export async function markSold(
  db,
  eventId,
  row,
  number,
  ticketId
) {
  await db.doc(PATHS.seat(eventId, row, number)).update({
    sold: true,
    ticketId
  });
}

export function allFreeSeats(db, { per = 50 } = {}) {
  return db.collectionGroup('seats')
    .where('sold', '==', false)
    .limit(per);
}

export function watchFreeSeats(
  db,
  eventId,
  { onChange, err } = {}
) {
  const query = db.collection(PATHS.seats(eventId))
    .where('sold', '==', false);

  return query.onSnapshot(
    (snapshot) => {
      const changes = snapshot.docChanges().map((change) => ({
        kind: change.type,
        id: change.doc.id,
        data: change.doc.data()
      }));

      if (onChange) {
        onChange({
          free: snapshot.size,
          changes
        });
      }
    },
    (error) => {
      if (err) {
        err(error);
      }
    }
  );
}