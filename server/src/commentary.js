import { askLLM } from './llm.js';
import { Commentary } from './models/Commentary.js';
import { nextBall } from './sim/engine.js';

const cache = new Map();
const BATCH = 20;

const RULES = `You write live cricket commentary.
You get a JSON array of deliveries, each with i, bowler, batter and event.
Write one lively line under 15 words for each, using only those facts.
Do not mention scores, totals, numbers, shot direction, field positions or how a wicket fell.
Reply with only a JSON array like [{"i":0,"line":"..."}].`;

function eventFor(ball) {
  if (ball.wicket) return 'wicket';
  if (ball.extra) return ball.extra;
  return { 0: 'dot ball', 1: 'single', 2: 'two runs', 3: 'three runs', 4: 'four', 6: 'six' }[ball.batRuns];
}

const keyFor = (ball) => `${ball.bowler}|${ball.batter}|${eventFor(ball)}`;

export function commentaryFor(ball) {
  return cache.get(keyFor(ball)) ?? ball.commentary;
}

export function isGrounded(line) {
  return (
    typeof line === 'string' &&
    line.length > 0 &&
    line.length <= 160 &&
    !/\d|\b(bowled|caught|lbw|stumped|run out)\b/i.test(line)
  );
}

function scriptedDeliveries() {
  const deliveries = new Map();
  let prev;
  for (;;) {
    const ball = nextBall(prev);
    if (ball.matchNo > 1) return [...deliveries.values()];
    const key = keyFor(ball);
    deliveries.set(key, { key, bowler: ball.bowler, batter: ball.batter, event: eventFor(ball) });
    prev = ball;
  }
}

async function generate(batch) {
  const input = batch.map(({ bowler, batter, event }, i) => ({ i, bowler, batter, event }));
  const { text } = await askLLM(RULES, JSON.stringify(input), 30000);
  const lines = JSON.parse(text.slice(text.indexOf('['), text.lastIndexOf(']') + 1));

  for (const { i, line } of lines) {
    const delivery = batch[i];
    if (!delivery || !isGrounded(line)) continue;
    cache.set(delivery.key, line);
    await Commentary.updateOne({ key: delivery.key }, { line }, { upsert: true });
  }
}

export async function loadCommentary() {
  for (const { key, line } of await Commentary.find().lean()) cache.set(key, line);
}

export async function warmCommentary() {
  const missing = scriptedDeliveries().filter((d) => !cache.has(d.key));
  console.log(`Commentary lines to generate: ${missing.length}`);
  for (let i = 0; i < missing.length; i += BATCH) {
    try {
      await generate(missing.slice(i, i + BATCH));
    } catch (err) {
      console.error('Commentary generation failed:', err.message);
    }
    await new Promise((resolve) => setTimeout(resolve, 8000));
  }
  if (scriptedDeliveries().some((d) => !cache.has(d.key))) {
    setTimeout(warmCommentary, 10 * 60 * 1000);
  }
}