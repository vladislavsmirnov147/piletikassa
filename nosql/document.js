// C10 Ex1 — dokumendimudel ja andmete kuju

export const FAMILIES = {
  document: {
    example: 'MongoDB ja Cloud Firestore',
    fits: 'Pesastatud andmed ja terviklikud dokumendid',
    bad_for: 'Keerulised palju-mitmele seosed'
  },

  key_value: {
    example: 'Redis ja Amazon DynamoDB',
    fits: 'Kiire ligipääs väärtusele võtme kaudu',
    bad_for: 'Keerulised päringud väärtuste sisu järgi'
  },

  column: {
    example: 'Apache Cassandra ja HBase',
    fits: 'Suured andmemahud ja hajutatud kirjutamine',
    bad_for: 'Keerulised seosed ja paindlikud JOIN-päringud'
  },

  graph: {
    example: 'Neo4j ja Amazon Neptune',
    fits: 'Seoste, võrgustike ja teekondade analüüs',
    bad_for: 'Lihtsad võtme järgi tehtavad masspäringud'
  }
};


// 1. Normaliseeritud andmed

export function normalized(event, seats) {
  const {
    venueName,
    venueCity,
    ...eventData
  } = event;

  return {
    events: [
      {
        ...eventData
      }
    ],

    seats: seats.map(seat => ({
      ...seat,
      eventId: event.id
    }))
  };
}


// 2. Denormaliseeritud andmed

export function denormalized(event, seats) {
  const {
    venueId,
    venueName,
    venueCity,
    ...eventData
  } = event;

  return {
    events: [
      {
        ...eventData,

        venue: {
          name: venueName,
          city: venueCity
        },

        seats: seats.map(seat => ({
          ...seat
        }))
      }
    ]
  };
}


// 3. Dubleerimise hind

export function duplicationCost({
  copies,
  changesPerDay,
  readsPerDay
}) {
  const writes = copies * changesPerDay;
  const savedReads = readsPerDay;
  const worth = savedReads > writes;

  const reason = worth
    ? 'KOOPIA TASUB: säästetud lugemisi on rohkem kui kirjutamisi.'
    : 'HOIA VIITENA: kirjutamiste hind ei ole lugemiste säästust väiksem.';

  return {
    writes,
    savedReads,
    worth,
    reason
  };
}


// 4. Dokumendi suuruse piir

export const DOC_LIMIT = 16 * 1024 * 1024;

export function checkSize(document) {
  const bytes = Buffer.byteLength(
    JSON.stringify(document),
    'utf8'
  );

  return {
    bytes,
    fits: bytes <= DOC_LIMIT
  };
}


// 5. Kasvav massiiv

export function growingArray({
  name,
  growsPerDay,
  bounded
}) {
  const advice = bounded
    ? 'can nest'
    : 'own collection';

  return {
    name,
    growsPerDay,
    bounded,
    advice,

    reason: bounded
      ? 'Massiivi kasv on piiratud.'
      : 'Piiramatu massiiv võib ületada dokumendi suuruse piiri.'
  };
}


// 6. Andmekuju valimine

export function pickShape({
  readTogether = false,
  childrenAvg = 0,
  childrenGrow = false,
  childrenQueriedAlone = false
} = {}) {

  if (childrenGrow) {
    return 'reference';
  }

  if (childrenQueriedAlone) {
    return 'reference';
  }

  if (!readTogether) {
    return 'reference';
  }

  if (childrenAvg > 100) {
    return 'reference';
  }

  return 'nested';
}