import { makeTestConn, reset } from './db.js';
import { migrate, seed } from '../db/migrations.js';

const conn = await makeTestConn();

async function check(name, sql, params = []) {
  await conn.beginTransaction();

  try {
    await conn.execute(sql, params);
    console.log(`${name} -> PIIRANG EI RAKENDUNUD`);
  } catch (error) {
    console.log(`${name} -> ${error.code}`);
  } finally {
    await conn.rollback();
  }
}

async function counts(name) {
  const result = [];

  for (const table of ['user', 'venue', 'event', 'seat']) {
    const [[row]] = await conn.query(
      `SELECT COUNT(*) AS n FROM ${table}`
    );

    result.push(`${table}=${row.n}`);
  }

  console.log(`${name}: ${result.join(', ')}`);
}

try {
  const [[version]] = await conn.query(
    'SELECT VERSION() AS version'
  );

  console.log('MySQL versioon:', version.version);

  await reset(conn);

  console.log('\nMIGRATSIOONID');

  const first = await migrate(conn);
  const second = await migrate(conn);

  console.log('Esimene:', JSON.stringify(first));
  console.log('Teine:', JSON.stringify(second));

  console.log('\nSEEMNEANDMED');

  await seed(conn);
  await counts('Esimene seeme');

  await seed(conn);
  await counts('Teine seeme');

  await conn.query(
    'DELETE FROM seat WHERE row_no = 3'
  );

  await counts('Kolmas rida kustutatud');

  await seed(conn);
  await counts('Kolmas rida taastatud');

  const [[user]] = await conn.query(
    'SELECT id FROM user LIMIT 1'
  );

  const [[venue]] = await conn.query(
    'SELECT id FROM venue LIMIT 1'
  );

  const [[event]] = await conn.query(
    'SELECT id FROM event LIMIT 1'
  );

  const [[seat]] = await conn.query(
    'SELECT id, row_no, seat_no FROM seat LIMIT 1'
  );

  const [[freeSeat]] = await conn.execute(
    'SELECT id FROM seat WHERE id <> ? LIMIT 1',
    [seat.id]
  );

  console.log('\nPIIRANGUTE KONTROLL');

  await check(
    'Sama e-post kaks korda',
    'INSERT INTO user (email, name, password_hash) VALUES (?, ?, ?)',
    ['organizer@piletikassa.ee', 'Test', 'test']
  );

  await check(
    'Sama toimumiskoht kaks korda',
    'INSERT INTO venue (name) VALUES (?)',
    ['Tallinna kontserdisaal']
  );

  const eventSql = `
    INSERT INTO event (
      venue_id, organizer_id, name,
      starts_at, seat_count, price
    ) VALUES (?, ?, ?, ?, ?, ?)
  `;

  await check(
    'Olematu toimumiskoht',
    eventSql,
    [99999, user.id, 'Test', '2026-12-01 19:00:00', 12, 15]
  );

  await check(
    'Olematu korraldaja',
    eventSql,
    [venue.id, 99999, 'Test', '2026-12-01 19:00:00', 12, 15]
  );

  await check(
    'Sündmus, millel on 0 kohta',
    eventSql,
    [venue.id, user.id, 'Test', '2026-12-01 19:00:00', 0, 15]
  );

  await check(
    'Negatiivne hind',
    eventSql,
    [venue.id, user.id, 'Test', '2026-12-01 19:00:00', 12, -1]
  );

  await check(
    'Sama istekoht kaks korda',
    'INSERT INTO seat (event_id, row_no, seat_no) VALUES (?, ?, ?)',
    [event.id, seat.row_no, seat.seat_no]
  );

  await check(
    'Koht olematul sündmusel',
    'INSERT INTO seat (event_id, row_no, seat_no) VALUES (?, ?, ?)',
    [99999, 1, 1]
  );

  await check(
    'Tellimus olematu kasutajaga',
    'INSERT INTO orders (user_id, state) VALUES (?, ?)',
    [99999, 'paid']
  );

  const [order] = await conn.execute(
    'INSERT INTO orders (user_id, state) VALUES (?, ?)',
    [user.id, 'paid']
  );

  await conn.execute(
    'INSERT INTO ticket (order_id, seat_id) VALUES (?, ?)',
    [order.insertId, seat.id]
  );

  await check(
    'SAMA KOHT KAKS KORDA MÜÜDUD',
    'INSERT INTO ticket (order_id, seat_id) VALUES (?, ?)',
    [order.insertId, seat.id]
  );

  await check(
    'Pilet olematu tellimusega',
    'INSERT INTO ticket (order_id, seat_id) VALUES (?, ?)',
    [99999, freeSeat.id]
  );

  await check(
    'Pilet olematu kohaga',
    'INSERT INTO ticket (order_id, seat_id) VALUES (?, ?)',
    [order.insertId, 99999]
  );

  await check(
    'Kasutaja kustutamine, kellel on ost',
    'DELETE FROM user WHERE id = ?',
    [user.id]
  );

  await check(
    'Müüdud koha kustutamine',
    'DELETE FROM seat WHERE id = ?',
    [seat.id]
  );

  await check(
    'Tellimuse kustutamine, millel on pilet',
    'DELETE FROM orders WHERE id = ?',
    [order.insertId]
  );

  await conn.query('DELETE FROM ticket');
  await conn.query('DELETE FROM orders');

  const holdSql = `
    INSERT INTO hold (seat_id, user_id, expires_at)
    VALUES (?, ?, ?)
  `;

  await conn.execute(
    holdSql,
    [seat.id, user.id, '2026-12-31 23:59:59']
  );

  await check(
    'Sama koha broneerimine kaks korda',
    holdSql,
    [seat.id, user.id, '2026-12-31 23:59:59']
  );

  await check(
    'Olematu koha broneerimine',
    holdSql,
    [99999, user.id, '2026-12-31 23:59:59']
  );

  await check(
    'Broneering olematu kasutajaga',
    holdSql,
    [freeSeat.id, 99999, '2026-12-31 23:59:59']
  );

  console.log('\nVÕÕRVÕTMETE KONTROLL');

  await check(
    'event.venue_id RESTRICT',
    'DELETE FROM venue WHERE id = ?',
    [venue.id]
  );

  await conn.query('DELETE FROM hold');

  await check(
    'event.organizer_id RESTRICT',
    'DELETE FROM user WHERE id = ?',
    [user.id]
  );

  const [buyer] = await conn.execute(
    'INSERT INTO user (email, name, password_hash) VALUES (?, ?, ?)',
    ['test@example.ee', 'Testostja', 'test']
  );

  const [buyerOrder] = await conn.execute(
    'INSERT INTO orders (user_id, state) VALUES (?, ?)',
    [buyer.insertId, 'paid']
  );

  await check(
    'orders.user_id RESTRICT',
    'DELETE FROM user WHERE id = ?',
    [buyer.insertId]
  );

  await conn.execute(
    'INSERT INTO ticket (order_id, seat_id) VALUES (?, ?)',
    [buyerOrder.insertId, seat.id]
  );

  await check(
    'ticket.order_id RESTRICT',
    'DELETE FROM orders WHERE id = ?',
    [buyerOrder.insertId]
  );

  await check(
    'ticket.seat_id RESTRICT',
    'DELETE FROM seat WHERE id = ?',
    [seat.id]
  );

  await conn.query('DELETE FROM ticket');
  await conn.query('DELETE FROM orders');

  await conn.execute(
    holdSql,
    [seat.id, buyer.insertId, '2026-12-31 23:59:59']
  );

  await check(
    'hold.user_id RESTRICT',
    'DELETE FROM user WHERE id = ?',
    [buyer.insertId]
  );

  await conn.beginTransaction();

  try {
    const [[before]] = await conn.query(
      'SELECT COUNT(*) AS n FROM hold'
    );

    await conn.execute(
      'DELETE FROM seat WHERE id = ?',
      [seat.id]
    );

    const [[after]] = await conn.query(
      'SELECT COUNT(*) AS n FROM hold'
    );

    console.log(
      `hold.seat_id CASCADE -> ${before.n} -> ${after.n}`
    );
  } finally {
    await conn.rollback();
  }

  await conn.query('DELETE FROM hold');

  await conn.beginTransaction();

  try {
    const [[before]] = await conn.query(
      'SELECT COUNT(*) AS n FROM seat'
    );

    await conn.execute(
      'DELETE FROM event WHERE id = ?',
      [event.id]
    );

    const [[after]] = await conn.query(
      'SELECT COUNT(*) AS n FROM seat'
    );

    console.log(
      `seat.event_id CASCADE -> ${before.n} -> ${after.n}`
    );
  } finally {
    await conn.rollback();
  }

  console.log('\nPRIMARY KEY JA NOT NULL');

  await conn.execute(
    'INSERT INTO ticket (order_id, seat_id) VALUES (?, ?)',
    [(await conn.execute(
      'INSERT INTO orders (user_id, state) VALUES (?, ?)',
      [buyer.insertId, 'paid']
    ))[0].insertId, seat.id]
  );

  await conn.execute(
    holdSql,
    [freeSeat.id, buyer.insertId, '2026-12-31 23:59:59']
  );

  const tables = [
    'user',
    'venue',
    'event',
    'seat',
    'orders',
    'ticket',
    'hold',
    'schema_version'
  ];

  for (const table of tables) {
    const [columns] = await conn.query(
      `SHOW COLUMNS FROM ${table}`
    );

    const [[row]] = await conn.query(
      `SELECT * FROM ${table} LIMIT 1`
    );

    const primary = columns.find(
      column => column.Key === 'PRI'
    );

    await check(
      `${table}.${primary.Field} PRIMARY KEY`,
      `INSERT INTO ${table} (${primary.Field})
       SELECT ${primary.Field} FROM ${table} LIMIT 1`
        .replace(
          `(${primary.Field})`,
          `(${columns.map(c => c.Field).join(', ')})`
        )
        .replace(
          `SELECT ${primary.Field}`,
          `SELECT ${columns.map(c => c.Field).join(', ')}`
        )
    );

    for (const column of columns) {
      if (
        column.Null === 'NO' &&
        !column.Extra.includes('auto_increment')
      ) {
        await check(
          `${table}.${column.Field} NOT NULL`,
          `UPDATE ${table}
           SET ${column.Field} = NULL
           WHERE ${primary.Field} = ?`,
          [row[primary.Field]]
        );
      }
    }
  }

  await conn.query('DELETE FROM ticket');
  await conn.query('DELETE FROM orders');
  await conn.query('DELETE FROM hold');

  await conn.execute(
    'DELETE FROM user WHERE id = ?',
    [buyer.insertId]
  );

  console.log('\nLÕPPTULEMUS');

  await counts('Andmebaasi lõppseis');

  console.log('\nMõõtmised lõpetatud');
} finally {
  await conn.end();
}