import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn.js';

export default function Spinner({ size = 16, label, className }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-muted', className)}>
      <Loader2 size={size} strokeWidth={1.5} className="animate-spin" />
      {label && <span className="font-mono text-[11px] uppercase tracking-[0.14em]">{label}</span>}
    </span>
  );
}
