import WebSocket from 'ws';

const URL = 'wss://krikbuzz-live-vl88.onrender.com/ws?matchId=demo';
const arrivals = new Map();

for (let i = 0; i < 50; i += 1) {
  new WebSocket(URL).on('message', (raw) => {
    const m = JSON.parse(raw);
    if (m.type !== 'ball') return;
    arrivals.set(m.seq, [...(arrivals.get(m.seq) ?? []), Date.now()]);
  });
}

setTimeout(() => {
  const full = [...arrivals.values()].filter((t) => t.length === 50);
  const worst = Math.max(...full.map((t) => Math.max(...t) - Math.min(...t)));
  console.log(`Balls received by all 50: ${full.length}, worst gap: ${worst} ms`);
  process.exit();
}, 20000);