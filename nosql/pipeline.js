// C10 Ex3 — koondamiskonveier

// 1. Sündmuste koond linnade kaupa

export function citySummary({ city } = {}) {
  const filter = {};

  if (city) {
    filter['venue.city'] = city;
  }

  return [
    {
      $match: filter
    },
    {
      $group: {
        _id: '$venue.city',
        eventCount: { $sum: 1 },
        avgPrice: { $avg: '$price' }
      }
    },
    {
      $sort: {
        eventCount: -1,
        _id: 1
      }
    },
    {
      $project: {
        _id: 0,
        city: '$_id',
        eventCount: 1,
        avgPrice: {
          $round: ['$avgPrice', 2]
        }
      }
    }
  ];
}


// 2. $lookup — sündmused ja piletid

export function orderSummary() {
  return [
    {
      $lookup: {
        from: 'tickets',
        localField: '_id',
        foreignField: 'eventId',
        as: 'tickets'
      }
    },
    {
      $addFields: {
        sold: {
          $size: '$tickets'
        }
      }
    },
    {
      $addFields: {
        free: {
          $subtract: ['$seatCount', '$sold']
        }
      }
    },
    {
      $project: {
        tickets: 0
      }
    }
  ];
}


// 3. Konveier või loendur dokumendis

export function adviseSummary({
  timesPerDay = 0,
  accuracyNeed = 'report'
} = {}) {

  if (
    accuracyNeed === 'instant' &&
    timesPerDay >= 100
  ) {
    return 'counter in document';
  }

  return 'pipeline';
}


// 4. Halb etappide järjekord

export const BAD_ORDER = [
  {
    $group: {
      _id: '$venue.city',
      eventCount: { $sum: 1 }
    }
  },
  {
    $match: {
      _id: 'Tartu'
    }
  }
];


// 5. Hea etappide järjekord

export const GOOD_ORDER = [
  {
    $match: {
      'venue.city': 'Tartu'
    }
  },
  {
    $group: {
      _id: '$venue.city',
      eventCount: { $sum: 1 }
    }
  }
];


// 6. Etappide nimed

export function stageNames(pipeline) {
  return pipeline.map(
    stage => Object.keys(stage)[0]
  );
}


// 7. Filtri asukoha kontroll

export function filterIsFirst(pipeline) {
  const names = stageNames(pipeline);
  const position = names.indexOf('$match');

  if (position === -1) {
    return {
      ok: true,
      reason: 'Konveieris puudub filter.'
    };
  }

  if (position === 0) {
    return {
      ok: true,
      reason: '$match on esimene etapp.'
    };
  }

  return {
    ok: false,
    reason: `$match on ${position + 1}. etapp. Filter peaks olema esimene.`
  };
}


// 8. Koondamine kursoriga

export async function aggregateAsStream(
  db,
  pipeline,
  onRow
) {
  const cursor = db
    .collection('events')
    .aggregate(pipeline);

  let count = 0;

  try {
    for await (const row of cursor) {
      await onRow(row);
      count += 1;
    }

    return count;

  } finally {
    await cursor.close();
  }
}


// 9. MongoDB piirid

export const LIMITS = {
  document: 16 * 1024 * 1024,
  stage: 100 * 1024 * 1024,
  result: 'cursor'
};