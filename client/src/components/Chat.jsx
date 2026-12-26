import { useState } from 'react';
import { api } from '../api.js';

export default function Chat({ token, messages }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function send(event) {
    event.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    setError('');
    try {
      await api('/matches/demo/chat', { token, body: { text } });
      setText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="card">
      <h2>Fan chat</h2>
      {!messages.length && <p className="muted">No messages yet. Say something.</p>}
      <ul className="list chat" aria-live="polite">
        {[...messages].reverse().map((m) => (
          <li key={m.id}>
            <strong>{m.name}</strong>
            <span>{m.text}</span>
          </li>
        ))}
      </ul>
      {token ? (
        <form onSubmit={send} className="row">
          <input
            aria-label="Chat message"
            value={text}
            maxLength={200}
            placeholder="Type a message"
            onChange={(e) => setText(e.target.value)}
          />
          <button disabled={sending}>{sending ? 'Sending…' : 'Send'}</button>
        </form>
      ) : (
        <p className="muted">Log in to chat.</p>
      )}
      <p role="alert" className="error">{error}</p>
    </section>
  );
}