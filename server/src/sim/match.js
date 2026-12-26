import { commentaryFor } from '../commentary.js';
import { Ball } from '../models/Ball.js';
import { nextBall, TEAMS } from './engine.js';

export const MATCH_ID = 'demo';

let balls = [];
let queue = Promise.resolve();
const listeners = new Set();

export function onBall(listener) {
  listeners.add(listener);
}

function toPublic({ _id, __v, n, state, ...ball }) {
  return { type: 'ball', ...ball };
}

export function ballsAfter(since) {
  return balls.filter((b) => b.seq > since).map(toPublic);
}

export function getMatch() {
  const last = balls.at(-1);
  return {
    id: MATCH_ID,
    name: `${TEAMS[0].name} vs ${TEAMS[1].name}`,
    status: 'live',
    innings: last?.innings ?? 1,
    score: last?.score ?? null,
  };
}

async function loadBalls() {
  balls = await Ball.find({ matchId: MATCH_ID }).sort({ seq: 1 }).lean();
}

async function createBall() {
  const prev = balls.at(-1);
  const data = { ...nextBall(prev), matchId: MATCH_ID, seq: (prev?.seq ?? 0) + 1 };
  data.commentary = commentaryFor(data);

  try {
    await Ball.create(data);
  } catch (err) {
    await loadBalls();
    throw err;
  }

  balls.push(data);
  const message = toPublic(data);
  listeners.forEach((listener) => listener(message));

  if (prev && data.matchNo !== prev.matchNo) {
    const oldest = data.matchNo - 2;
    balls = balls.filter((b) => b.matchNo >= oldest);
    await Ball.deleteMany({ matchId: MATCH_ID, matchNo: { $lt: oldest } });
  }
  return message;
}

export function simulateBall() {
  const result = queue.then(createBall);
  queue = result.catch(() => {});
  return result;
}

export async function startSimulator() {
  await Ball.init();
  await loadBalls();
  setInterval(() => {
    simulateBall().catch((err) => console.error('Ball failed:', err.message));
  }, 2500);
}

export function lastBall() {
  return balls.at(-1);
}

export function overRuns(matchNo, innings, over) {
  return balls
    .filter((b) => b.matchNo === matchNo && b.innings === innings && b.over === over)
    .reduce((sum, b) => sum + b.runs, 0);
}

export function currentMatchBalls() {
  const matchNo = balls.at(-1)?.matchNo;
  return balls.filter((b) => b.matchNo === matchNo);
}