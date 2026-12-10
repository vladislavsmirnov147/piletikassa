import { makePool, buildOrderBy, inClause } from '../db/conn.js';
import { readSettings } from './settings.js';

const settings = readSettings(process.env);
const pool = makePool(settings, { size: 4 });

try {
  console.log('KOGUMI MÕÕTMINE');

  const t0 = performance.now();

  await Promise.all(
    Array.from(
      { length: 8 },
      () => pool.query('SELECT SLEEP(0.15)')
    )
  );

  const elapsed = performance.now() - t0;
  const rounds = Math.ceil(8 / 4);

  console.log(`Kogumi suurus: 4`);
  console.log(`Päringuid: 8`);
  console.log(`SLEEP: 0.15 s`);
  console.log(`Mõõdetud aeg: ${elapsed.toFixed(1)} ms`);
  console.log(`Voorude arv: ${rounds}`);

  console.log('\nMAX_CONNECTIONS');

  const [[maxConnections]] = await pool.query(
    "SHOW VARIABLES LIKE 'max_connections'"
  );

  console.log(
    `Baasi max_connections: ${maxConnections.Value}`
  );

  console.log('\nSQL-I SÜSTIMISE KATSE');

  const [injectionRows] = await pool.execute(
    'SELECT id FROM event WHERE name = ?',
    ["' OR '1'='1"]
  );

  console.log(
    `Parameetrina saadetud süstimiskatse ridu: ${injectionRows.length}`
  );

  console.log('\nEXECUTE TULEMUS');

  const executeResult = await pool.execute(
    'SELECT id FROM event LIMIT 3'
  );

  console.log(
    `execute() massiivi elemente: ${executeResult.length}`
  );

  console.log(
    `Esimene element on read: ${Array.isArray(executeResult[0])}`
  );

  console.log(
    `Teine element on metaandmed: ${Array.isArray(executeResult[1])}`
  );

  console.log(
    `Metaandmete veeru nimi: ${executeResult[1][0].name}`
  );

  console.log('\nKUUS SQL-I OSA');

  const [[event]] = await pool.query(
    'SELECT id FROM event ORDER BY id LIMIT 1'
  );

  const orderBy = buildOrderBy('price', 'DESC');
  const ids = inClause('id', [event.id]);

  const sqlParts = [
    {
      osa: 'SELECT',
      sql: 'SELECT id, name, price',
      parameeter: 'ei'
    },
    {
      osa: 'FROM',
      sql: 'FROM event',
      parameeter: 'ei'
    },
    {
      osa: 'WHERE väärtus',
      sql: ids.sql,
      parameeter: 'jah'
    },
    {
      osa: 'ORDER BY väli',
      sql: orderBy,
      parameeter: 'ei'
    },
    {
      osa: 'LIMIT väärtus',
      sql: 'LIMIT ?',
      parameeter: 'jah'
    },
    {
      osa: 'OFFSET väärtus',
      sql: 'OFFSET ?',
      parameeter: 'jah'
    }
  ];

  for (const part of sqlParts) {
    console.log(
      `${part.osa}: ${part.sql} | parameeter: ${part.parameeter}`
    );
  }

  console.log('\nTUNDMATU VÄLI JA SUUND');

  try {
    buildOrderBy('password_hash');
  } catch (error) {
    console.log(
      `Tundmatu väli: ${error.constructor.name}`
    );
  }

  console.log(
    `Tundmatu suund: ${buildOrderBy(
      'name',
      'DESC; DROP TABLE ticket'
    )}`
  );

  console.log('\nMõõtmised lõpetatud');
} finally {
  await pool.end();
}