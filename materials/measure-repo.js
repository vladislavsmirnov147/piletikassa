import { makeTestPool } from './db.js';
import { createEventRepo, rowToEvent } from '../db/repo.js';

const pool = makeTestPool();
const repo = createEventRepo(pool);

const shape = rowToEvent({
  id: 7,
  name: 'X',
  starts_at: '2026-10-04 19:00:00',
  seat_count: 12,
  price: '24.00',
  venue_name: 'Vanemuine',
  venue_city: 'Tartu'
});

console.log('TEISENDUS');
console.log(`price enne: "24.00" (${typeof '24.00'})`);
console.log(`price pärast: ${shape.price} (${typeof shape.price})`);
console.log(`"24.00" + 2 -> ${'24.00' + 2}`);
console.log(`24 + 2 -> ${shape.price + 2}`);

console.log('\nOLEMATU RIDA');
console.log('findById(999999) ->', await repo.findById(999999));
console.log(
  'update(999999, { price: 1 }) ->',
  await repo.update(999999, { price: 1 })
);

const [[venue]] = await pool.query(
  'SELECT id FROM venue ORDER BY id LIMIT 1'
);
const [[user]] = await pool.query(
  'SELECT id FROM user ORDER BY id LIMIT 1'
);

const event = await repo.add({
  venueId: venue.id,
  organizerId: user.id,
  name: 'Mõõtmine (repo)',
  startsAt: '2026-11-12 18:00:00',
  seatCount: 40,
  price: 19.5
});

console.log('\nUPDATE');
const same = await repo.update(event.id, { price: 19.5 });
console.log('Sama price uuesti -> objekt:', same !== null);
console.log('price ->', same.price);

const unknown = await repo.update(event.id, {
  password_hash: 'x'
});
console.log(
  'Tundmatu väli password_hash -> objekt:',
  unknown !== null
);
console.log(
  'password_hash domeeniobjektis:',
  'password_hash' in unknown
);

const columnName = await repo.update(event.id, {
  seat_count: 60
});
console.log(
  'Veerunimi seat_count sisendis, seatCount pärast ->',
  columnName.seatCount
);

console.log('\nREMOVE');
console.log('remove(id) esimene kord ->', await repo.remove(event.id));
console.log('remove(id) teine kord ->', await repo.remove(event.id));

console.log('\nVIIS VÄLJA');
console.log('price -> baas: DECIMAL, rakendus: Number');
console.log('starts_at -> baas: snake_case, rakendus: startsAt');
console.log('seat_count -> baas: snake_case, rakendus: seatCount');
console.log('venue_name -> baas: JOIN, rakendus: venue.name');
console.log('venue_city -> baas: JOIN, rakendus: venue.city');

await pool.end();

console.log('\nMõõtmised lõpetatud');