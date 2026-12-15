export const WAYS = {
  byHand: {
    repeatable: false,
    back: 'Taasta eelmise versiooni failid.',
    risk: 'Poolik üleslaadimine ja käsitsi tehtud vead.'
  },

  git: {
    repeatable: true,
    back: 'Checkout eelmise kommiti peale.',
    risk: 'Serveri keskkond võib erineda arenduskeskkonnast.'
  },

  container: {
    repeatable: true,
    back: 'Eelmise kujutise SILT.',
    risk: 'Vale kujutis või ebaturvaline baaskujutis.'
  }
};

export const INTERIM_TRAP =
  'Pooliku üleslaadimise ajal töötab segu vanast ja uuest versioonist.';

export function release({
  userCount,
  strategy,
  detectedAt = 1,
  totalTime = 10,
  canaryPercent = 5
}) {
  if (
    !Number.isSafeInteger(userCount) ||
    userCount < 0
  ) {
    throw new RangeError('Vigane kasutajate arv');
  }

  let share;

  switch (strategy) {
    case 'big bang':
      share = 100;
      break;

    case 'blue-green':
      if (
        !Number.isFinite(detectedAt) ||
        detectedAt < 0 ||
        !Number.isFinite(totalTime) ||
        totalTime <= 0
      ) {
        throw new RangeError('Vigased ajaandmed');
      }

      share = Math.min(
        100,
        detectedAt / totalTime * 100
      );
      break;

    case 'canary':
      if (
        !Number.isFinite(canaryPercent) ||
        canaryPercent < 0 ||
        canaryPercent > 100
      ) {
        throw new RangeError('Vigane osakaal');
      }

      share = canaryPercent;
      break;

    default:
      throw new RangeError('Tundmatu strateegia');
  }

  return {
    touched: Math.round(userCount * share / 100),
    share: Number(share.toFixed(8))
  };
}

export const BLUE_GREEN_COST =
  'Kaks töötavat keskkonda korraga võivad tähendada kahekordset arvet.';

export const GIT_STEPS = [
  'Loo serveris paljas Git-hoidla.',
  'Lisa kohalikule hoidlale production remote.',
  'Tee kommit ja push main harusse.',
  'Kasuta checkout -f main koos --work-tree valikuga.',
  'Paigalda sõltuvused, ehita ja käivita rakendus.'
];

export const GIT_LIMIT =
  'Ehitus toimub SERVERIS, kus käituskeskkond ja sõltuvused võivad erineda kohalikust keskkonnast.';

export const BRANCH_STEPS = [
  'Loo muudatuse jaoks eraldi haru.',
  'Tee muudatused, kommit ja push.',
  'Käivita CI kontrollid.',
  'Ühenda kontrollitud haru main haruga.',
  'Juuruta main ja märgista väljalase.'
];

export const TAG_PROMISE =
  'Väljalaske silt on kokkuleppeliselt MUUTUMATU viide kindlale kommitile, kuid haru nimi liigub uute kommitidega edasi.';

export function isDeployable({
  committed,
  remoteBranchExists,
  lockFile,
  testsGreen
} = {}) {
  const obstacles = [];

  if (committed !== true) {
    obstacles.push(
      'Muudatused on kommitimata.'
    );
  }

  if (remoteBranchExists !== true) {
    obstacles.push(
      'Kaughoidlas puudub vajalik haru.'
    );
  }

  if (lockFile !== true) {
    obstacles.push(
      'Lukustusfail package-lock.json puudub.'
    );
  }

  if (testsGreen !== true) {
    obstacles.push(
      'Testid ei ole rohelised.'
    );
  }

  return {
    deployable: obstacles.length === 0,
    obstacles
  };
}

export const DOWNTIME_EFFECT = {
  free:
    'Tasuta aste magab pärast pikemat tegevusetust.',

  effect:
    'Esimene päring pärast seisakut peab ootama külmkäivitust.',

  what_not:
    'Pidev pingimine ei ole ravi, vaid kvoodi raiskamine.',

  solution:
    'Vali vajadustele sobiv teenuseplaan ja vähenda rakenduse käivitusaega.'
};