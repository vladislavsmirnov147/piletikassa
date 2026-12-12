export const LAYERS = {
  unit: {
    gives: 'kus VIGA ON',
    not_given: 'kas osad töötavad koos',
    cost: 'väike'
  },
  integration: {
    gives: 'kas osadevaheline leping kehtib',
    not_given: 'kas kogu kasutajateekond töötab',
    cost: 'keskmine'
  },
  manual: {
    gives: 'kas kasutajateekond on arusaadav',
    not_given: 'automaatset kordust',
    cost: 'suur'
  }
};

export const COVERAGE_TRAP =
  'Rida jooksis läbi != rida on kontrollitud';

export const CASES = [
  'normal',
  'boundary',
  'out of range',
  'wrong type'
];

export function casesFor({
  name,
  limits = { min: undefined, max: undefined }
}) {
  const { min, max } = limits;

  const normal = typeof min === 'number' &&
    typeof max === 'number'
    ? Math.floor((min + max) / 2)
    : 1;

  return [
    {
      name,
      kind: 'normal',
      input: normal,
      expected: true
    },
    ...(typeof min === 'number' ? [
      {
        name,
        kind: 'boundary',
        input: min,
        expected: true
      },
      {
        name,
        kind: 'out of range',
        input: min - 1,
        expected: false
      }
    ] : []),
    ...(typeof max === 'number' ? [
      {
        name,
        kind: 'boundary',
        input: max,
        expected: true
      },
      {
        name,
        kind: 'out of range',
        input: max + 1,
        expected: false
      }
    ] : []),
    {
      name,
      kind: 'wrong type',
      input: 'vale',
      expected: false
    }
  ];
}

export function injectAndCheck({
  run,
  injectDefect,
  restore
}) {
  if (run().ok !== true) {
    return {
      ok: false,
      reason: 'Test oli juba enne süsti katki'
    };
  }

  let after;

  try {
    injectDefect();

    try {
      after = run().ok === true;
    } catch {
      after = false;
    }
  } finally {
    restore();
  }

  if (after) {
    return {
      ok: false,
      reason: 'EI NÄINUD DEFEKTI'
    };
  }

  if (run().ok !== true) {
    return {
      ok: false,
      reason: 'Test ei taastunud pärast defekti eemaldamist'
    };
  }

  return {
    ok: true,
    reason: 'Kontroll on tõestatud'
  };
}

export const TOOLS = {
  formatter: {
    debatable: false,
    decides: 'Kuidas kood välja näeb'
  },
  linter: {
    debatable: true,
    decides: 'Millised koodimustrid on lubatud'
  },
  typeCheck: {
    decides: 'Kas selline väärtus saab siin olla'
  }
};

export function isNeeded({ pick, whatFor }) {
  const purpose = String(whatFor ?? '')
    .trim()
    .toLowerCase();

  const paymentFields = [
    'name',
    'amount',
    'currency',
    'orderId',
    'paymentId'
  ];

  if (purpose === 'payment' &&
      paymentFields.includes(pick)) {
    return {
      needed: true,
      reason: `${pick} on makse tegemiseks vajalik`
    };
  }

  if (purpose === 'required by law') {
    return {
      needed: true,
      reason: `${pick} on seadusest tulenev nõue`
    };
  }

  return {
    needed: false,
    reason: `${pick} kogumiseks puudub piisav põhjendus`
  };
}

export const DEADLINES = {
  order_record: '7 aastat — raamatupidamise seadus',
  session_log: '90 päeva',
  web_server_log: '30 päeva',
  security_incident_log: '1 aasta',
  reset_token: '10 minutit'
};

export const DEADLINE_MS = {
  session_log: 90 * 86400000,
  web_server_log: 30 * 86400000,
  reset_token: 10 * 60000
};

export function expired(entries, { now, deadlineMs }) {
  if (!Number.isFinite(now) ||
      !Number.isFinite(deadlineMs) ||
      deadlineMs < 0) {
    throw new Error('Vigane säilitustähtaeg');
  }

  return entries.filter((entry) =>
    Number.isFinite(entry.created) &&
    now - entry.created >= deadlineMs
  );
}