import { cn } from '../../lib/cn.js';

const TONES = {
  neutral: 'border-line bg-canvas text-muted',
  accent: 'border-accent/30 bg-accent-soft text-accent-strong',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  danger: 'border-red-200 bg-red-50 text-red-800',
};

export default function Badge({ tone = 'neutral', icon: Icon, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em]',
        TONES[tone],
        className,
      )}
    >
      {Icon && <Icon size={12} strokeWidth={1.5} />}
      {children}
    </span>
  );
}
