import {
  makeTestPool,
  fillForTest,
  cleanTests,
  warmUp,
  clock
} from './db.js';

import {
  listWRONG,
  list,
  indexUsed,
  cursorQuery,
  COMBINED_QUERY
} from '../db/performance.js';

const pool = makeTestPool();

try {
  await cleanTests(pool);
  await fillForTest(pool, 2000);
  await warmUp(pool);

  const [[total]] = await pool.query(
    'SELECT COUNT(*) AS n FROM event'
  );

  console.log('Sündmusi:', total.n);

  const queries = [
    "SELECT id FROM event WHERE name LIKE '%kontsert%'",
    "SELECT id FROM event WHERE starts_at > '2026-06-01' ORDER BY starts_at LIMIT 10",
    'SELECT id FROM event ORDER BY price LIMIT 10',
    'SELECT id FROM event WHERE YEAR(starts_at) = 2026'
  ];

  console.log('\nNELI EXPLAIN-PÄRINGUT');

  for (const sql of queries) {
    const [[row]] = await pool.query('EXPLAIN ' + sql);

    console.log(sql);
    console.log(JSON.stringify({
      type: row.type,
      key: row.key,
      rows: row.rows,
      Extra: row.Extra
    }));
  }

  console.log('\nVIIS STARTS_AT TINGIMUST');

  const conditions = [
    ['MONTH(starts_at) = ?', [3]],
    ['starts_at >= ? AND starts_at < ?',
      ['2026-03-01', '2026-04-01']],
    ['YEAR(starts_at) = ?', [2026]],
    ['starts_at > ?', ['2026-06-01']],
    ['starts_at = ?', ['2026-03-01 00:00:00']]
  ];

  for (const [condition, params] of conditions) {
    const result = await indexUsed(
      pool, condition, params
    );

    console.log(condition);
    console.log(JSON.stringify(result));
  }

  console.log('\nLEHEKÜLJED');

  const page1 = await list(pool, {
    page: 1, per: 10
  });

  const page2 = await list(pool, {
    page: 2, per: 10
  });

  const ids = [
    ...page1.rows,
    ...page2.rows
  ].map(r => r.id);

  console.log('Ridu:', ids.length);
  console.log('Unikaalseid ID-sid:', new Set(ids).size);
  console.log('Kordusi:', ids.length - new Set(ids).size);

  const first = cursorQuery({ per: 5 });

  const [firstRows] = await pool.execute(
    first.sql, first.param
  );

  const last = firstRows[firstRows.length - 1];

  const next = cursorQuery({
    afterStart: last.starts_at,
    afterId: last.id,
    per: 5
  });

  const [nextRows] = await pool.execute(
    next.sql, next.param
  );

  const cursorIds = [
    ...firstRows,
    ...nextRows
  ].map(r => r.id);

  console.log('Kursoriga kordusi:',
    cursorIds.length - new Set(cursorIds).size
  );

  console.log('\nJÕUDLUS');

  const wrong = await clock(() =>
    listWRONG(pool, {
      search: 'Proovis', per: 20
    })
  );

  const right = await clock(() =>
    list(pool, {
      search: 'Proovis', per: 20
    })
  );

  console.log('Mälus lõikamine:', wrong.ms, 'ms');
  console.log('Andmebaasis:', right.ms, 'ms');
  console.log('Sama kogusumma:',
    wrong.rows.total === right.rows.total
  );

  const one = await clock(() =>
    pool.query(COMBINED_QUERY)
  );

  const three = await clock(async () => {
    await pool.query('SELECT COUNT(*) FROM event');

    await pool.query(
      'SELECT COUNT(*) FROM event WHERE starts_at > NOW()'
    );

    await pool.query(
      'SELECT COALESCE(SUM(seat_count), 0) FROM event'
    );
  });

  console.log('Üks koondpäring:', one.ms, 'ms');
  console.log('Kolm eraldi päringut:', three.ms, 'ms');

  console.log('Koondpäringu tulemus:',
    JSON.stringify(one.rows[0][0])
  );

} finally {
  console.log('\nEemaldatud ajutisi ridu:',
    await cleanTests(pool)
  );

  await pool.end();
}