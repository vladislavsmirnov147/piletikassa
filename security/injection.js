export const INPUTS = [
  {
    route: 'GET /search',
    from: 'query',
    name: 'q',
    forgotten: true
  },
  {
    route: 'POST /comments',
    from: 'body',
    name: 'text',
    forgotten: true
  },
  {
    route: 'GET /comments',
    from: 'stored row',
    name: 'comments',
    forgotten: true
  },
  {
    route: 'POST /api/orders',
    from: 'cookie',
    name: 'session',
    forgotten: false
  },
  {
    route: 'POST /api/orders',
    from: 'body',
    name: 'seatId',
    forgotten: true
  },
  {
    route: 'POST /api/session',
    from: 'body',
    name: 'password',
    forgotten: false
  }
];

export function isTrusted(source) {
  return source === 'constant in code';
}

export const ATTEMPTS = [
  {
    input: "' --",
    what_it_does:
      'SQL-i kommentaar eemaldab ülejäänud tingimuse.'
  },
  {
    input: 'UNION SELECT',
    what_it_does:
      'Ühendab päringute tulemusi.'
  },
  {
    input: 'OR',
    what_it_does:
      'Muudab loogilise tingimuse tähendust.'
  },
  {
    input: ';',
    what_it_does:
      'Tähistab SQL-lause lõppu.'
  }
];

export function fromWhitelist(
  value,
  allowed,
  fallback
) {
  return allowed.includes(value)
    ? value
    : fallback;
}

export const SHELL_METACHARS = [
  ';',
  '|',
  '&',
  '$',
  '`',
  '>',
  '<',
  '(',
  ')',
  '\n',
  '\r',
  '\\',
  '"',
  "'",
  '*',
  '?',
  '%',
  '!'
];

export function needsShell(cmd) {
  return SHELL_METACHARS.some(
    char => String(cmd).includes(char)
  );
}

export const FAMILY = [
  {
    where: 'SQL',
    parser: 'andmebaas',
    fix: 'parameetriseeritud päring'
  },
  {
    where: 'shell',
    parser: 'käsutõlk',
    fix: 'execFile ja argumentide massiiv'
  },
  {
    where: 'HTML',
    parser: 'brauser',
    fix: 'textContent, mitte innerHTML'
  },
  {
    where: 'JSON',
    parser: 'JSON.parse',
    fix: 'JSON.stringify, mitte sõnede liitmine'
  },
  {
    where: 'logLine',
    parser: 'logianalüsaator',
    fix: 'struktureeritud logi ja reavahetuste põgendamine'
  },
  {
    where: 'NoSQL',
    parser: 'MongoDB',
    fix: 'skalaariks teisendamine ja sisendi valideerimine'
  }
];

export function fix(where) {
  return FAMILY.find(
    item => item.where === where
  )?.fix ?? null;
}

export const OWASP = [
  {
    nr: 1,
    name: 'katkine ligipääsu kontroll',
    where: 'C11 Ex5'
  },
  {
    nr: 2,
    name: 'vale seadistus',
    where: 'C12 Ex4'
  },
  {
    nr: 3,
    name: 'tarkvara tarneahela vead',
    where: 'C12 Ex5'
  },
  {
    nr: 4,
    name: 'krüptograafia vead',
    where: 'C11 Ex1'
  },
  {
    nr: 5,
    name: 'süstimine',
    where: 'C12 Ex1'
  },
  {
    nr: 6,
    name: 'ebaturvaline disain',
    where: 'C12 Ex3'
  },
  {
    nr: 7,
    name: 'autentimise vead',
    where: 'C11 Ex2'
  },
  {
    nr: 8,
    name: 'tarkvara ja andmete tervikluse vead',
    where: 'C12 Ex5'
  },
  {
    nr: 9,
    name: 'logimise ja hoiatuste vead',
    where: 'C12 Ex5'
  },
  {
    nr: 10,
    name: 'erandolukordade vale käsitlemine',
    where: 'C12 Ex6'
  }
];

export function uncovered(rows = OWASP) {
  return rows
    .filter(row => !row.where)
    .map(row => row.nr);
}