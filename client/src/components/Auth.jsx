import { useState } from 'react';
import { api } from '../api.js';

export default function Auth({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.target));
    setBusy(true);
    setError('');
    try {
      onLogin(await api(`/auth/${signup ? 'signup' : 'login'}`, { body }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card stack">
      <h2>{signup ? 'Create account' : 'Log in'}</h2>
      {signup && (
        <label>Name<input name="name" required autoComplete="name" /></label>
      )}
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <div>
        <label htmlFor="password">Password</label>
        <div className="row">
          <input
            id="password"
            name="password"
            type={show ? 'text' : 'password'}
            required
            minLength={6}
            autoComplete={signup ? 'new-password' : 'current-password'}
          />
          <button type="button" aria-pressed={show} onClick={() => setShow(!show)}>
            {show ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>
      <button disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}</button>
      <p role="alert" className="error">{error}</p>
      <button type="button" className="link" onClick={() => setSignup(!signup)}>
        {signup ? 'I already have an account' : 'New here? Create an account'}
      </button>
    </form>
  );
}