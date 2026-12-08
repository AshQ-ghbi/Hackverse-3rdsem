import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  ChevronDown,
  CircleCheck,
  Clock,
  FileText,
  ImagePlus,
  ListChecks,
  Megaphone,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { compressImage } from '../lib/image.js';
import { cn } from '../lib/cn.js';
import { daysUntil, formatDate, toText } from '../lib/format.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorBanner from '../components/ui/ErrorBanner.jsx';
import Eyebrow from '../components/ui/Eyebrow.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';

const CATEGORIES = ['Scholarship', 'Examination', 'Event', 'Library', 'Administration', 'Placement'];

const inputCls =
  'w-full rounded-lg border border-line bg-card px-3.5 py-2.5 text-sm placeholder:text-muted/70 focus:border-ink focus:outline-none';

const asList = (v) => {
  if (Array.isArray(v)) return v.map(toText).filter(Boolean);
  const t = toText(v);
  return t ? [t] : [];
};

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */

function DeadlineBadge({ deadline }) {
  if (!deadline) return null;
  const days = daysUntil(deadline);
  if (days === null) return <Badge icon={Clock}>Due {String(deadline)}</Badge>;
  if (days < 0) return <Badge tone="danger" icon={Clock}>Closed {formatDate(deadline)}</Badge>;
  if (days === 0) return <Badge tone="danger" icon={Clock}>Due today</Badge>;
  if (days <= 7) {
    return (
      <Badge tone="warning" icon={Clock}>
        Due {formatDate(deadline)} · {days}d left
      </Badge>
    );
  }
  return (
    <Badge icon={Clock}>
      Due {formatDate(deadline)} · {days}d left
    </Badge>
  );
}

function InfoCard({ icon: Icon, label, children, className }) {
  return (
    <Card className={cn('animate-rise', className)}>
      <div className="flex items-center gap-2.5">
        <Icon size={16} strokeWidth={1.5} className="text-accent" />
        <Eyebrow>{label}</Eyebrow>
      </div>
      <div className="mt-3 text-sm leading-relaxed text-ink">{children}</div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Notice board                                                        */
/* ------------------------------------------------------------------ */

function NoticeCard({ notice, expanded, onToggle, onAnalyze, analyzing }) {
  return (
    <Card padded={false} className={cn('transition-colors', expanded && 'border-ink')}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full items-start gap-4 p-5 text-left"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">{notice.category}</Badge>
            {notice.date && (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {formatDate(notice.date)}
              </span>
            )}
          </div>
          <h3 className="mt-2.5 text-[15px] font-semibold leading-snug">{notice.title}</h3>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <DeadlineBadge deadline={notice.deadline} />
            {notice.targetAudience && (
              <Badge icon={Users}>{toText(notice.targetAudience)}</Badge>
            )}
          </div>
        </div>
        <ChevronDown
          size={18}
          strokeWidth={1.5}
          className={cn('mt-1 shrink-0 text-muted transition-transform', expanded && 'rotate-180')}
        />
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-line p-5">
          <p className="whitespace-pre-line text-sm leading-relaxed text-ink">{notice.content}</p>
          <Button icon={Sparkles} loading={analyzing} onClick={() => onAnalyze(notice)}>
            Analyze with Gemini
          </Button>
        </div>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Notice-to-Action Analyzer (input)                                   */
/* ------------------------------------------------------------------ */

function AnalyzerPanel({ busy, onAnalyze }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState(null); // { base64, mimeType, previewUrl, name }
  const [compressing, setCompressing] = useState(false);
  const [localError, setLocalError] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef(null);

  const attach = useCallback(async (file) => {
    setLocalError('');
    setCompressing(true);
    try {
      const out = await compressImage(file);
      setImage({ ...out, name: file.name || 'Pasted screenshot' });
    } catch (err) {
      setLocalError(err.message || 'Could not process that image.');
    } finally {
      setCompressing(false);
    }
  }, []);

  // Ctrl+V anywhere on this page: grab screenshots from the clipboard
  useEffect(() => {
    const onPaste = (e) => {
      const items = Array.from(e.clipboardData?.items ?? []);
      const item = items.find((i) => i.kind === 'file' && i.type.startsWith('image/'));
      if (!item) return;
      const file = item.getAsFile();
      if (file) {
        e.preventDefault();
        attach(file);
      }
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [attach]);

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = Array.from(e.dataTransfer?.files ?? []).find((f) => f.type.startsWith('image/'));
    if (file) attach(file);
  };

  const canSubmit = (text.trim() || image) && !compressing && !busy;

  const submit = () => {
    if (!canSubmit) return;
    onAnalyze(
      { text: text.trim() || undefined, base64Image: image?.base64, mimeType: image?.mimeType },
      image ? image.name : 'Pasted text',
    );
  };

  const clear = () => {
    setText('');
    setImage(null);
    setLocalError('');
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <Card
      padded={false}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn('transition-colors', dragging && 'border-accent bg-accent-soft')}
    >
      <div className="space-y-1 p-5 pb-3">
        <Eyebrow>Notice-to-action analyzer</Eyebrow>
        <p className="text-sm leading-relaxed text-muted">
          Paste notice text, press Ctrl+V to paste a screenshot, or upload a photo of a notice.
        </p>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        placeholder="Paste the notice text here..."
        aria-label="Notice text"
        className="w-full resize-none border-y border-line bg-transparent px-5 py-4 text-sm leading-relaxed placeholder:text-muted/70 focus:outline-none"
      />

      {image && (
        <div className="flex items-center gap-3 border-b border-line px-5 py-3">
          <img
            src={image.previewUrl}
            alt="Notice preview"
            className="h-14 w-14 rounded-lg border border-line object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{image.name}</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              Compressed · ready to analyze
            </p>
          </div>
          <button
            type="button"
            onClick={() => setImage(null)}
            aria-label="Remove image"
            className="rounded-full p-1.5 text-muted hover:bg-ink/5 hover:text-ink"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
      )}

      {localError && (
        <div className="px-5 pt-4">
          <ErrorBanner message={localError} onDismiss={() => setLocalError('')} />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-1">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) attach(file);
              e.target.value = '';
            }}
          />
          <Button
            variant="secondary"
            size="sm"
            icon={ImagePlus}
            loading={compressing}
            onClick={() => fileRef.current?.click()}
          >
            Upload image
          </Button>
          {(text || image) && (
            <Button variant="ghost" size="sm" onClick={clear}>
              Clear
            </Button>
          )}
        </div>
        <Button icon={Sparkles} loading={busy} disabled={!canSubmit} onClick={submit}>
          Analyze
        </Button>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Notice-to-Action Analyzer (result)                                  */
/* ------------------------------------------------------------------ */

function AnalysisResult({ data, label }) {
  const [done, setDone] = useState(() => new Set());
  const eligibility = asList(data.eligibility);
  const docs = asList(data.requiredDocuments);
  const checklist = asList(data.actionChecklist);

  const toggle = (i) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div className="space-y-4">
      <Card className="animate-rise">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {data.category && <Badge tone="accent">{data.category}</Badge>}
            {label && <Badge>{label}</Badge>}
          </div>
          {data.modelUsed && (
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {data.modelUsed}
            </span>
          )}
        </div>
        <h3 className="mt-3 font-display text-lg font-extrabold uppercase leading-tight tracking-tight">
          {data.title}
        </h3>
      </Card>

      <InfoCard icon={FileText} label="Summary">
        <p className="whitespace-pre-line">{data.summary}</p>
      </InfoCard>

      <InfoCard icon={Users} label="Target audience">
        <p>{toText(data.targetAudience) || 'Not specified'}</p>
      </InfoCard>

      <InfoCard icon={ShieldCheck} label="Eligibility">
        {eligibility.length > 1 ? (
          <ul className="list-disc space-y-1.5 pl-5 marker:text-accent">
            {eligibility.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        ) : (
          <p>{eligibility[0] || 'Not specified'}</p>
        )}
      </InfoCard>

      <InfoCard icon={CalendarClock} label="Deadline">
        {data.deadline ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{formatDate(data.deadline)}</span>
            <DeadlineBadge deadline={data.deadline} />
          </div>
        ) : (
          <p className="text-muted">No deadline mentioned</p>
        )}
      </InfoCard>

      <InfoCard icon={FileText} label="Required documents">
        {docs.length > 0 ? (
          <ul className="space-y-2">
            {docs.map((d, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <FileText size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-muted" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">No documents required</p>
        )}
      </InfoCard>

      <InfoCard icon={ListChecks} label="Action checklist">
        {checklist.length > 0 ? (
          <>
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {done.size} / {checklist.length} done
            </p>
            <ul className="space-y-2.5">
              {checklist.map((item, i) => (
                <li key={i}>
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={done.has(i)}
                      onChange={() => toggle(i)}
                      className="mt-1 h-4 w-4 shrink-0 accent-[#EA580C]"
                    />
                    <span className={cn(done.has(i) && 'text-muted line-through')}>{item}</span>
                  </label>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-muted">No action needed</p>
        )}
      </InfoCard>
    </div>
  );
}

function AnalysisSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      {[0, 1, 2].map((i) => (
        <Card key={i} className="animate-pulse space-y-3">
          <div className="h-3 w-24 rounded bg-line" />
          <div className="h-3 w-full rounded bg-line" />
          <div className="h-3 w-4/5 rounded bg-line" />
        </Card>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Admin publish panel                                                 */
/* ------------------------------------------------------------------ */

const EMPTY_FORM = {
  title: '',
  category: 'Administration',
  content: '',
  targetAudience: '',
  date: '',
  deadline: '',
};

function AdminPublishPanel({ passcode, onPublished }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setSuccess('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      setError('Title and content are required.');
      return;
    }
    if (!passcode) {
      setError('Admin passcode missing. Please log in again.');
      return;
    }
    setError('');
    setSubmitting(true);
    const payload = {
      title: form.title.trim(),
      category: form.category,
      content: form.content.trim(),
      ...(form.targetAudience.trim() && { targetAudience: form.targetAudience.trim() }),
      ...(form.date && { date: form.date }),
      ...(form.deadline && { deadline: form.deadline }),
    };
    try {
      await api.createNotice(payload, passcode);
      setForm(EMPTY_FORM);
      setSuccess(`"${payload.title}" is now live on the notice board.`);
      onPublished();
    } catch (err) {
      setError(err.message || 'Could not publish the notice.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Megaphone size={16} strokeWidth={1.5} className="text-accent" />
          <Eyebrow>Admin · Publish notice</Eyebrow>
        </div>
        <Badge tone="accent">Admin only</Badge>
      </div>

      <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
        <ErrorBanner message={error} onDismiss={() => setError('')} />
        {success && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
          >
            <CircleCheck size={18} strokeWidth={1.5} className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="pub-title" className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              Title
            </label>
            <input id="pub-title" className={inputCls} value={form.title} onChange={set('title')} placeholder="e.g. Mid-semester exam schedule released" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pub-cat" className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              Category
            </label>
            <select id="pub-cat" className={inputCls} value={form.category} onChange={set('category')}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pub-content" className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
            Content
          </label>
          <textarea
            id="pub-content"
            rows={5}
            className={cn(inputCls, 'resize-y leading-relaxed')}
            value={form.content}
            onChange={set('content')}
            placeholder="Full notice text..."
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="pub-aud" className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              Target audience (optional)
            </label>
            <input id="pub-aud" className={inputCls} value={form.targetAudience} onChange={set('targetAudience')} placeholder="e.g. All B.Tech students" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pub-date" className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              Date (optional)
            </label>
            <input id="pub-date" type="date" className={inputCls} value={form.date} onChange={set('date')} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="pub-deadline" className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              Deadline (optional)
            </label>
            <input id="pub-deadline" type="date" className={inputCls} value={form.deadline} onChange={set('deadline')} />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" icon={Send} loading={submitting}>
            Publish notice
          </Button>
        </div>
      </form>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

/** @param {{ user: object, params?: { category?: string, q?: string }, onNavigate: (page: string, params?: object) => void }} props */
export default function NoticesPage({ user, params }) {
  const isAdmin = user?.role === 'admin';

  const [category, setCategory] = useState(params?.category ?? '');
  const [query, setQuery] = useState(params?.q ?? '');
  const [debouncedQ, setDebouncedQ] = useState(params?.q ?? '');
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [expandedId, setExpandedId] = useState(null);

  const [analysis, setAnalysis] = useState(null); // { data, label }
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState('');
  const analyzerRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api
      .getNotices({ category, q: debouncedQ })
      .then((res) => {
        if (!cancelled) setNotices(Array.isArray(res?.notices) ? res.notices : []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load notices.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [category, debouncedQ, refreshKey]);

  const sorted = useMemo(
    () => [...notices].sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0)),
    [notices],
  );

  async function runAnalysis(payload, label) {
    if (analyzing) return;
    setAnalyzing(true);
    setAnalyzeError('');
    setAnalysis(null);
    if (window.innerWidth < 1024) {
      analyzerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    try {
      const data = await api.analyzeNotice(payload);
      setAnalysis({ data, label });
    } catch (err) {
      setAnalyzeError(err.message || 'Could not analyze that notice.');
    } finally {
      setAnalyzing(false);
    }
  }

  const analyzeNotice = (notice) =>
    runAnalysis({ text: `${notice.title}\n\n${notice.content}` }, notice.title);

  const handlePublished = () => {
    setCategory('');
    setQuery('');
    setDebouncedQ('');
    setRefreshKey((k) => k + 1);
  };

  return (
    <section className="mx-auto w-full max-w-6xl animate-rise">
      <PageHeader
        index="02"
        eyebrow="Notices"
        title="Notice intelligence"
        description="Browse official circulars, then turn any notice or screenshot into a clear checklist of what to do and by when."
      />

      <div className="mt-10 grid gap-8 lg:grid-cols-5 lg:items-start">
        {/* LEFT: notice board */}
        <div className="space-y-4 lg:col-span-3">
          <div className="flex items-center justify-between">
            <Eyebrow>Notice board</Eyebrow>
            {!loading && (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {sorted.length} {sorted.length === 1 ? 'notice' : 'notices'}
              </span>
            )}
          </div>

          <div className="relative">
            <Search
              size={16}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notices..."
              aria-label="Search notices"
              className={cn(inputCls, 'pl-10')}
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {['', ...CATEGORIES].map((c) => (
              <button
                key={c || 'all'}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                  category === c
                    ? 'border-ink bg-ink text-white'
                    : 'border-line bg-card text-muted hover:border-ink hover:text-ink',
                )}
              >
                {c || 'All'}
              </button>
            ))}
          </div>

          {error && <ErrorBanner message={error} onRetry={() => setRefreshKey((k) => k + 1)} />}

          {loading ? (
            <div className="flex justify-center py-12">
              <Spinner label="Loading notices" />
            </div>
          ) : (
            !error &&
            (sorted.length === 0 ? (
              <EmptyState
                icon={Megaphone}
                title="No notices found"
                description="Try a different search term or category."
                action={
                  (category || query) && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setCategory('');
                        setQuery('');
                      }}
                    >
                      Clear filters
                    </Button>
                  )
                }
              />
            ) : (
              <ul className="space-y-3">
                {sorted.map((n) => (
                  <li key={n.id}>
                    <NoticeCard
                      notice={n}
                      expanded={expandedId === n.id}
                      onToggle={() => setExpandedId((cur) => (cur === n.id ? null : n.id))}
                      onAnalyze={analyzeNotice}
                      analyzing={analyzing}
                    />
                  </li>
                ))}
              </ul>
            ))
          )}
        </div>

        {/* RIGHT: analyzer */}
        <div ref={analyzerRef} className="scroll-mt-24 space-y-4 lg:col-span-2">
          <AnalyzerPanel busy={analyzing} onAnalyze={runAnalysis} />
          {analyzeError && (
            <ErrorBanner message={analyzeError} onDismiss={() => setAnalyzeError('')} />
          )}
          {analyzing && <AnalysisSkeleton />}
          {analysis && <AnalysisResult key={analysis.data.title + analysis.label} data={analysis.data} label={analysis.label} />}
        </div>
      </div>

      {isAdmin && (
        <div className="mt-12">
          <AdminPublishPanel passcode={user.adminPasscode} onPublished={handlePublished} />
        </div>
      )}
    </section>
  );
}
