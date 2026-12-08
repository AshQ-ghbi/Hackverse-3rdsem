import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Loader2, RotateCcw } from 'lucide-react';
import { campusProfile, quickSamplePrompts } from '../data/jnctKnowledge.js';
import { api } from '../lib/api.js';
import { cn } from '../lib/cn.js';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import ErrorBanner from '../components/ui/ErrorBanner.jsx';
import Eyebrow from '../components/ui/Eyebrow.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import ResultPanel from '../components/assistant/ResultPanel.jsx';

const LANGS = [
  { id: 'en', label: 'EN' },
  { id: 'hi', label: 'HI' },
];

const PLACEHOLDERS = {
  en: 'Ask about scholarships, exams, fees, library or placements...',
  hi: 'छात्रवृत्ति, परीक्षा, शुल्क या पुस्तकालय के बारे में पूछें...',
};

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function ResultSkeleton() {
  return (
    <Card className="animate-pulse space-y-5" aria-busy="true">
      <div className="flex gap-2">
        <div className="h-6 w-24 rounded-full bg-line" />
        <div className="h-6 w-20 rounded-full bg-line" />
      </div>
      <div className="space-y-2.5">
        <div className="h-3 w-full rounded bg-line" />
        <div className="h-3 w-11/12 rounded bg-line" />
        <div className="h-3 w-4/5 rounded bg-line" />
      </div>
      <div className="h-20 rounded-lg bg-line/60" />
    </Card>
  );
}

/** @param {{ onNavigate: (page: string, params?: object) => void }} props */
export default function AssistantPage({ onNavigate }) {
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('en');
  const [turns, setTurns] = useState([]); // { id, question, result, error, pending }
  const [activeId, setActiveId] = useState(null);
  const resultRef = useRef(null);

  const split = turns.length > 0;
  const busy = turns.some((t) => t.pending);
  const active = turns.find((t) => t.id === activeId) ?? null;

  useEffect(() => {
    if (activeId && window.innerWidth < 1024) {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeId]);

  const patchTurn = (id, patch) =>
    setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const buildHistory = (count) =>
    turns
      .slice(0, count)
      .filter((t) => t.result)
      .flatMap((t) => [
        { role: 'user', text: t.question },
        { role: 'assistant', text: t.result.answer },
      ])
      .slice(-8);

  async function ask(text, retryId = null) {
    const message = text.trim();
    if (!message || busy) return;

    const index = retryId ? turns.findIndex((t) => t.id === retryId) : turns.length;
    const history = buildHistory(index);
    const id = retryId ?? newId();

    if (retryId) {
      patchTurn(id, { pending: true, error: null, result: null });
    } else {
      setTurns((prev) => [...prev, { id, question: message, result: null, error: null, pending: true }]);
      setInput('');
    }
    setActiveId(id);

    try {
      const result = await api.chat({ message, language, history });
      patchTurn(id, { result, pending: false });
    } catch (err) {
      patchTurn(id, { error: err.message || 'Something went wrong.', pending: false });
    }
  }

  const reset = () => {
    setTurns([]);
    setActiveId(null);
    setInput('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      ask(input);
    }
  };

  return (
    <section
      className={cn(
        'mx-auto w-full transition-[max-width] duration-500 ease-out',
        split ? 'max-w-6xl' : 'max-w-2xl pt-6 sm:pt-12',
      )}
    >
      <div className={cn('grid gap-8', split && 'lg:grid-cols-5 lg:items-start')}>
        {/* LEFT: header + composer + thread */}
        <div className={cn('space-y-6', split && 'lg:sticky lg:top-24 lg:col-span-2')}>
          <PageHeader
            index="01"
            eyebrow="Live Assistant"
            title={split ? 'Campus assistant' : 'Ask anything about campus'}
            description={
              split
                ? undefined
                : `Grounded answers on departments, deadlines and procedures at ${campusProfile.name}.`
            }
            align={split ? 'left' : 'center'}
            compact={split}
          />

          <Card padded={false} className="focus-within:border-ink">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              rows={split ? 3 : 4}
              maxLength={1000}
              placeholder={PLACEHOLDERS[language]}
              aria-label="Your question"
              className="w-full resize-none rounded-t-xl bg-transparent p-4 text-[15px] leading-relaxed placeholder:text-muted/70 focus:outline-none"
            />
            <div className="flex items-center justify-between gap-3 border-t border-line px-3 py-2.5">
              <div
                role="group"
                aria-label="Response language"
                className="flex rounded-full border border-line bg-canvas p-0.5"
              >
                {LANGS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLanguage(l.id)}
                    aria-pressed={language === l.id}
                    className={cn(
                      'rounded-full px-3 py-1 font-mono text-[11px] font-medium tracking-[0.14em] transition-colors',
                      language === l.id ? 'bg-ink text-white' : 'text-muted hover:text-ink',
                    )}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <Button
                icon={ArrowUp}
                loading={busy}
                disabled={!input.trim()}
                onClick={() => ask(input)}
              >
                Ask
              </Button>
            </div>
          </Card>

          {!split && (
            <div className="space-y-3">
              <Eyebrow className="text-center">Try asking</Eyebrow>
              <div className="flex flex-wrap justify-center gap-2">
                {quickSamplePrompts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    title={p.prompt}
                    disabled={busy}
                    onClick={() => ask(p.prompt)}
                    className="flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-2 text-sm transition-colors hover:border-ink disabled:opacity-50"
                  >
                    <span>{p.label}</span>
                    {p.category && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        {p.category}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {split && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Eyebrow>Thread</Eyebrow>
                <Button variant="ghost" size="sm" icon={RotateCcw} onClick={reset} disabled={busy}>
                  New
                </Button>
              </div>
              <ul className="space-y-1">
                {turns.map((t, i) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => setActiveId(t.id)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors',
                        t.id === activeId ? 'border-ink bg-card' : 'border-transparent hover:bg-ink/5',
                      )}
                    >
                      <span className="pt-0.5 font-mono text-[11px] text-muted">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="line-clamp-2 flex-1">{t.question}</span>
                      {t.pending && (
                        <Loader2 size={16} strokeWidth={1.5} className="mt-0.5 animate-spin text-muted" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* RIGHT: result */}
        {split && (
          <div ref={resultRef} className="scroll-mt-24 lg:col-span-3">
            {active?.pending && <ResultSkeleton />}
            {active?.error && (
              <ErrorBanner message={active.error} onRetry={() => ask(active.question, active.id)} />
            )}
            {active?.result && (
              <ResultPanel
                key={active.id}
                result={active.result}
                question={active.question}
                onNavigate={onNavigate}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
