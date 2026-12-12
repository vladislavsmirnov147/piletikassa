export async function buyWRONG(
  db,
  { eventId, row, number, userId }
) {
  const events = db.collection('events');

  const event = await events.findOne({
    _id: eventId
  });

  const seat = event?.seats.find(
    (s) => s.row === row && s.number === number
  );

  if (!seat || seat.sold) {
    return {
      ok: false,
      reason: 'koht on müüdud'
    };
  }

  await events.updateOne(
    {
      _id: eventId,
      seats: {
        $elemMatch: { row, number }
      }
    },
    {
      $set: {
        'seats.$.sold': true,
        'seats.$.userId': userId
      },
      $inc: {
        soldTotal: 1
      }
    }
  );

  return { ok: true };
}

export async function buySeat(
  db,
  { eventId, row, number, userId },
  session
) {
  const result = await db.collection('events').updateOne(
    {
      _id: eventId,
      seats: {
        $elemMatch: {
          row,
          number,
          sold: false
        }
      }
    },
    {
      $set: {
        'seats.$.sold': true,
        'seats.$.userId': userId
      },
      $inc: {
        soldTotal: 1
      }
    },
    { session }
  );

  if (result.modifiedCount === 1) {
    return { ok: true };
  }

  return {
    ok: false,
    reason: 'koht on müüdud'
  };
}

export async function buyInTwoPlaces(
  client,
  db,
  { eventId, seats, userId }
) {
  const session = client.startSession();

  try {
    await session.withTransaction(async () => {
      for (const seat of seats) {
        const result = await buySeat(
          db,
          {
            eventId,
            row: seat.row,
            number: seat.number,
            userId
          },
          session
        );

        if (!result.ok) {
          throw new Error(result.reason);
        }
      }

      await db.collection('orders').insertOne(
        {
          eventId,
          seats,
          userId,
          createdAt: new Date()
        },
        { session }
      );
    });

    return { ok: true };
  } catch (error) {
    if (error.message === 'koht on müüdud') {
      return {
        ok: false,
        reason: error.message
      };
    }

    throw error;
  } finally {
    await session.endSession();
  }
}

export async function batchUpdate(db, items) {
  if (items.length === 0) {
    return {
      match: 0,
      modified: 0,
      errors: 0
    };
  }

  const operations = items.map((item) => ({
    updateOne: {
      filter: { _id: item.id },
      update: { $set: item.set }
    }
  }));

  try {
    const result = await db.collection('events').bulkWrite(
      operations,
      { ordered: false }
    );

    return {
      match: result.matchedCount,
      modified: result.modifiedCount,
      errors: 0
    };
  } catch (error) {
    if (!error.result) {
      throw error;
    }

    return {
      match: error.result.matchedCount,
      modified: error.result.modifiedCount,
      errors: error.writeErrors?.length ?? 1
    };
  }
}

export const BATCH_VS_TX = {
  batch: {
    atomicity: 'Ühe dokumendi piires',
    rollback: 'EI OLE',
    documents: 'Mitu dokumenti',
    error: 'Osa toiminguid võib õnnestuda',
    performance: 'Vähem võrgupäringuid',
    usage: 'Massiline andmete uuendamine'
  },

  transaction: {
    atomicity: 'Kõik või mitte midagi',
    rollback: 'ON',
    documents: 'Mitu dokumenti',
    error: 'Tehing tühistatakse',
    performance: 'Suurem üldkulu',
    usage: 'Seotud andmete muutmine'
  }
};

export const CAP = {
  C: 'Consistency — kooskõla',
  A: 'Availability — käideldavus',
  P: 'Partition tolerance — EI OLE valik, võrgukatkestus võib juhtuda'
};

export function allowsEventual({ what, lagOk }) {
  const name = String(what).toLowerCase();

  if (
    name.includes('seat') ||
    name.includes('koht') ||
    name.includes('ticket') ||
    name.includes('pilet') ||
    name.includes('payment') ||
    name.includes('makse')
  ) {
    return {
      allows: false,
      reason: 'Nende andmete põhjal tehakse OTSUS'
    };
  }

  if (lagOk) {
    return {
      allows: true,
      reason: 'Ajutine viivitus on lubatud'
    };
  }

  return {
    allows: false,
    reason: 'Andmed peavad olema kohe ajakohased'
  };
}