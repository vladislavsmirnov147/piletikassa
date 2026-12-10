import { retryOnDeadlock, orderLocks } from '../materials/retry.js';

export { orderLocks };

export const ERROR_CODES = {
  ER_DUP_ENTRY: {
    http: 409,
    kind: 'duplicate',
    retryable: false
  },
  ER_NO_REFERENCED_ROW_2: {
    http: 422,
    kind: 'missing_reference',
    retryable: false
  },
  ER_ROW_IS_REFERENCED_2: {
    http: 409,
    kind: 'referenced',
    retryable: false
  },
  ER_CHECK_CONSTRAINT_VIOLATED: {
    http: 422,
    kind: 'constraint',
    retryable: false
  },
  ER_DATA_TOO_LONG: {
    http: 422,
    kind: 'too_long',
    retryable: false
  },
  ER_LOCK_DEADLOCK: {
    http: 409,
    kind: 'deadlock',
    retryable: true
  },
  ER_LOCK_WAIT_TIMEOUT: {
    http: 503,
    kind: 'timeout',
    retryable: true
  }
};

export function translateError(err) {
  const result = {
    ...(ERROR_CODES[err?.code] ?? {
      http: 500,
      kind: 'unknown',
      retryable: false
    })
  };

  if (err?.code === 'ER_DUP_ENTRY') {
    const message = err.sqlMessage ?? err.message ?? '';

    if (message.includes('uq_ticket_seat')) {
      result.field = 'seat';
    } else if (message.includes('uq_user_email')) {
      result.field = 'email';
    } else {
      result.field = null;
    }
  }

  return result;
}

export const TX_BEGIN = {
  inside: [
    'SELECT ... FOR UPDATE',
    'INSERT',
    'UPDATE',
    'DELETE',
    'COMMIT',
    'ROLLBACK'
  ],
  outside: [
    'HTTP-päring',
    'makseteenuse päring',
    'e-kirja saatmine',
    'kasutaja sisendi ootamine',
    'andmete valideerimine'
  ]
};

export async function buyWRONG(pool, { userId, seatId }) {
  const [existing] = await pool.execute(
    'SELECT id FROM ticket WHERE seat_id = ?',
    [seatId]
  );

  if (existing.length > 0) {
    return {
      ok: false,
      reason: 'koht on müüdud'
    };
  }

  const [order] = await pool.execute(
    'INSERT INTO orders (user_id, state) VALUES (?, ?)',
    [userId, 'paid']
  );

  const [ticket] = await pool.execute(
    'INSERT INTO ticket (order_id, seat_id) VALUES (?, ?)',
    [order.insertId, seatId]
  );

  return {
    ok: true,
    orderId: order.insertId,
    ticketId: ticket.insertId
  };
}

async function purchase(pool, userId, seatIds) {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    for (const seatId of seatIds) {
      const [seats] = await conn.execute(
        'SELECT id FROM seat WHERE id = ? FOR UPDATE',
        [seatId]
      );

      if (seats.length === 0) {
        await conn.rollback();

        return {
          ok: false,
          reason: 'kohta ei leitud'
        };
      }
    }

    for (const seatId of seatIds) {
      const [existing] = await conn.execute(
        'SELECT id FROM ticket WHERE seat_id = ?',
        [seatId]
      );

      if (existing.length > 0) {
        await conn.rollback();

        return {
          ok: false,
          reason: 'koht on müüdud'
        };
      }
    }

    const [order] = await conn.execute(
      'INSERT INTO orders (user_id, state) VALUES (?, ?)',
      [userId, 'paid']
    );

    const ticketIds = [];

    for (const seatId of seatIds) {
      const [ticket] = await conn.execute(
        'INSERT INTO ticket (order_id, seat_id) VALUES (?, ?)',
        [order.insertId, seatId]
      );

      ticketIds.push(ticket.insertId);
    }

    await conn.commit();

    return {
      ok: true,
      orderId: order.insertId,
      ticketId: ticketIds[0],
      ticketIds
    };
  } catch (err) {
    await conn.rollback();

    const translated = translateError(err);

    if (
      translated.kind === 'duplicate' &&
      translated.field === 'seat'
    ) {
      return {
        ok: false,
        reason: 'koht on müüdud'
      };
    }

    throw err;
  } finally {
    conn.release();
  }
}

export async function buy(pool, { userId, seatId }) {
  return purchase(pool, userId, [seatId]);
}

export async function buyMany(pool, { userId, seatIds }) {
  const ids = orderLocks(seatIds);

  if (ids.length === 0) {
    return {
      ok: false,
      reason: 'kohti ei valitud'
    };
  }

  return retryOnDeadlock(
    () => purchase(pool, userId, ids),
    {
      attempts: 3,
      retryable: (err) => translateError(err).retryable
    }
  );
}