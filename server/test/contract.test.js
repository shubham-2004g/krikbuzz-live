import assert from 'node:assert/strict';
import test from 'node:test';
import WebSocket from 'ws';

const BASE = process.env.BASE_URL || 'http://localhost:4000';
const match = `${BASE}/api/matches/demo`;
const account = { email: `test${Date.now()}@example.com`, password: 'Test@12345', name: 'Contract Test' };
let token;

async function call(url, { body, auth } = {}) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(auth && { Authorization: `Bearer ${auth}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

test('health', async () => {
  const { data } = await call(`${BASE}/api/health`);
  assert.deepEqual(data, { status: 'ok' });
});

test('signup and login return token and user', async () => {
  const signup = await call(`${BASE}/api/auth/signup`, { body: account });
  assert.ok(signup.data.token);
  const login = await call(`${BASE}/api/auth/login`, { body: account });
  assert.equal(login.data.user.email, account.email);
  token = login.data.token;
});

test('roles are enforced by the server', async () => {
  assert.equal((await call(`${match}/simulate`, { body: {} })).status, 401);
  assert.equal((await call(`${match}/simulate`, { body: {}, auth: token })).status, 403);
});

test('matches and balls since a seq', async () => {
  const { data } = await call(`${BASE}/api/matches`);
  assert.ok(data.matches.some((m) => m.id === 'demo'));
  const { data: feed } = await call(`${match}/balls?since=0`);
  assert.ok(feed.balls.every((b, i) => b.type === 'ball' && (i === 0 || b.seq > feed.balls[i - 1].seq)));
});

test('websocket replays missed balls in order', async () => {
  const { data } = await call(`${match}/balls?since=0`);
  const since = data.balls.at(-4).seq;
  const socket = new WebSocket(`${BASE.replace('http', 'ws')}/ws?matchId=demo&since=${since}`);
  const seqs = await new Promise((resolve, reject) => {
    const received = [];
    socket.on('error', reject);
    socket.on('message', (raw) => {
      const message = JSON.parse(raw);
      if (message.type !== 'ball') return;
      received.push(message.seq);
      if (received.length === 3) resolve(received);
    });
  });
  socket.close();
  assert.deepEqual(seqs, [since + 1, since + 2, since + 3]);
});

test('one prediction per over', async () => {
  const { data: next } = await call(`${match}/predictions/next`);
  const body = { ...next, bucket: '6-10' };
  const first = await call(`${match}/predictions`, { body, auth: token });
  assert.ok([201, 409].includes(first.status));
  const second = await call(`${match}/predictions`, { body, auth: token });
  assert.equal(second.status, 409);
  assert.ok(Array.isArray((await call(`${match}/leaderboard`)).data.leaderboard));
});

test('chat blocks abuse and limits rate', async () => {
  const send = (text) => call(`${match}/chat`, { body: { text }, auth: token });
  assert.equal((await send('you idiot')).status, 422);
  const results = await Promise.all(Array.from({ length: 5 }, () => send('go team')));
  assert.equal(results.filter((r) => r.status === 429).length, 1);
});

test('ask refuses unanswerable questions', async () => {
  const { data } = await call(`${match}/ask`, { body: { question: 'Who will win?' }, auth: token });
  assert.match(data.answer, /can't answer/i);
});