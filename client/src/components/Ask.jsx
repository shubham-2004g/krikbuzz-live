import { useState } from 'react';
import { api } from '../api.js';

const EXAMPLES = ['Who is the top scorer?', 'What is the score?', 'How many sixes?'];

export default function Ask({ token }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);

  async function ask(value) {
    if (!value.trim()) return;
    setQuestion(value);
    setBusy(true);
    try {
      const data = await api('/matches/demo/ask', { token, body: { question: value } });
      setAnswer(data.answer);
    } catch (err) {
      setAnswer(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!token) return <p className="card muted">Log in to ask about the match.</p>;

  return (
    <section className="card">
      <h2>Ask the match</h2>
      <div className="row wrap">
        {EXAMPLES.map((e) => (
          <button key={e} type="button" disabled={busy} onClick={() => ask(e)}>{e}</button>
        ))}
      </div>
      <form
        className="row"
        onSubmit={(event) => {
          event.preventDefault();
          ask(question);
        }}
      >
        <input
          aria-label="Your question"
          value={question}
          maxLength={200}
          placeholder="Ask about this match"
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button disabled={busy}>Ask</button>
      </form>
      <p role="status" className="answer">{busy ? 'Checking the scorecard…' : answer}</p>
    </section>
  );
}