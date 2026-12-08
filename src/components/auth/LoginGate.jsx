import { useState } from 'react';
import { Eye, EyeOff, GraduationCap, LogIn, ShieldCheck, Zap } from 'lucide-react';
import { campusProfile } from '../../data/jnctKnowledge.js';
import { cn } from '../../lib/cn.js';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';
import ErrorBanner from '../ui/ErrorBanner.jsx';
import Eyebrow from '../ui/Eyebrow.jsx';

export const ADMIN_PASSCODE_KEY = 'cc_admin_passcode';

const DEMO_STUDENT = { name: 'Aarav Sharma', rollNo: 'CS23-0045', semester: 'B.Tech CSE • 3rd Sem' };
const DEMO_ADMIN_PASSCODE = 'jnct2026';

const ROLES = [
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
];

const inputCls =
  'w-full rounded-lg border border-line bg-card px-3.5 py-2.5 text-sm placeholder:text-muted/70 focus:border-ink focus:outline-none';

function saveAdminPasscode(value) {
  try {
    sessionStorage.setItem(ADMIN_PASSCODE_KEY, value);
  } catch {
    /* storage unavailable (private mode) — session still works in memory */
  }
}

function Field({ label, htmlFor, children }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

/** @param {{ onLogin: (user: { role: 'student'|'admin', name: string, rollNo: string, semester: string, adminPasscode: string }) => void }} props */
export default function LoginGate({ onLogin }) {
  const [role, setRole] = useState('student');
  const [student, setStudent] = useState({ name: '', rollNo: '', semester: '' });
  const [passcode, setPasscode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState('');

  const loginStudent = (s) =>
    onLogin({
      role: 'student',
      name: s.name.trim(),
      rollNo: s.rollNo.trim().toUpperCase(),
      semester: s.semester.trim(),
      adminPasscode: '',
    });

  const loginAdmin = (code) => {
    saveAdminPasscode(code);
    onLogin({ role: 'admin', name: 'JNCT Admin', rollNo: '', semester: '', adminPasscode: code });
  };

  const submitStudent = (e) => {
    e.preventDefault();
    if (!student.name.trim() || !student.rollNo.trim()) {
      setError('Please enter your name and roll number.');
      return;
    }
    setError('');
    loginStudent(student);
  };

  const submitAdmin = (e) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setError('Please enter the admin passcode.');
      return;
    }
    setError('');
    loginAdmin(passcode.trim());
  };

  const switchRole = (next) => {
    setRole(next);
    setError('');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md animate-rise space-y-8">
        <header className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white">
            <GraduationCap size={22} strokeWidth={1.5} />
          </span>
          <Eyebrow index="00" className="mt-6">
            Sign in
          </Eyebrow>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[1.05] tracking-tight">
            Campus Connect
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-[15px] leading-relaxed text-muted">
            One place for answers, notices and support at {campusProfile.name}.
          </p>
        </header>

        <Card padded={false}>
          <div role="tablist" aria-label="Sign in as" className="grid grid-cols-2 gap-1 border-b border-line p-1.5">
            {ROLES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={role === id}
                onClick={() => switchRole(id)}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-lg py-2.5 text-[13px] font-semibold transition-colors',
                  role === id ? 'bg-ink text-white' : 'text-muted hover:bg-ink/5 hover:text-ink',
                )}
              >
                <Icon size={16} strokeWidth={1.5} />
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <ErrorBanner message={error} onDismiss={() => setError('')} />

            {role === 'student' ? (
              <form onSubmit={submitStudent} className="space-y-4" noValidate>
                <Field label="Full name" htmlFor="login-name">
                  <input
                    id="login-name"
                    className={inputCls}
                    value={student.name}
                    onChange={(e) => setStudent((s) => ({ ...s, name: e.target.value }))}
                    placeholder="e.g. Aarav Sharma"
                    autoComplete="name"
                  />
                </Field>
                <Field label="Roll no." htmlFor="login-roll">
                  <input
                    id="login-roll"
                    className={cn(inputCls, 'font-mono uppercase')}
                    value={student.rollNo}
                    onChange={(e) => setStudent((s) => ({ ...s, rollNo: e.target.value }))}
                    placeholder="e.g. CS23-0045"
                    autoComplete="off"
                  />
                </Field>
                <Field label="Semester / programme" htmlFor="login-sem">
                  <input
                    id="login-sem"
                    className={inputCls}
                    value={student.semester}
                    onChange={(e) => setStudent((s) => ({ ...s, semester: e.target.value }))}
                    placeholder="e.g. B.Tech CSE • 3rd Sem"
                    autoComplete="off"
                  />
                </Field>
                <Button type="submit" icon={LogIn} className="w-full">
                  Continue as student
                </Button>
                <Button
                  variant="secondary"
                  icon={Zap}
                  className="w-full"
                  onClick={() => loginStudent(DEMO_STUDENT)}
                >
                  1-Click Demo Student Login
                </Button>
                <p className="text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  Demo: {DEMO_STUDENT.name} · {DEMO_STUDENT.rollNo}
                </p>
              </form>
            ) : (
              <form onSubmit={submitAdmin} className="space-y-4" noValidate>
                <Field label="Admin passcode" htmlFor="login-code">
                  <div className="relative">
                    <input
                      id="login-code"
                      type={showCode ? 'text' : 'password'}
                      className={cn(inputCls, 'pr-11 font-mono')}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Enter passcode"
                      autoComplete="off"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode((v) => !v)}
                      aria-label={showCode ? 'Hide passcode' : 'Show passcode'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted hover:bg-ink/5 hover:text-ink"
                    >
                      {showCode ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                    </button>
                  </div>
                </Field>
                <Button type="submit" icon={LogIn} className="w-full">
                  Continue as admin
                </Button>
                <Button
                  variant="secondary"
                  icon={Zap}
                  className="w-full"
                  onClick={() => loginAdmin(DEMO_ADMIN_PASSCODE)}
                >
                  1-Click Demo Admin Login
                </Button>
                <p className="text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  Admins can publish notices and manage the ticket queue
                </p>
              </form>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
