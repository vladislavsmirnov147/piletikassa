export { eventsJoin } from './events-join.js';

export async function eventsN1(pool, counter) {
    const [events] = await pool.execute(`
        SELECT id, name, seat_count
        FROM event
        ORDER BY id
    `);

    counter.queries += 1;

    const result = [];

    for (const event of events) {
        const [[row]] = await pool.execute(`
            SELECT COUNT(t.id) AS sold
            FROM seat s
            JOIN ticket t ON t.seat_id = s.id
            WHERE s.event_id = ?
        `, [event.id]);

        counter.queries += 1;

        const sold = Number(row.sold);

        result.push({
            ...event,
            sold,
            free: event.seat_count - sold
        });
    }

    return result;
}

export async function eventsTwoQueries(pool, counter) {
    const [events] = await pool.execute(`
        SELECT id, name, seat_count
        FROM event
        ORDER BY id
    `);

    counter.queries += 1;

    if (events.length === 0) {
        return [];
    }

    const ids = events.map(event => event.id);
    const placeholders = ids.map(() => '?').join(', ');

    const [rows] = await pool.execute(`
        SELECT s.event_id, COUNT(t.id) AS sold
        FROM seat s
        JOIN ticket t ON t.seat_id = s.id
        WHERE s.event_id IN (${placeholders})
        GROUP BY s.event_id
    `, ids);

    counter.queries += 1;

    const soldByEvent = new Map(
        rows.map(row => [
            row.event_id,
            Number(row.sold)
        ])
    );

    return events.map(event => {
        const sold = soldByEvent.get(event.id) ?? 0;

        return {
            ...event,
            sold,
            free: event.seat_count - sold
        };
    });
}

export async function bloat(pool, userId) {
    const [[row]] = await pool.execute(`
        SELECT
            COUNT(*) AS counted,
            COUNT(DISTINCT o.id) AS orders,
            COUNT(DISTINCT e.id) AS events
        FROM user u
        LEFT JOIN orders o ON o.user_id = u.id
        LEFT JOIN event e ON e.organizer_id = u.id
        WHERE u.id = ?
    `, [userId]);

    return {
        counted: Number(row.counted),
        orders: Number(row.orders),
        events: Number(row.events)
    };
}

export const CHOICE = {
    join: {
        fits: 'Koondandmed ja üks-ühele seosed',
        bad_for: 'Palju korduvaid vanema välju',
        queries: '1'
    },
    two_queries: {
        fits: 'Üks-mitmele seosed paljude lastega',
        bad_for: 'Lihtsad koondpäringud',
        queries: '2'
    },
    n_plus_1: {
        fits: 'Mitte kunagi',
        bad_for: 'Suur andmemaht ja palju päringuid',
        queries: 'N+1'
    }
};

export function suggestStrategy({
    relationKind,
    parentFields = 0,
    childrenAvg = 0
} = {}) {
    if (relationKind === 'aggregate') {
        return 'join';
    }

    if (relationKind === 'one_to_one') {
        return 'join';
    }

    if (
        relationKind === 'one_to_many' &&
        parentFields * childrenAvg > 100
    ) {
        return 'two_queries';
    }

    return 'join';
}