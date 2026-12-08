import { GraduationCap, LifeBuoy, LogOut, Megaphone, MessageSquareText } from 'lucide-react';
import { campusProfile } from '../../data/jnctKnowledge.js';
import { cn } from '../../lib/cn.js';
import Badge from '../ui/Badge.jsx';

export const NAV_ITEMS = [
  { id: 'assistant', label: 'Assistant', icon: MessageSquareText },
  { id: 'notices', label: 'Notices', icon: Megaphone },
  { id: 'tickets', label: 'Tickets', icon: LifeBuoy },
];

/**
 * @param {{ active: string, onNavigate: (page: string, params?: object) => void,
 *           user?: { role: 'student'|'admin', name: string } | null, onLogout?: () => void }} props
 */
export default function Navbar({ active, onNavigate, user, onLogout }) {
  const isAdmin = user?.role === 'admin';

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <nav
        aria-label="Primary"
        className="flex items-center gap-1 rounded-full border border-line bg-card/90 px-2 py-1.5 backdrop-blur"
      >
        <button
          type="button"
          onClick={() => onNavigate('assistant')}
          className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white">
            <GraduationCap size={18} strokeWidth={1.5} />
          </span>
          <span className="hidden text-left leading-tight lg:block">
            <span className="block font-display text-[13px] font-extrabold uppercase tracking-tight">
              Campus Connect
            </span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              {campusProfile.shortName}
            </span>
          </span>
        </button>

        <span className="mx-1 h-6 w-px bg-line" aria-hidden="true" />

        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            aria-current={active === id ? 'page' : undefined}
            className={cn(
              'flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors',
              active === id ? 'bg-ink text-white' : 'text-muted hover:bg-ink/5 hover:text-ink',
            )}
          >
            <Icon size={16} strokeWidth={1.5} />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}

        {user && (
          <>
            <span className="mx-1 h-6 w-px bg-line" aria-hidden="true" />
            <Badge tone={isAdmin ? 'accent' : 'neutral'} className="hidden md:inline-flex">
              {isAdmin ? 'Admin' : 'Student'}
            </Badge>
            <button
              type="button"
              onClick={onLogout}
              title="Switch role / Logout"
              aria-label="Switch role or log out"
              className="flex items-center gap-2 rounded-full px-3 py-2 text-[13px] font-semibold text-muted transition-colors hover:bg-ink/5 hover:text-ink"
            >
              <LogOut size={16} strokeWidth={1.5} />
              <span className="hidden lg:inline">Switch role</span>
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
