function pagination({ page = 1, per = 20 } = {}) {
  const size = Math.max(1, Math.trunc(Number(per) || 20));
  const current = Math.max(1, Math.trunc(Number(page) || 1));

  return {
    per: size,
    offset: (current - 1) * size
  };
}

export async function listWRONG(pool, options = {}) {
  const { search = '' } = options;
  const { per, offset } = pagination(options);

  const [all] = await pool.query(
    'SELECT * FROM event ORDER BY starts_at ASC, id ASC'
  );

  const filtered = all.filter(row =>
    row.name.toLowerCase().includes(
      String(search).toLowerCase()
    )
  );

  return {
    rows: filtered.slice(offset, offset + per),
    total: filtered.length
  };
}

export async function list(pool, options = {}) {
  const { search = '' } = options;
  const { per, offset } = pagination(options);

  const where = search ? ' WHERE name LIKE ?' : '';
  const params = search ? [`%${search}%`] : [];

  const [[count]] = await pool.execute(
    'SELECT COUNT(*) AS total FROM event' + where,
    params
  );

  const [rows] = await pool.execute(
    'SELECT * FROM event' + where +
    ' ORDER BY starts_at ASC, id ASC LIMIT ? OFFSET ?',
    [...params, per, offset]
  );

  return {
    rows,
    total: Number(count.total)
  };
}

export function cursorQuery({
  afterStart,
  afterId,
  per = 20
} = {}) {
  const size = pagination({ per }).per;

  if (afterStart == null || afterId == null) {
    return {
      sql: 'SELECT * FROM event ORDER BY starts_at ASC, id ASC LIMIT ?',
      param: [size]
    };
  }

  return {
    sql: `
      SELECT *
      FROM event
      WHERE starts_at > ?
         OR (starts_at = ? AND id > ?)
      ORDER BY starts_at ASC, id ASC
      LIMIT ?
    `,
    param: [afterStart, afterStart, afterId, size]
  };
}

export function indexHelps(indexColumns, queryColumns) {
  let columnsUsed = 0;

  for (const column of indexColumns) {
    if (!queryColumns.includes(column)) {
      break;
    }

    columnsUsed += 1;
  }

  return {
    uses: columnsUsed > 0,
    columnsUsed,
    full: indexColumns.length > 0 &&
          columnsUsed === indexColumns.length
  };
}

export async function indexUsed(pool, condition, params = []) {
  const [rows] = await pool.query(
    'EXPLAIN SELECT id FROM event WHERE ' + condition,
    params
  );

  const row = rows[0];

  return {
    uses: Boolean(row.key) &&
      ['const', 'eq_ref', 'ref', 'ref_or_null', 'range', 'index_merge']
        .includes(row.type),
    type: row.type,
    key: row.key,
    rows: Number(row.rows ?? 0),
    extra: row.Extra ?? ''
  };
}

export const COMBINED_QUERY = `
  SELECT
    COUNT(*) AS events,
    COALESCE(SUM(
      CASE WHEN starts_at > NOW() THEN 1 ELSE 0 END
    ), 0) AS upcoming,
    COALESCE(SUM(
      CASE WHEN starts_at <= NOW() THEN 1 ELSE 0 END
    ), 0) AS past,
    COALESCE(SUM(seat_count), 0) AS seats,
    COALESCE(AVG(price), 0) AS average_price
  FROM event
`;

export function explainPlan(row) {
  const warnings = [];
  const type = row.type;
  const key = row.key;
  const extra = String(row.Extra ?? '');

  if (type === 'ALL') {
    warnings.push('type=ALL: täielik tabeli skaneerimine');
  }

  if (type === 'index') {
    warnings.push('type=index: täielik indeksi skaneerimine');
  }

  if (!key) {
    warnings.push('Indeksit ei kasutata');
  }

  if (extra.includes('Using filesort')) {
    warnings.push('Using filesort: täiendav sortimine');
  }

  if (extra.includes('Using temporary')) {
    warnings.push('Using temporary: ajutine tabel');
  }

  return {
    ok: warnings.length === 0,
    warnings
  };
}