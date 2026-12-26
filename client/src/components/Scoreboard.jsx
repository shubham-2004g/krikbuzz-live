const label = (b) => {
  if (b.wicket) return 'W';
  if (b.extra === 'wide') return 'Wd';
  if (b.extra === 'noball') return 'Nb';
  return b.batRuns;
};

const tone = (b) => {
  if (b.wicket) return 'out';
  if (b.batRuns >= 4) return 'boundary';
  return '';
};

export default function Scoreboard({ balls }) {
  const last = balls.at(-1);
  if (!last) return <section className="card">Loading score…</section>;

  const { score } = last;
  const thisOver = balls.filter(
    (b) => b.matchNo === last.matchNo && b.innings === last.innings && b.over === last.over
  );

  return (
    <section className="card score" aria-label="Scoreboard">
      <p className="muted">{score.team} · Innings {last.innings}</p>
      <p className="total">
        {score.runs}/{score.wickets} <span>({score.overs} ov)</span>
      </p>
      <p className="muted">
        Run rate {score.runRate}
        {score.target !== null && ` · Target ${score.target}`}
      </p>
      <ul className="over" aria-label="This over">
        {thisOver.map((b) => (
          <li key={b.seq} className={tone(b)}>{label(b)}</li>
        ))}
      </ul>
    </section>
  );
}