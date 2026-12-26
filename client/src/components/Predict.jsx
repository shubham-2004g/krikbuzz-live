import { useEffect, useState } from 'react';
import { api } from '../api.js';

const BUCKETS = ['0-5', '6-10', '11+'];

export default function Predict({ token, userId }) {
  const [next, setNext] = useState(null);
  const [rows, setRows] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    const load = () =>
      Promise.all([api('/matches/demo/predictions/next'), api('/matches/demo/leaderboard')])
        .then(([over, board]) => {
          if (!active) return;
          setNext(over);
          setRows(board.leaderboard);
        })
        .catch(() => active && setNotice('Could not load predictions. Retrying…'));
    load();
    const timer = setInterval(load, 4000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  async function predict(bucket) {
    try {
      await api('/matches/demo/predictions', { token, body: { ...next, bucket } });
      setNotice(`Saved: ${bucket} runs in over ${next.over} (innings ${next.innings}).`);
    } catch (err) {
      setNotice(err.message);
    }
  }

  return (
    <>
      <section className="card">
        <h2>{next ? `Runs in over ${next.over}, innings ${next.innings}?` : 'Loading…'}</h2>
        {token ? (
          <div className="row">
            {BUCKETS.map((b) => (
              <button key={b} disabled={!next} onClick={() => predict(b)}>{b}</button>
            ))}
          </div>
        ) : (
          <p className="muted">Log in to predict.</p>
        )}
        <p role="status">{notice}</p>
        <p className="muted">Exact range 10 points, the range next to it 3.</p>
      </section>

      <section className="card">
        <h2>Leaderboard</h2>
        {!rows && <p className="muted">Loading…</p>}
        {rows?.length === 0 && <p className="muted">No points yet. Be the first.</p>}
        <ol className="list">
          {rows?.map((r) => (
            <li key={r.userId} className={r.userId === userId ? 'me' : ''}>
              <strong>{r.rank}</strong>
              <span>{r.name}</span>
              <span>{r.points} pts</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}