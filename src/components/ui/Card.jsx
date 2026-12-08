import { cn } from '../../lib/cn.js';

export default function Card({ padded = true, className, children, ...rest }) {
  return (
    <div
      className={cn('rounded-xl border border-line bg-card', padded && 'p-5 sm:p-6', className)}
      {...rest}
    >
      {children}
    </div>
  );
}
