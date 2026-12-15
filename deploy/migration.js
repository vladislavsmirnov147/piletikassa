import {
  makeApplier as baseApplier
} from '../materials/applier.js';

export {
  RULES,
  VERSION_TABLE
} from '../materials/applier.js';

export function makeApplier({
  request,
  log = () => {}
}) {
  const applier = baseApplier({ request, log });

  return {
    ...applier,

    async rollback(migration) {
      if (
        !Array.isArray(migration.down) ||
        migration.down.length === 0
      ) {
        throw new Error('Migratsioonil ei ole tagasiteed');
      }

      await this.prepare();

      const applied = await this.done();

      if (!applied.includes(migration.number)) {
        return { rolledBack: false };
      }

      if (applied.some(n => n > migration.number)) {
        throw new Error('Uuemad migratsioonid tuleb enne tagasi pöörata');
      }

      for (const sentence of migration.down) {
        await request(sentence);
      }

      await request(
        'DELETE FROM schema_version WHERE number = ?',
        [migration.number]
      );

      log(`tagasi pööratud ${migration.number}`);

      return {
        rolledBack: true,
        number: migration.number
      };
    }
  };
}

export const EXPAND_CONTRACT = [
  'Laienda skeemi: lisa uus veerg vana eemaldamata.',
  'Juuruta ühilduv kood, täida uus veerg ja kirjuta mõlemasse.',
  'Juuruta kood, mis kasutab ainult uut veergu.',
  'Pärast vana koodi kadumist eemalda vana veerg kolmanda juurutuse käigus.'
];

export function isSafeDuringDeploy(sql) {
  const source = String(sql)
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase();

  const reasons = [];

  if (/\bDROP TABLE\b/.test(source)) {
    reasons.push(
      'Vana kood võib kasutada tabelit, mida ei ole enam olemas.'
    );
  }

  if (/\bDROP COLUMN\b/.test(source)) {
    reasons.push(
      'Vana kood võib kasutada eemaldatud veergu.'
    );
  }

  if (/\bRENAME\b/.test(source)) {
    reasons.push(
      'Ümbernimetamine katkestab vana koodi kohe.'
    );
  }

  if (/\bADD\s+(?:COLUMN\s+)?/.test(source) &&
      /\bNOT NULL\b/.test(source) &&
      !/\bDEFAULT\b/.test(source)) {
    reasons.push(
      'Vana kood ei anna uuele kohustuslikule veerule väärtust.'
    );
  }

  if (/\b(?:MODIFY|CHANGE)\b/.test(source)) {
    reasons.push(
      'Veeru tüübi või piirangute muutmine võib katkestada vana koodi.'
    );
  }

  if (/\bTRUNCATE\b/.test(source)) {
    reasons.push(
      'Tabeli andmed eemaldatakse.'
    );
  }

  if (
    reasons.length === 0 &&
    !/\b(?:ADD|CREATE TABLE|CREATE INDEX)\b/.test(source)
  ) {
    reasons.push(
      'Muudatuse ühilduvus vajab eraldi kontrolli.'
    );
  }

  return {
    safe: reasons.length === 0,
    reasons
  };
}

export function rollbackKind(migration) {
  if (
    !Array.isArray(migration.down) ||
    migration.down.length === 0
  ) {
    return 'NONE — the only way is forward';
  }

  const up = (migration.up ?? [])
    .join(' ')
    .toUpperCase();

  if (
    /\bDROP\s+(?:COLUMN|TABLE)\b/.test(up) ||
    /\bTRUNCATE\b/.test(up) ||
    /\bDELETE\s+FROM\b/.test(up) ||
    /\bUPDATE\b/.test(up)
  ) {
    return 'PARTIAL — structure comes back, data does not';
  }

  return 'FULL';
}

export const CODE_ROLLBACK_LIMIT =
  'Koodi tagasipööramine ei tühista migratsiooni. ' +
  'Andmebaasi skeem ja andmed võivad olla juba muutunud.';

export function deployOrder({
  migrationHasExpand = false,
  migrationHasContract = false
} = {}) {
  if (migrationHasExpand && migrationHasContract) {
    return [
      'expand migration',
      'new code',
      'contract migration'
    ];
  }

  if (migrationHasExpand) {
    return ['migration', 'new code'];
  }

  if (migrationHasContract) {
    return ['new code', 'migration'];
  }

  return ['new code'];
}