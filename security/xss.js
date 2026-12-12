import { escapeHtml } from '../materials/escape.js';

export { escapeHtml };

export const KINDS = {
  reflected: {
    where: 'serveri vastuses',
    toWhom: 'päringu saatjale',
    lifetime: 'üks päring'
  },
  stored: {
    where: 'andmebaasis ja serveri vastuses',
    toWhom: 'KÕIK kasutajad, ka administraator',
    lifetime: 'kuni salvestatud väärtuse eemaldamiseni'
  },
  dom_based: {
    where: 'brauseris, server ei näe',
    toWhom: 'lehe kasutajale',
    lifetime: 'lehe kasutamise ajal'
  }
};

export const RIGHT_API = {
  text: ['textContent', 'createTextNode'],
  attribute: ['setAttribute'],
  element: ['createElement']
};

export const WRONG_API = {
  text: ['innerHTML', 'outerHTML', 'document.write'],
  worse: ['eval', 'new Function']
};

export const ALLOWED_SCHEMES = [
  'http:',
  'https:'
];

export function isSafeUrl(value) {
  try {
    const url = new URL(
      String(value),
      'https://piletikassa.ee'
    );

    return ALLOWED_SCHEMES.includes(url.protocol);
  } catch {
    return false;
  }
}

export function escapeFor(context, value) {
  const text = String(value);

  switch (context) {
    case 'text':
    case 'attribute':
      return escapeHtml(text);

    case 'url':
      return isSafeUrl(text)
        ? escapeHtml(text)
        : '#';

    case 'script':
      return JSON.stringify(text)
        .replaceAll('<', '\\u003c')
        .replaceAll('>', '\\u003e')
        .replaceAll('&', '\\u0026')
        .replaceAll('\u2028', '\\u2028')
        .replaceAll('\u2029', '\\u2029');

    default:
      throw new Error('Tundmatu kontekst');
  }
}

export const RULE = {
  inStore: 'toores väärtus',
  inInput: 'valideeri kuju, ära põgenda',
  inOutput: 'põgenda vastavalt kontekstile'
};

export const PAGE = {
  script: ['/js/app.js'],
  style: ['/css/style.css'],
  img: ['/images/logo.png'],
  connect: ['/api/events', '/api/orders'],
  font: [],
  framedBy: []
};

function sourceOf(value, origin, allowData) {
  try {
    const url = new URL(value, origin);

    if (url.protocol === 'data:') {
      return allowData ? 'data:' : null;
    }

    if (!ALLOWED_SCHEMES.includes(url.protocol)) {
      return null;
    }

    return url.origin === origin
      ? "'self'"
      : url.origin;
  } catch {
    return null;
  }
}

export function cspFor(
  page = {},
  {
    origin = 'https://piletikassa.ee',
    nonce
  } = {}
) {
  const base = new URL(origin).origin;

  const sources = (key) => {
    const values = (page[key] ?? [])
      .map(value => sourceOf(
        value,
        base,
        key === 'img'
      ))
      .filter(Boolean);

    return [...new Set(values)];
  };

  const scripts = sources('script');

  if (nonce !== undefined) {
    if (!/^[A-Za-z0-9+/_=-]+$/.test(nonce)) {
      throw new Error('Vigane nonce');
    }

    scripts.push(`'nonce-${nonce}'`);
  }

  const format = (values) =>
    values.length
      ? values.join(' ')
      : "'none'";

  return [
    "default-src 'none'",
    `script-src ${format(scripts)}`,
    `style-src ${format(sources('style'))}`,
    `img-src ${format(sources('img'))}`,
    `connect-src ${format(sources('connect'))}`,
    `font-src ${format(sources('font'))}`,
    "object-src 'none'",
    `frame-ancestors ${format(sources('framedBy'))}`,
    "base-uri 'none'"
  ].join('; ');
}

export function gradeCsp(csp) {
  const warnings = [];

  const directives = String(csp)
    .split(';')
    .map(row => row.trim().split(/\s+/))
    .filter(row => row[0]);

  const tokens = directives.flatMap(
    row => row.slice(1)
  );

  if (tokens.includes("'unsafe-inline'")) {
    warnings.push(
      'unsafe-inline TÜHISTAB CSP kaitse mõtte'
    );
  }

  if (tokens.includes("'unsafe-eval'")) {
    warnings.push(
      'unsafe-eval lubab dünaamilise koodi käivitamist'
    );
  }

  if (!directives.some(
    row => row[0] === 'default-src'
  )) {
    warnings.push('default-src puudub');
  }

  if (tokens.some(value => value.includes('*'))) {
    warnings.push('Metamärk lubab liiga palju allikaid');
  }

  const objects = directives.find(
    row => row[0] === 'object-src'
  );

  if (!objects ||
      objects.length !== 2 ||
      objects[1] !== "'none'") {
    warnings.push('object-src peab olema none');
  }

  return {
    ok: warnings.length === 0,
    warnings
  };
}