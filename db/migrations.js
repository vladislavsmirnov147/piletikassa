export const MIGRATIONS = [
  {
    v: 1,
    name: 'Andmeskeem ja piirangud',

    async up(conn) {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS user (
          id INT AUTO_INCREMENT PRIMARY KEY,
          email VARCHAR(255) NOT NULL UNIQUE,
          name VARCHAR(255) NOT NULL,
          password_hash VARCHAR(255) NOT NULL
        ) ENGINE=InnoDB
      `);

      await conn.query(`
        CREATE TABLE IF NOT EXISTS venue (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL UNIQUE
        ) ENGINE=InnoDB
      `);

      await conn.query(`
        CREATE TABLE IF NOT EXISTS event (
          id INT AUTO_INCREMENT PRIMARY KEY,
          venue_id INT NOT NULL,
          organizer_id INT NOT NULL,
          name VARCHAR(255) NOT NULL,
          starts_at DATETIME NOT NULL,
          seat_count INT NOT NULL,
          price DECIMAL(10,2) NOT NULL,

          CONSTRAINT chk_event_seat_count
            CHECK (seat_count > 0),

          CONSTRAINT chk_event_price
            CHECK (price >= 0),

          FOREIGN KEY (venue_id)
            REFERENCES venue(id) ON DELETE RESTRICT,

          FOREIGN KEY (organizer_id)
            REFERENCES user(id) ON DELETE RESTRICT,

          INDEX ix_event_starts_at (starts_at)
        ) ENGINE=InnoDB
      `);

      await conn.query(`
        CREATE TABLE IF NOT EXISTS seat (
          id INT AUTO_INCREMENT PRIMARY KEY,
          event_id INT NOT NULL,
          row_no INT NOT NULL,
          seat_no INT NOT NULL,

          UNIQUE (event_id, row_no, seat_no),

          FOREIGN KEY (event_id)
            REFERENCES event(id) ON DELETE CASCADE
        ) ENGINE=InnoDB
      `);

      await conn.query(`
        CREATE TABLE IF NOT EXISTS orders (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          state VARCHAR(30) NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

          FOREIGN KEY (user_id)
            REFERENCES user(id) ON DELETE RESTRICT
        ) ENGINE=InnoDB
      `);

      await conn.query(`
        CREATE TABLE IF NOT EXISTS ticket (
          id INT AUTO_INCREMENT PRIMARY KEY,
          order_id INT NOT NULL,
          seat_id INT NOT NULL,

          CONSTRAINT uq_ticket_seat UNIQUE (seat_id),

          FOREIGN KEY (order_id)
            REFERENCES orders(id) ON DELETE RESTRICT,

          FOREIGN KEY (seat_id)
            REFERENCES seat(id) ON DELETE RESTRICT
        ) ENGINE=InnoDB
      `);
    }
  },

  {
    v: 2,
    name: 'Koha ajutine broneerimine',

    async up(conn) {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS hold (
          id INT AUTO_INCREMENT PRIMARY KEY,
          seat_id INT NOT NULL UNIQUE,
          user_id INT NOT NULL,
          expires_at DATETIME NOT NULL,

          FOREIGN KEY (seat_id)
            REFERENCES seat(id) ON DELETE CASCADE,

          FOREIGN KEY (user_id)
            REFERENCES user(id) ON DELETE RESTRICT
        ) ENGINE=InnoDB
      `);
    }
  },

  {
    v: 3,
    name: 'Tellimuse vaikeolek ja piletite CASCADE',

    async up(conn) {
      await conn.query(`
        ALTER TABLE orders
        ALTER COLUMN state SET DEFAULT 'pending'
      `);

      const [keys] = await conn.execute(`
        SELECT CONSTRAINT_NAME AS fk_name
        FROM information_schema.KEY_COLUMN_USAGE
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'ticket'
          AND COLUMN_NAME = 'order_id'
          AND REFERENCED_TABLE_NAME = 'orders'
      `);

      for (const key of keys) {
        const name = key.fk_name.replace(/`/g, '``');

        await conn.query(`
          ALTER TABLE ticket
          DROP FOREIGN KEY \`${name}\`
        `);
      }

      await conn.query(`
        ALTER TABLE ticket
        ADD CONSTRAINT fk_ticket_order
          FOREIGN KEY (order_id)
          REFERENCES orders(id)
          ON DELETE CASCADE
      `);
    }
  }
];

export async function migrate(conn) {
  await conn.query(`
    CREATE TABLE IF NOT EXISTS schema_version (
      v INT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  const [versions] = await conn.query(
    'SELECT v FROM schema_version'
  );

  const applied = new Set(
    versions.map(row => Number(row.v))
  );

  const before = Math.max(0, ...applied);
  const ran = [];

  const sorted = [...MIGRATIONS].sort(
    (a, b) => a.v - b.v
  );

  for (const migration of sorted) {
    if (applied.has(migration.v)) {
      continue;
    }

    await migration.up(conn);

    await conn.execute(
      'INSERT INTO schema_version (v, name) VALUES (?, ?)',
      [migration.v, migration.name]
    );

    applied.add(migration.v);
    ran.push(migration.v);
  }

  return {
    before,
    after: Math.max(0, ...applied),
    ran
  };
}

export async function seed(conn) {
  await conn.execute(`
    INSERT INTO user (email, name, password_hash)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE id = id
  `, [
    'organizer@piletikassa.ee',
    'Korraldaja',
    'demo_hash'
  ]);

  await conn.execute(`
    INSERT INTO venue (name)
    VALUES (?)
    ON DUPLICATE KEY UPDATE id = id
  `, ['Tallinna kontserdisaal']);

  const [[user]] = await conn.execute(
    'SELECT id FROM user WHERE email = ?',
    ['organizer@piletikassa.ee']
  );

  const [[venue]] = await conn.execute(
    'SELECT id FROM venue WHERE name = ?',
    ['Tallinna kontserdisaal']
  );

  const [events] = await conn.execute(`
    SELECT id FROM event
    WHERE name = ?
      AND venue_id = ?
      AND organizer_id = ?
      AND starts_at = ?
    ORDER BY id LIMIT 1
  `, [
    'Näidiskontsert',
    venue.id,
    user.id,
    '2026-12-01 19:00:00'
  ]);

  let eventId;

  if (events.length === 0) {
    const [result] = await conn.execute(`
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
      user.id,
      'Näidiskontsert',
      '2026-12-01 19:00:00',
      12,
      15.00
    ]);

    eventId = result.insertId;
  } else {
    eventId = events[0].id;
  }

  for (let row = 1; row <= 3; row++) {
    for (let seat = 1; seat <= 4; seat++) {
      await conn.execute(`
        INSERT INTO seat (
          event_id,
          row_no,
          seat_no
        )
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE id = id
      `, [eventId, row, seat]);
    }
  }
}