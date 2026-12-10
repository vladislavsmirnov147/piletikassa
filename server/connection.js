
export function baseUrl(env = process.env) {
  const url = env.API_URL || `http://localhost:${env.PORT || 3000}/api/v1`;
  return url.replace(/\/+$/, '');
}

export function corsOptions(env = process.env) {
  const origins = (env.CORS_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

  const specificOrigins = origins.filter(origin => origin !== '*');

  return {
    origin: specificOrigins,
    credentials: specificOrigins.length > 0,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Location'],
    maxAge: 600
  };
}

export function isAllowed(options, origin) {
  // curl ja serveripoolsed päringud ei saada Origin-päist.
  if (!origin) return true;

  // Brauseri päring lubatakse ainult nimekirja alusel.
  return options.origin.includes(origin);
}

// Võrdleme kolme API-stiili kolme Piletikassa toimingu puhul.
// requests = vajalike võrgupäringute arv
// httpCache = kas tavaline HTTP vahemälu sobib
export const STYLES = {
  REST: {
    events: {
      requests: 1,
      httpCache: true,
      why: 'GET /events võimaldab kasutada HTTP vahemälu.'
    },
    seatmap: {
      requests: 1,
      httpCache: true,
      why: 'Eraldi GET /events/:id/seatmap annab saaliplaani.'
    },
    buyTickets: {
      requests: 1,
      httpCache: false,
      why: 'POST /orders muudab serveri olekut.'
    }
  },
  GraphQL: {
    events: {
      requests: 1,
      httpCache: false,
      why: 'Klient valib ise vajalikud sündmuse väljad.'
    },
    seatmap: {
      requests: 1,
      httpCache: false,
      why: 'Üks päring saab küsida seotud saaliandmeid.'
    },
    buyTickets: {
      requests: 1,
      httpCache: false,
      why: 'Mutation loob tellimuse ühe päringuga.'
    }
  },
  gRPC: {
    events: {
      requests: 1,
      httpCache: false,
      why: 'RPC meetod tagastab sündmuste loendi.'
    },
    seatmap: {
      requests: 1,
      httpCache: false,
      why: 'RPC meetod tagastab saaliplaani andmed.'
    },
    buyTickets: {
      requests: 1,
      httpCache: false,
      why: 'RPC meetod loob tellimuse tõhusalt.'
    }
  }
};

export function suggestStyle({
  client,
  latencySensitive = false,
  entityDepth = 1
} = {}) {
  if (client === 'service' && latencySensitive) {
    return 'gRPC';
  }

  if (client === 'mobile' && entityDepth >= 3) {
    return 'GraphQL';
  }

  return 'REST';
}
