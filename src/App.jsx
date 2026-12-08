import { useState } from 'react';
import LoginGate, { ADMIN_PASSCODE_KEY } from './components/auth/LoginGate.jsx';
import Navbar from './components/layout/Navbar.jsx';
import AssistantPage from './pages/AssistantPage.jsx';
import NoticesPage from './pages/NoticesPage.jsx';
import TicketsPage from './pages/TicketsPage.jsx';
import { campusProfile } from './data/jnctKnowledge.js';

const USER_KEY = 'cc_user';

function readSession() {
  try {
    const raw = sessionStorage.getItem(USER_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw);
    if (user?.role !== 'student' && user?.role !== 'admin') return null;
    const adminPasscode = user.role === 'admin' ? sessionStorage.getItem(ADMIN_PASSCODE_KEY) || '' : '';
    if (user.role === 'admin' && !adminPasscode) return null;
    return { name: '', rollNo: '', semester: '', ...user, adminPasscode };
  } catch {
    return null;
  }
}

function writeSession(user) {
  try {
    if (!user) {
      sessionStorage.removeItem(USER_KEY);
      sessionStorage.removeItem(ADMIN_PASSCODE_KEY);
      return;
    }
    // The passcode lives only under its own key, never inside the user blob
    const { adminPasscode, ...rest } = user;
    sessionStorage.setItem(USER_KEY, JSON.stringify(rest));
    if (user.role === 'admin') sessionStorage.setItem(ADMIN_PASSCODE_KEY, adminPasscode);
    else sessionStorage.removeItem(ADMIN_PASSCODE_KEY);
  } catch {
    /* storage unavailable — session lasts until reload */
  }
}

export default function App() {
  const [user, setUser] = useState(readSession);
  const [route, setRoute] = useState({ page: 'assistant', params: {} });

  const navigate = (page, params = {}) => {
    setRoute({ page, params });
    window.scrollTo({ top: 0 });
  };

  const handleLogin = (next) => {
    writeSession(next);
    setUser(next);
    setRoute({ page: 'assistant', params: {} });
  };

  const handleLogout = () => {
    writeSession(null);
    setUser(null);
    setRoute({ page: 'assistant', params: {} });
  };

  if (!user) return <LoginGate onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar active={route.page} onNavigate={navigate} user={user} onLogout={handleLogout} />

      <main className="mx-auto w-full max-w-6xl px-4 pb-20 pt-24 sm:px-6">
        {/* Assistant stays mounted so the conversation survives tab switches */}
        <div className={route.page === 'assistant' ? '' : 'hidden'}>
          <AssistantPage onNavigate={navigate} />
        </div>

        {route.page === 'notices' && (
          <NoticesPage user={user} params={route.params} onNavigate={navigate} />
        )}
        {route.page === 'tickets' && (
          <TicketsPage user={user} params={route.params} onNavigate={navigate} />
        )}
      </main>

      <footer className="border-t border-line px-4 py-6 text-center">
        <p className="mx-auto max-w-3xl font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-muted">
          {campusProfile.name} · {campusProfile.dataDisclaimer}
        </p>
      </footer>
    </div>
  );
}
