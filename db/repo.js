import { buildOrderBy } from './conn.js';

const EVENT_SELECT = `
  SELECT
    e.id,
    e.venue_id,
    e.organizer_id,
    e.name,
    e.starts_at,
    e.seat_count,
    e.price,
    v.name AS venue_name,
    v.name AS venue_city
  FROM event e
  JOIN venue v ON v.id = e.venue_id
`;

const SORT_FIELDS = new Set([
  'id',
  'name',
  'price',
  'starts_at'
]);

const UPDATE_FIELDS = {
  venueId: 'venue_id',
  organizerId: 'organizer_id',
  name: 'name',
  startsAt: 'starts_at',
  seatCount: 'seat_count',
  price: 'price'
};

export function rowToEvent(r) {
  return {
    id: r.id,
    venueId: r.venue_id,
    organizerId: r.organizer_id,
    name: r.name,
    startsAt: r.starts_at,
    seatCount: r.seat_count,
    price: Number(r.price),
    venue: {
      name: r.venue_name,
      city: r.venue_city
    }
  };
}

export function createEventRepo(pool) {
  async function findAll({
    search = '',
    sort = 'id',
    dir = 'ASC',
    page = 1,
    per = 20
  } = {}) {
    const field = SORT_FIELDS.has(sort) ? sort : 'id';
    const orderBy = buildOrderBy(field, dir);
    const limit = Math.max(1, Number(per) || 20);
    const currentPage = Math.max(1, Number(page) || 1);
    const offset = (currentPage - 1) * limit;

    const params = [];
    let where = '';

    if (search) {
      where = 'WHERE e.name LIKE ?';
      params.push(`%${search}%`);
    }

    const [rows] = await pool.execute(
      `
        ${EVENT_SELECT}
        ${where}
        ${orderBy}
        LIMIT ? OFFSET ?
      `,
      [...params, limit, offset]
    );

    return rows.map(rowToEvent);
  }

  async function readTotal({ search = '' } = {}) {
    const params = [];
    let where = '';

    if (search) {
      where = 'WHERE e.name LIKE ?';
      params.push(`%${search}%`);
    }

    const [rows] = await pool.execute(
      `
        SELECT COUNT(*) AS total
        FROM event e
        ${where}
      `,
      params
    );

    return Number(rows[0].total);
  }

  async function findById(id) {
    const [rows] = await pool.execute(
      `
        ${EVENT_SELECT}
        WHERE e.id = ?
      `,
      [id]
    );

    return rows[0] ? rowToEvent(rows[0]) : null;
  }

  async function add({
    venueId,
    organizerId,
    name,
    startsAt,
    seatCount,
    price
  }) {
    const [result] = await pool.execute(
      `
        INSERT INTO event
          (venue_id, organizer_id, name, starts_at, seat_count, price)
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        venueId,
        organizerId,
        name,
        startsAt,
        seatCount,
        price
      ]
    );

    return findById(result.insertId);
  }

  async function update(id, change = {}) {
    const entries = Object.entries(change)
      .filter(([key]) => Object.hasOwn(UPDATE_FIELDS, key));

    if (entries.length === 0) {
      return findById(id);
    }

    const set = entries
      .map(([key]) => `${UPDATE_FIELDS[key]} = ?`)
      .join(', ');

    const values = entries.map(([, value]) => value);

    const [result] = await pool.execute(
      `UPDATE event SET ${set} WHERE id = ?`,
      [...values, id]
    );

    if (result.affectedRows === 0) {
      return null;
    }

    return findById(id);
  }

  async function remove(id) {
    const [result] = await pool.execute(
      'DELETE FROM event WHERE id = ?',
      [id]
    );

    return result.affectedRows > 0;
  }

  return {
    findAll,
    readTotal,
    findById,
    add,
    update,
    remove
  };
}