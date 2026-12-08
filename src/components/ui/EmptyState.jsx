import { Inbox } from 'lucide-react';
import { cn } from '../../lib/cn.js';

export default function EmptyState({ icon: Icon = Inbox, title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-xl border border-dashed border-line bg-card px-6 py-12 text-center',
        className,
      )}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-canvas text-muted">
        <Icon size={18} strokeWidth={1.5} />
      </span>
      <h3 className="mt-4 font-display text-sm font-bold uppercase tracking-wide">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
