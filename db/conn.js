import mysql from 'mysql2/promise';
import { readSettings } from '../materials/settings.js';

export { readSettings };

export const SORTABLE = new Set([
  'id',
  'name',
  'price',
  'starts_at'
]);

export function makePool(settings, options = {}) {
  const size = Number(options.size ?? settings.connectionLimit ?? 10);

  return mysql.createPool({
    host: settings.host,
    port: settings.port,
    user: settings.user,
    password: settings.password,
    database: settings.database,
    waitForConnections: true,
    connectionLimit: size,
    queueLimit: 0,
    dateStrings: true
  });
}

export async function readEvent(pool, id) {
  const [rows] = await pool.execute(
    'SELECT * FROM event WHERE id = ?',
    [id]
  );

  return rows[0] ?? null;
}

export function buildOrderBy(field, dir = 'ASC') {
  if (!SORTABLE.has(field)) {
    throw new RangeError(`Tundmatu sortimisväli: ${field}`);
  }

  const direction = String(dir).toUpperCase() === 'DESC'
    ? 'DESC'
    : 'ASC';

  return `ORDER BY ${field} ${direction}, id ASC`;
}

export function inClause(col, vals) {
  if (!Array.isArray(vals)) {
    throw new TypeError('vals peab olema massiiv');
  }

  if (vals.length === 0) {
    return {
      sql: '1 = 0',
      param: []
    };
  }

  const placeholders = vals.map(() => '?').join(', ');

  return {
    sql: `${col} IN (${placeholders})`,
    param: vals
  };
}

export function updateResult(t) {
  const found = Number(t.affectedRows ?? 0);
  const changed = Number(t.changedRows ?? 0);

  return {
    found,
    changed,
    existing: found > 0
  };
}