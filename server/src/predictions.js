import { Prediction } from './models/Prediction.js';
import { MATCH_ID, lastBall, onBall, overRuns } from './sim/match.js';
import { isInningsOver } from './sim/engine.js';

export const BUCKETS = ['0-5', '6-10', '11+'];
const LAST_OVER = 10;

export function upcomingOver() {
  const last = lastBall();
  if (!last) return { matchNo: 1, innings: 1, over: 1 };
  const { matchNo, innings, over, state } = last;
  if (!isInningsOver(state) && over < LAST_OVER) return { matchNo, innings, over: over + 1 };
  if (innings === 1) return { matchNo, innings: 2, over: 1 };
  return { matchNo: matchNo + 1, innings: 1, over: 1 };
}

export function bucketFor(runs) {
  if (runs <= 5) return '0-5';
  if (runs <= 10) return '6-10';
  return '11+';
}

export function pointsFor(predicted, actual) {
  const gap = Math.abs(BUCKETS.indexOf(predicted) - BUCKETS.indexOf(actual));
  if (gap === 0) return 10;
  return gap === 1 ? 3 : 0;
}

async function settleOver({ matchNo, innings, over }) {
  const actual = bucketFor(overRuns(matchNo, innings, over));
  const filter = { matchId: MATCH_ID, matchNo, innings, over, points: null };
  await Promise.all(
    BUCKETS.map((bucket) =>
      Prediction.updateMany({ ...filter, bucket }, { points: pointsFor(bucket, actual) })
    )
  );
}

export function startScoring() {
  onBall((ball) => {
    const { score } = ball;
    const overDone = ball.legal && score.overs.endsWith('.0');
    const inningsDone = score.wickets >= 10 || (score.target !== null && score.runs >= score.target);
    if (overDone || inningsDone) {
      settleOver(ball).catch((err) => console.error('Scoring failed:', err.message));
    }
  });
}