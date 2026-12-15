export const PROXY_RULES = Object.freeze({
  redirect: 'HTTP peab suunama HTTPS-ile 301 vastusega.',
  host: 'Host puudub: rakendus võib kasutada vale domeeni.',
  forwardedFor: 'Kliendi IP kaob ja sageduspiirang ei tööta õigesti.',
  forwardedProto: 'Rakendus ei tea õiget protokolli ja Secure-küpsis võib jääda saatmata.'
});

export function auditProxy(config) {
  const source = String(config)
    .replace(/#[^\n]*/g, '');

  const servers = [];
  const pattern = /\bserver\s*\{/g;

  for (const match of source.matchAll(pattern)) {
    const start = match.index + match[0].length;
    let depth = 1;
    let end = start;

    while (end < source.length && depth > 0) {
      if (source[end] === '{') depth++;
      if (source[end] === '}') depth--;
      end++;
    }

    servers.push(source.slice(start, end - 1));
  }

  const http = servers.filter(
    s => /\blisten\s+80\s*;/.test(s)
  );

  const https = servers.filter(
    s => /\blisten\s+443\b[^;]*;/.test(s)
  );

  const tls = https.join('\n');

  const checks = {
    redirect: http.length > 0 &&
      http.every(s =>
        /\breturn\s+301\s+https:\/\/[^;]+;/.test(s)
      ),

    host: /\bproxy_set_header\s+Host\s+\$host\s*;/.test(tls),

    forwardedFor: /\bproxy_set_header\s+X-Forwarded-For\s+\$proxy_add_x_forwarded_for\s*;/.test(tls),

    forwardedProto: /\bproxy_set_header\s+X-Forwarded-Proto\s+\$scheme\s*;/.test(tls)
  };

  const missing = Object.keys(checks)
    .filter(key => !checks[key]);

  return {
    ok: missing.length === 0,
    missing,
    breaks: missing.map(key => PROXY_RULES[key])
  };
}

export const PROXY_TRAP =
  'Ilma trust proxy seadistuseta näeb rakendus kõiki ' +
  'kasutajaid sama proxy IP-aadressiga. Seetõttu ei tööta ' +
  'IP-põhine sageduspiirang õigesti. Usaldada tuleb ainult ' +
  'teadaolevat pöördproxyt.';

export function visibleIp({
  trustProxy = false,
  proxyIp,
  forwardedFor
}) {
  if (!trustProxy || typeof forwardedFor !== 'string') {
    return proxyIp;
  }

  const addresses = forwardedFor
    .split(',')
    .map(value => value.trim())
    .filter(Boolean);

  return addresses.at(-1) ?? proxyIp;
}

export const CERTIFICATE = Object.freeze({
  validity: 90,
  renewBefore: 30,
  issuer: 'Let’s Encrypt',
  renewal: 'Automaatne uuendamine',
  trial: 'certbot renew --dry-run'
});

export function certificateState(daysLeft) {
  if (!Number.isFinite(daysLeft)) {
    throw new TypeError('Vigane päevade arv');
  }

  if (daysLeft <= 0) {
    return {
      state: 'EXPIRED',
      action: 'Sertifikaat on aegunud ja sait ei avane brauseris tavapäraselt.'
    };
  }

  if (daysLeft <= CERTIFICATE.renewBefore) {
    return {
      state: 'renew',
      action: 'Uuenda sertifikaati ja kontrolli uuendamise toimimist.'
    };
  }

  return {
    state: 'ok',
    action: 'Sertifikaat kehtib.'
  };
}

export const CHECKLIST = Object.freeze([
  {
    id: 'tests',
    ask: 'Kas kõik automaatsed testid on läbitud?',
    source: 'C12 Ex6, C15 Ex4'
  },
  {
    id: 'secrets',
    ask: 'Kas saladused on hoidlast ja kujutisest väljas?',
    source: 'C12 Ex4, C15 Ex4'
  },
  {
    id: 'https',
    ask: 'Kas HTTPS, sertifikaat ja pöördproxy töötavad?',
    source: 'C15 Ex6'
  },
  {
    id: 'migration',
    ask: 'Kas migratsioonid on kontrollitud ja ühilduvad?',
    source: 'C15 Ex5'
  },
  {
    id: 'backup',
    ask: 'Kas varukoopiast on andmed prooviks TAASTATUD?',
    source: 'C09, C15 Ex5'
  },
  {
    id: 'rollback',
    ask: 'Kas eelmisele versioonile tagasipööramine töötab?',
    source: 'C15 Ex2, C15 Ex5'
  },
  {
    id: 'monitoring',
    ask: 'Kas seire, logid ja teavitused töötavad?',
    source: 'C14 Ex6'
  }
]);

export function check(state = {}) {
  const missing = CHECKLIST
    .filter(item => state[item.id] !== true)
    .map(item => item.id);

  return {
    release: missing.length === 0,
    missing
  };
}

export const THREE_SERVERS = Object.freeze({
  webServer: Object.freeze([
    'TLS termination',
    'HTTP -> HTTPS redirect',
    'security headers',
    'reverse proxy',
    'static files'
  ]),

  appServer: Object.freeze([
    'routes and business rules',
    'authentication',
    'authorization',
    'input validation',
    'session management'
  ]),

  dbServer: Object.freeze([
    'foreign keys and uniqueness',
    'transactions',
    'data storage',
    'indexes',
    'data integrity'
  ])
});

export function whoOwns(task) {
  for (const [server, tasks] of Object.entries(THREE_SERVERS)) {
    if (tasks.includes(task)) {
      return server;
    }
  }

  throw new RangeError(`Tundmatu ülesanne: ${task}`);
}

export const LAST_QUESTION =
  'Kes saab teada, kui rakendus täna öösel kukub? ' +
  'Seire peab saatma vastutavale inimesele teavituse.';