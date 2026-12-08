import Eyebrow from './Eyebrow.jsx';
import { cn } from '../../lib/cn.js';

export default function PageHeader({
  index,
  eyebrow,
  title,
  description,
  align = 'left',
  compact = false,
  className,
}) {
  return (
    <header className={cn(align === 'center' && 'text-center', className)}>
      <Eyebrow index={index}>{eyebrow}</Eyebrow>
      <h1
        className={cn(
          'mt-3 font-display font-extrabold uppercase leading-[1.05] tracking-tight text-ink',
          compact ? 'text-2xl sm:text-3xl' : 'text-4xl sm:text-5xl',
        )}
      >
        {title}
      </h1>
      {description && (
        <p
          className={cn(
            'mt-4 text-[15px] leading-relaxed text-muted',
            align === 'center' && 'mx-auto max-w-xl',
          )}
        >
          {description}
        </p>
      )}
    </header>
  );
}
