import { useState } from 'react';
import Ask from './components/Ask.jsx';
import Auth from './components/Auth.jsx';
import Chat from './components/Chat.jsx';
import Feed from './components/Feed.jsx';
import Predict from './components/Predict.jsx';
import Scoreboard from './components/Scoreboard.jsx';
import { useLiveMatch } from './useLiveMatch.js';

const TABS = ['Feed', 'Predict', 'Chat', 'Ask'];

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem('session'));
  } catch {
    return null;
  }
}

export default function App() {
  const { balls, messages, status } = useLiveMatch();
  const [session, setSession] = useState(loadSession);
  const [tab, setTab] = useState('Feed');
  const [showAuth, setShowAuth] = useState(false);
  const token = session?.token;

  function saveSession(next) {
    setSession(next);
    setShowAuth(false);
    try {
      if (next) localStorage.setItem('session', JSON.stringify(next));
      else localStorage.removeItem('session');
    } catch {
      /* storage can be blocked; the session then lasts until reload */
    }
  }

  return (
    <main>
      <header>
        <h1>Krikbuzz Live</h1>
        <span className={`status ${status}`} role="status">{status}</span>
        <button className="link" onClick={() => (session ? saveSession(null) : setShowAuth(!showAuth))}>
          {session ? `Log out ${session.user.name}` : 'Log in'}
        </button>
      </header>

      {showAuth && <Auth onLogin={saveSession} />}
      <Scoreboard balls={balls} />

      <nav aria-label="Sections">
        {TABS.map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>
        ))}
      </nav>

      {tab === 'Feed' && <Feed balls={balls} />}
      {tab === 'Predict' && <Predict token={token} userId={session?.user.id} />}
      {tab === 'Chat' && <Chat token={token} messages={messages} />}
      {tab === 'Ask' && <Ask token={token} />}
    </main>
  );
}