import { randomUUID } from 'node:crypto';
import { makeTestPool, fillForTest } from './db.js';
import { eventsJoin, bloat } from '../db/relations.js';

const pool = makeTestPool();
const conn = await pool.getConnection();

try {
  await conn.beginTransaction();

  await fillForTest(conn, 2000);

  console.log('LEFT JOIN JA JOIN');

  const leftRows = await eventsJoin(
    conn, { queries: 0 }
  );

  const [joinRows] = await conn.execute(`
    SELECT e.id, e.name, e.seat_count,
           COUNT(t.id) AS sold,
           e.seat_count - COUNT(t.id) AS free
    FROM event e
    JOIN seat s ON s.event_id = e.id
    LEFT JOIN ticket t ON t.seat_id = s.id
    GROUP BY e.id, e.name, e.seat_count
    ORDER BY e.id
  `);

  console.log('LEFT JOIN ->', leftRows.length, 'rida');
  console.log('JOIN ->', joinRows.length, 'rida');

  console.log(
    'Kadunud sündmusi:',
    leftRows.length - joinRows.length
  );

  console.log('\nCOUNT JA COUNT(DISTINCT)');

  const [user] = await conn.execute(`
    INSERT INTO user (email, name, password_hash)
    VALUES (?, ?, ?)
  `, [
    `measure-${randomUUID()}@proov.ee`,
    'Proovikasutaja',
    'demo_hash'
  ]);

  const userId = user.insertId;

  const [[venue]] = await conn.query(
    'SELECT id FROM venue ORDER BY id LIMIT 1'
  );

  for (let i = 0; i < 3; i++) {
    await conn.execute(
      'INSERT INTO orders (user_id) VALUES (?)',
      [userId]
    );
  }

  for (let i = 0; i < 2; i++) {
    await conn.execute(`
      INSERT INTO event (
        venue_id,
        organizer_id,
        name,
        starts_at,
        seat_count,
        price
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      venue.id,
      userId,
      'Paisumise proov ' + i,
      '2026-12-20 19:00:00',
      12,
      15
    ]);
  }

  const result = await bloat(conn, userId);

  console.log('bloat():', result);

  const [[counts]] = await conn.execute(`
    SELECT
      COUNT(o.id) AS counted_orders,
      COUNT(e.id) AS counted_events,
      COUNT(DISTINCT o.id) AS distinct_orders,
      COUNT(DISTINCT e.id) AS distinct_events
    FROM user u
    LEFT JOIN orders o ON o.user_id = u.id
    LEFT JOIN event e ON e.organizer_id = u.id
    WHERE u.id = ?
  `, [userId]);

  console.log('COUNT orders:', counts.counted_orders);
  console.log('COUNT events:', counts.counted_events);

  console.log(
    'COUNT(DISTINCT orders):',
    counts.distinct_orders
  );

  console.log(
    'COUNT(DISTINCT events):',
    counts.distinct_events
  );

  console.log('\nKASUTAJA ILMA SÜNDMUSTETA');

  await conn.execute(
    'DELETE FROM event WHERE organizer_id = ?',
    [userId]
  );

  const withoutEvents = await bloat(conn, userId);

  console.log('bloat():', withoutEvents);

  console.log('\nMõõtmised lõpetatud');

} finally {
  try {
    await conn.rollback();
  } finally {
    conn.release();
    await pool.end();
  }
}