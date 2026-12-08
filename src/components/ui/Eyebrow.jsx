import { cn } from '../../lib/cn.js';

// Renders e.g. "01. LIVE ASSISTANT" (index optional)
export default function Eyebrow({ index, className, children }) {
  return (
    <p
      className={cn(
        'font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-accent',
        className,
      )}
    >
      {index ? `${index}. ` : ''}
      {children}
    </p>
  );
}
