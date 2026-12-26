export default function Feed({ balls }) {
  if (!balls.length) return <p className="card muted">Waiting for the first ball…</p>;

  return (
    <ol className="card list" aria-label="Ball by ball commentary">
      {[...balls].reverse().map((b) => (
        <li key={b.seq}>
          <strong>{b.over - 1}.{b.ball}</strong>
          <span>{b.commentary}</span>
          <span className={b.wicket ? 'tag out' : 'tag'}>{b.wicket ? 'W' : b.runs}</span>
        </li>
      ))}
    </ol>
  );
}