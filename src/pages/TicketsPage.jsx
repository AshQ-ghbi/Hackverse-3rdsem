import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CircleCheck,
  Clock,
  LifeBuoy,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Send,
} from 'lucide-react';
import { campusProfile, departments } from '../data/jnctKnowledge.js';
import { api } from '../lib/api.js';
import { cn } from '../lib/cn.js';
import { contactText, extractPhone, formatDate, toText } from '../lib/format.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorBanner from '../components/ui/ErrorBanner.jsx';
import Eyebrow from '../components/ui/Eyebrow.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';

const STATUSES = ['Open', 'In Progress', 'Resolved'];
const STATUS_TONE = { Open: 'warning', 'In Progress': 'accent', Resolved: 'success' };
const CONTACT_LABELS = {
  office: 'Main office',
  admission: 'Admission',
  trainingAndPlacement: 'Training & Placement',
};

const inputCls =
  'w-full rounded-lg border border-line bg-card px-3.5 py-2.5 text-sm placeholder:text-muted/70 focus:border-ink focus:outline-none read-only:bg-canvas read-only:text-muted';

const priorityTone = (p) => {
  const v = String(p || '').toLowerCase();
  if (/high|urgent|critical/.test(v)) return 'danger';
  if (/med/.test(v)) return 'warning';
  return 'neutral';
};

const byNewest = (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);

const labelCls = 'font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted';

/* ------------------------------------------------------------------ */
/* Ticket pieces                                                       */
/* ------------------------------------------------------------------ */

function StatusStepper({ status }) {
  const idx = STATUSES.indexOf(status);
  return (
    <ol className="flex items-center gap-2" aria-label={`Status: ${status}`}>
      {STATUSES.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            className={cn(
              'h-2 w-2 rounded-full border',
              i <= idx ? 'border-accent bg-accent' : 'border-line bg-card',
            )}
          />
          <span
            className={cn(
              'font-mono text-[10px] uppercase tracking-[0.12em]',
              i === idx ? 'font-semibold text-ink' : 'text-muted',
            )}
          >
            {s}
          </span>
          {i < STATUSES.length - 1 && <span className="h-px w-4 bg-line" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}

function TicketCard({ ticket, admin, updating, onStatus }) {
  return (
    <Card className="animate-rise space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            #{String(ticket.id).slice(-8)}
          </p>
          <h3 className="mt-1 text-[15px] font-semibold leading-snug">{ticket.title}</h3>
        </div>
        <Badge tone={STATUS_TONE[ticket.status] ?? 'neutral'}>{ticket.status}</Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {ticket.priority && <Badge tone={priorityTone(ticket.priority)}>{ticket.priority} priority</Badge>}
        {ticket.category && <Badge>{ticket.category}</Badge>}
        {ticket.assignedDepartment && (
          <Badge icon={Building2}>{toText(ticket.assignedDepartment)}</Badge>
        )}
      </div>

      {ticket.summary && <p className="text-sm leading-relaxed text-muted">{ticket.summary}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          {admin && ticket.studentName ? `${ticket.studentName} · ${ticket.rollNo} · ` : ''}
          {formatDate(ticket.createdAt)}
        </p>
        {!admin && <StatusStepper status={ticket.status} />}
      </div>

      {admin && (
        <div
          role="group"
          aria-label="Update status"
          className="grid grid-cols-3 gap-1 rounded-full border border-line bg-canvas p-0.5"
        >
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              disabled={updating}
              onClick={() => onStatus(ticket.id, s)}
              aria-pressed={ticket.status === s}
              className={cn(
                'rounded-full px-2 py-1.5 text-[11px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                ticket.status === s ? 'bg-ink text-white' : 'text-muted hover:text-ink',
              )}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Support form                                                        */
/* ------------------------------------------------------------------ */

function SupportForm({ user, prefill, onCreated }) {
  const isAdmin = user.role === 'admin';
  const [description, setDescription] = useState(prefill ?? '');
  const [studentName, setStudentName] = useState(user.name ?? '');
  const [rollNo, setRollNo] = useState(user.rollNo ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null); // { ticket, modelUsed }

  useEffect(() => {
    if (prefill) setDescription(prefill);
  }, [prefill]);

  const submit = async (e) => {
    e.preventDefault();
    if (description.trim().length < 10) {
      setError('Please describe the issue in at least a sentence (10+ characters).');
      return;
    }
    if (!studentName.trim() || !rollNo.trim()) {
      setError('Student name and roll number are required.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.createTicket({
        description: description.trim(),
        studentName: studentName.trim(),
        rollNo: rollNo.trim().toUpperCase(),
      });
      setCreated(res);
      setDescription('');
      onCreated(res.ticket);
    } catch (err) {
      setError(err.message || 'Could not submit your ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center gap-2.5">
          <LifeBuoy size={16} strokeWidth={1.5} className="text-accent" />
          <Eyebrow>{isAdmin ? 'Log a ticket for a student' : 'Student support desk'}</Eyebrow>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Describe the problem in your own words. Gemini classifies it and routes it to the right
          department.
        </p>

        <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
          <ErrorBanner message={error} onDismiss={() => setError('')} />

          <div className="space-y-1.5">
            <label htmlFor="tk-desc" className={labelCls}>
              What do you need help with?
            </label>
            <textarea
              id="tk-desc"
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. My scholarship amount has not been credited since last month..."
              className={cn(inputCls, 'resize-y leading-relaxed')}
            />
            {prefill && (
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                Pre-filled from your assistant question
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="tk-name" className={labelCls}>
                Student name
              </label>
              <input
                id="tk-name"
                className={inputCls}
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                readOnly={!isAdmin}
                placeholder="Full name"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="tk-roll" className={labelCls}>
                Roll no.
              </label>
              <input
                id="tk-roll"
                className={cn(inputCls, 'font-mono uppercase')}
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                readOnly={!isAdmin}
                placeholder="e.g. CS23-0045"
              />
            </div>
          </div>

          <Button type="submit" icon={Send} loading={submitting} className="w-full">
            Submit ticket
          </Button>
        </form>
      </Card>

      {created?.ticket && (
        <Card className="animate-rise space-y-3 border-emerald-200 bg-emerald-50/50">
          <div className="flex items-center gap-2.5 text-emerald-800">
            <CircleCheck size={18} strokeWidth={1.5} />
            <p className="text-sm font-semibold">Ticket filed and routed</p>
          </div>
          <p className="text-[15px] font-semibold leading-snug">{created.ticket.title}</p>
          <div className="flex flex-wrap items-center gap-2">
            {created.ticket.priority && (
              <Badge tone={priorityTone(created.ticket.priority)}>{created.ticket.priority} priority</Badge>
            )}
            {created.ticket.category && <Badge>{created.ticket.category}</Badge>}
            {created.ticket.assignedDepartment && (
              <Badge icon={Building2}>{toText(created.ticket.assignedDepartment)}</Badge>
            )}
          </div>
          {created.modelUsed && (
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              Classified by {created.modelUsed}
            </p>
          )}
        </Card>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Student tracker / Admin queue                                       */
/* ------------------------------------------------------------------ */

function TicketTracker({ tickets, loading, error, onRefresh }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Eyebrow>Your tickets</Eyebrow>
        <Button variant="ghost" size="sm" icon={RefreshCw} onClick={onRefresh} disabled={loading}>
          Refresh
        </Button>
      </div>
      {error && <ErrorBanner message={error} onRetry={onRefresh} />}
      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner label="Loading tickets" />
        </div>
      ) : (
        !error &&
        (tickets.length === 0 ? (
          <EmptyState
            icon={LifeBuoy}
            title="No tickets yet"
            description="Tickets you raise will appear here with live status updates."
          />
        ) : (
          <ul className="space-y-3">
            {tickets.map((t) => (
              <li key={t.id}>
                <TicketCard ticket={t} admin={false} />
              </li>
            ))}
          </ul>
        ))
      )}
    </div>
  );
}

function AdminQueue({ tickets, loading, error, onRefresh, onStatus, updatingId, actionError, clearActionError }) {
  const [filter, setFilter] = useState('All');

  const counts = useMemo(
    () => ({
      Total: tickets.length,
      Open: tickets.filter((t) => t.status === 'Open').length,
      'In Progress': tickets.filter((t) => t.status === 'In Progress').length,
      Resolved: tickets.filter((t) => t.status === 'Resolved').length,
    }),
    [tickets],
  );

  const visible = filter === 'All' ? tickets : tickets.filter((t) => t.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Eyebrow>Admin · Ticket queue</Eyebrow>
        <Button variant="ghost" size="sm" icon={RefreshCw} onClick={onRefresh} disabled={loading}>
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Object.entries(counts).map(([label, value]) => (
          <Card key={label} className="!p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{label}</p>
            <p className="mt-1.5 font-display text-3xl font-extrabold tracking-tight">{value}</p>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {['All', ...STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            aria-pressed={filter === s}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
              filter === s
                ? 'border-ink bg-ink text-white'
                : 'border-line bg-card text-muted hover:border-ink hover:text-ink',
            )}
          >
            {s}
          </button>
        ))}
      </div>

      <ErrorBanner message={actionError} onDismiss={clearActionError} />
      {error && <ErrorBanner message={error} onRetry={onRefresh} />}

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner label="Loading queue" />
        </div>
      ) : (
        !error &&
        (visible.length === 0 ? (
          <EmptyState
            icon={LifeBuoy}
            title="Queue is clear"
            description={filter === 'All' ? 'No tickets have been raised yet.' : `No tickets are ${filter}.`}
          />
        ) : (
          <ul className="space-y-3">
            {visible.map((t) => (
              <li key={t.id}>
                <TicketCard ticket={t} admin updating={updatingId === t.id} onStatus={onStatus} />
              </li>
            ))}
          </ul>
        ))
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Department directory                                                */
/* ------------------------------------------------------------------ */

function DirectoryPanel() {
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return departments;
    return departments.filter((d) =>
      [d.name, d.location, d.officeHours, contactText(d.contact), ...(d.services ?? []).map(toText)]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(needle),
    );
  }, [q]);

  const contacts = Object.entries(campusProfile.contacts ?? {})
    .map(([key, value]) => [CONTACT_LABELS[key] ?? key, contactText(value)])
    .filter(([, value]) => value);
  const address = [campusProfile.address, campusProfile.city, campusProfile.pincode].filter(Boolean).join(', ');

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <Eyebrow>{campusProfile.shortName} campus</Eyebrow>
        <h3 className="font-display text-lg font-extrabold uppercase leading-tight tracking-tight">
          {campusProfile.name}
        </h3>
        <dl className="space-y-2 text-sm text-muted">
          {address && (
            <div className="flex items-start gap-2.5">
              <MapPin size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
              <dd>{address}</dd>
            </div>
          )}
          {campusProfile.officeHours && (
            <div className="flex items-start gap-2.5">
              <Clock size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
              <dd>{toText(campusProfile.officeHours)}</dd>
            </div>
          )}
          {contacts.map(([label, value]) => (
            <div key={label} className="flex items-start gap-2.5">
              <Phone size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
              <dd>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em]">{label}: </span>
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <div className="relative">
        <Search
          size={16}
          strokeWidth={1.5}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search departments, services, locations..."
          aria-label="Search departments"
          className={cn(inputCls, 'pl-10')}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No departments match"
          description="Try a different keyword, such as 'fees', 'library' or 'exam'."
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {filtered.map((d) => {
            const contact = contactText(d.contact);
            const phone = extractPhone(contact);
            return (
              <li key={d.id}>
                <Card className="h-full space-y-4">
                  <div className="flex items-center gap-2.5">
                    <Building2 size={18} strokeWidth={1.5} className="text-accent" />
                    <h3 className="font-display text-sm font-bold uppercase tracking-wide">{d.name}</h3>
                  </div>
                  <dl className="space-y-2 text-sm text-muted">
                    {d.location && (
                      <div className="flex items-start gap-2.5">
                        <MapPin size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
                        <dd>{d.location}</dd>
                      </div>
                    )}
                    {d.officeHours && (
                      <div className="flex items-start gap-2.5">
                        <Clock size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
                        <dd>{toText(d.officeHours)}</dd>
                      </div>
                    )}
                    {contact && (
                      <div className="flex items-start gap-2.5">
                        <Phone size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
                        <dd>
                          {phone ? (
                            <a
                              href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                              className="underline decoration-line underline-offset-2 hover:text-ink"
                            >
                              {contact}
                            </a>
                          ) : (
                            contact
                          )}
                        </dd>
                      </div>
                    )}
                  </dl>
                  {d.services?.length > 0 && (
                    <div className="border-t border-line pt-4">
                      <p className={labelCls}>Services</p>
                      <ul className="mt-2.5 flex flex-wrap gap-2">
                        {d.services.map((s, i) => (
                          <li key={i}>
                            <Badge>{toText(s)}</Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

/** @param {{ user: object, params?: { prefill?: string }, onNavigate: (page: string, params?: object) => void }} props */
export default function TicketsPage({ user, params }) {
  const isAdmin = user?.role === 'admin';

  const [tab, setTab] = useState('desk'); // 'desk' | 'directory'
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [updatingId, setUpdatingId] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    const request = isAdmin
      ? api.getTickets({}, user.adminPasscode)
      : api.getTickets({ rollNo: user.rollNo });
    request
      .then((res) => {
        if (!cancelled) setTickets(Array.isArray(res?.tickets) ? res.tickets : []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load tickets.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin, user.rollNo, user.adminPasscode, refreshKey]);

  const sorted = useMemo(() => [...tickets].sort(byNewest), [tickets]);

  const handleCreated = (ticket) => {
    if (!ticket) return;
    setTickets((prev) => [ticket, ...prev.filter((t) => t.id !== ticket.id)]);
  };

  async function changeStatus(id, status) {
    const current = tickets.find((t) => t.id === id);
    if (!current || current.status === status || updatingId) return;
    setUpdatingId(id);
    setActionError('');
    try {
      const res = await api.updateTicket({ id, status }, user.adminPasscode);
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...res.ticket } : t)));
    } catch (err) {
      setActionError(err.message || 'Could not update the ticket status.');
    } finally {
      setUpdatingId(null);
    }
  }

  const refresh = () => setRefreshKey((k) => k + 1);

  return (
    <section className="mx-auto w-full max-w-6xl animate-rise">
      <PageHeader
        index="03"
        eyebrow="Tickets & Support"
        title="Navigator & support"
        description="Raise a request, track it to resolution, and find the right department, office hours and contact in seconds."
      />

      <div
        role="tablist"
        aria-label="Support sections"
        className="mt-8 inline-flex rounded-full border border-line bg-card p-1"
      >
        {[
          { id: 'desk', label: isAdmin ? 'Ticket queue' : 'Support desk' },
          { id: 'directory', label: 'Department directory' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-full px-4 py-2 text-[13px] font-semibold transition-colors',
              tab === t.id ? 'bg-ink text-white' : 'text-muted hover:text-ink',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Both panels stay mounted so form drafts survive tab switches */}
      <div className={cn('mt-8', tab !== 'desk' && 'hidden')}>
        <div className="grid gap-8 lg:grid-cols-5 lg:items-start">
          <div className="lg:col-span-2">
            <SupportForm user={user} prefill={params?.prefill} onCreated={handleCreated} />
          </div>
          <div className="lg:col-span-3">
            {isAdmin ? (
              <AdminQueue
                tickets={sorted}
                loading={loading}
                error={error}
                onRefresh={refresh}
                onStatus={changeStatus}
                updatingId={updatingId}
                actionError={actionError}
                clearActionError={() => setActionError('')}
              />
            ) : (
              <TicketTracker tickets={sorted} loading={loading} error={error} onRefresh={refresh} />
            )}
          </div>
        </div>
      </div>

      <div className={cn('mt-8', tab !== 'directory' && 'hidden')}>
        <DirectoryPanel />
      </div>
    </section>
  );
}
