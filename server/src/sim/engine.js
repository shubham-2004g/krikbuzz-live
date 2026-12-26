const OVERS = 10;

export const TEAMS = [
  {
    name: 'Mumbai Mavericks',
    batters: ['Arjun', 'Kabir', 'Rohan', 'Dev', 'Ishan', 'Vivaan', 'Neel', 'Yash', 'Om', 'Tanish', 'Reyan'],
    bowlers: ['Om', 'Tanish', 'Reyan', 'Yash', 'Neel'],
  },
  {
    name: 'Delhi Dynamos',
    batters: ['Aarav', 'Vihaan', 'Aditya', 'Sai', 'Krish', 'Aryan', 'Dhruv', 'Rudra', 'Ayaan', 'Kian', 'Veer'],
    bowlers: ['Ayaan', 'Kian', 'Veer', 'Rudra', 'Dhruv'],
  },
];

const OUTCOMES = [
  [0.04, { extra: 'wide' }],
  [0.02, { extra: 'noball' }],
  [0.05, { wicket: true }],
  [0.33, { batRuns: 0 }],
  [0.31, { batRuns: 1 }],
  [0.09, { batRuns: 2 }],
  [0.01, { batRuns: 3 }],
  [0.1, { batRuns: 4 }],
  [0.05, { batRuns: 6 }],
];

function random(innings, n) {
  let t = (innings * 100003 + n * 7919) >>> 0;
  t = Math.imul(t ^ (t >>> 15), 2246822519);
  t = Math.imul(t ^ (t >>> 13), 3266489917);
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
}

function pick(r) {
  let sum = 0;
  for (const [chance, outcome] of OUTCOMES) {
    sum += chance;
    if (r < sum) return outcome;
  }
  return { batRuns: 0 };
}

export function isInningsOver(s) {
  return s.wickets >= 10 || s.legalBalls >= OVERS * 6 || (s.target !== null && s.runs >= s.target);
}

function startInnings(matchNo, innings, target) {
  const state = { runs: 0, wickets: 0, legalBalls: 0, striker: 0, nonStriker: 1, nextBatter: 2, target };
  return { matchNo, innings, n: 0, state };
}

function currentInnings(prev) {
  if (!prev) return startInnings(1, 1, null);
  if (!isInningsOver(prev.state)) return prev;
  if (prev.innings === 1) return startInnings(prev.matchNo, 2, prev.state.runs + 1);
  return startInnings(prev.matchNo + 1, 1, null);
}

export function nextBall(prev) {
  const current = currentInnings(prev);
  const { matchNo, innings } = current;
  const s = { ...current.state };
  const n = current.n + 1;

  const batting = TEAMS[innings - 1];
  const bowling = TEAMS[2 - innings];
  const over = Math.floor(s.legalBalls / 6) + 1;
  const ball = (s.legalBalls % 6) + 1;

  const outcome = pick(random(innings, n));
  const extra = outcome.extra ?? null;
  const wicket = Boolean(outcome.wicket);
  const batRuns = outcome.batRuns ?? 0;
  const legal = !extra;
  const runs = batRuns + (extra ? 1 : 0);
  const batter = batting.batters[s.striker];
  const bowler = bowling.bowlers[(over - 1) % 5];

  const swapStrike = () => {
    [s.striker, s.nonStriker] = [s.nonStriker, s.striker];
  };

  s.runs += runs;
  if (legal) s.legalBalls += 1;
  if (wicket) {
    s.wickets += 1;
    s.striker = s.nextBatter;
    s.nextBatter += 1;
  }
  if (batRuns % 2 === 1) swapStrike();
  if (legal && s.legalBalls % 6 === 0) swapStrike();

  const score = {
    team: batting.name,
    runs: s.runs,
    wickets: s.wickets,
    overs: `${Math.floor(s.legalBalls / 6)}.${s.legalBalls % 6}`,
    runRate: s.legalBalls ? Number(((s.runs * 6) / s.legalBalls).toFixed(2)) : 0,
    target: s.target,
  };

  let event = `${batRuns} run(s)`;
  if (extra) event = extra;
  if (wicket) event = 'OUT';
  const commentary = `${bowler} to ${batter}, ${event}`;

  return { matchNo, innings, n, over, ball, batter, bowler, batRuns, runs, extra, wicket, legal, commentary, score, state: s };
}