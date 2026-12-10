import { makeTestPool, cleanOrders } from './db.js';
import { buyMany, translateError } from '../db/transaction.js';

const pool = makeTestPool();

try {
  await cleanOrders(pool);

  const [[user]] = await pool.query(
    'SELECT id FROM user ORDER BY id LIMIT 1'
  );

  const seats = (await pool.query(
    'SELECT id FROM seat ORDER BY id LIMIT 11'
  ))[0].map(r => r.id);

  const [[timeout]] = await pool.query(
    'SELECT @@innodb_lock_wait_timeout AS seconds'
  );

  console.log('innodb_lock_wait_timeout:', timeout.seconds);

  const conn = await pool.getConnection();

  async function measure(sql, params = []) {
    try {
      await conn.execute(sql, params);
      console.log(sql, '-> VIGA EI TEKKINUD');
    } catch (err) {
      console.log(sql);
      console.log(err.code, JSON.stringify(translateError(err)));
    }
  }

  try {
    await conn.beginTransaction();

    const [order] = await conn.execute(
      'INSERT INTO orders (user_id, state) VALUES (?, ?)',
      [user.id, 'paid']
    );

    await conn.execute(
      'INSERT INTO ticket (order_id, seat_id) VALUES (?, ?)',
      [order.insertId, seats[0]]
    );

    await measure(
      'INSERT INTO ticket (order_id, seat_id) VALUES (?, ?)',
      [order.insertId, seats[0]]
    );

    await measure(
      'INSERT INTO orders (user_id, state) VALUES (?, ?)',
      [2147483647, 'paid']
    );

    await measure(
      'DELETE FROM user WHERE id = ?',
      [user.id]
    );

    await measure(
      'UPDATE event SET seat_count = 0'
    );

    await measure(
      'UPDATE orders SET state = ? WHERE id = ?',
      ['x'.repeat(100), order.insertId]
    );

    await measure(
      'SELECT nonexistent_column FROM ticket'
    );

  } finally {
    await conn.rollback();
    conn.release();
  }

  await pool.query(
    "SET GLOBAL innodb_monitor_enable = 'lock_deadlocks'"
  );

  async function deadlocks() {
    const [[row]] = await pool.query(
      "SELECT `COUNT` AS n FROM information_schema.INNODB_METRICS WHERE NAME = 'lock_deadlocks'"
    );

    return Number(row.n);
  }

  const before = await deadlocks();

  const pairs = [
    [seats[1], seats[2]],
    [seats[3], seats[4]],
    [seats[5], seats[6]],
    [seats[7], seats[8]],
    [seats[9], seats[10]]
  ];

  const answers = await Promise.allSettled(
    pairs.flatMap(([a, b]) => [
      buyMany(pool, {
        userId: user.id,
        seatIds: [a, b]
      }),
      buyMany(pool, {
        userId: user.id,
        seatIds: [b, a]
      })
    ])
  );

  const after = await deadlocks();

  console.log('lock_deadlocks enne:', before);
  console.log('lock_deadlocks pärast:', after);
  console.log('Ummikseisude vahe:', after - before);

  console.log('Õnnestus:', answers.filter(
    x => x.status === 'fulfilled' && x.value.ok
  ).length);

  console.log('Keeldus:', answers.filter(
    x => x.status === 'fulfilled' && !x.value.ok
  ).length);

  console.log('Viset:', answers.filter(
    x => x.status === 'rejected'
  ).length);

  const [[tickets]] = await pool.query(
    'SELECT COUNT(*) AS n FROM ticket'
  );

  console.log('Pileteid:', tickets.n);

} finally {
  await cleanOrders(pool);
  await pool.end();
}