import assert from 'node:assert/strict';
import test from 'node:test';
import { REFUSAL, answerFor, classifyByKeywords } from '../src/ask.js';
import { isGrounded } from '../src/commentary.js';
import { bucketFor, pointsFor } from '../src/predictions.js';
import { nextBall } from '../src/sim/engine.js';

function play(count) {
  const balls = [];
  let prev;
  for (let i = 0; i < count; i += 1) {
    prev = nextBall(prev);
    balls.push(prev);
  }
  return balls;
}

const firstInnings = play(200).filter((b) => b.matchNo === 1 && b.innings === 1);

test('score equals the sum of all deliveries', () => {
  const last = firstInnings.at(-1);
  assert.equal(last.score.runs, firstInnings.reduce((sum, b) => sum + b.runs, 0));
  assert.equal(last.score.wickets, firstInnings.filter((b) => b.wicket).length);
});

test('wides and no balls do not count towards overs', () => {
  const legal = firstInnings.filter((b) => b.legal).length;
  assert.equal(firstInnings.at(-1).score.overs, `${Math.floor(legal / 6)}.${legal % 6}`);
  assert.ok(legal <= 60);
});

test('the simulator is deterministic', () => {
  assert.deepEqual(play(50), play(50));
});

test('prediction buckets and points', () => {
  assert.equal(bucketFor(5), '0-5');
  assert.equal(bucketFor(6), '6-10');
  assert.equal(bucketFor(11), '11+');
  assert.equal(pointsFor('6-10', '6-10'), 10);
  assert.equal(pointsFor('0-5', '6-10'), 3);
  assert.equal(pointsFor('0-5', '11+'), 0);
});

test('ask computes numbers from balls', () => {
  const sixes = firstInnings.filter((b) => b.batRuns === 6).length;
  assert.equal(answerFor({ intent: 'sixes' }, firstInnings), `${sixes} sixes have been hit in this match.`);
});

test('ask refuses what it cannot answer', () => {
  const intent = classifyByKeywords('Who will win?');
  assert.equal(answerFor(intent, firstInnings), REFUSAL);
});

test('commentary with numbers or dismissal types is rejected', () => {
  assert.equal(isGrounded('Arjun launches it for a six!'), true);
  assert.equal(isGrounded('Arjun is now on 45'), false);
  assert.equal(isGrounded('Arjun is caught!'), false);
});