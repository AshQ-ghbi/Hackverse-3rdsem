import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn.js';

const VARIANTS = {
  primary: 'border border-accent bg-accent text-white hover:border-accent-strong hover:bg-accent-strong',
  secondary: 'border border-line bg-card text-ink hover:border-ink',
  ghost: 'border border-transparent bg-transparent text-muted hover:bg-ink/5 hover:text-ink',
};
const SIZES = {
  sm: 'h-8 gap-1.5 px-3 text-xs',
  md: 'h-10 gap-2 px-4 text-sm',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  loading = false,
  disabled = false,
  href,
  external = false,
  type = 'button',
  className,
  children,
  ...rest
}) {
  const classes = cn(
    'inline-flex items-center justify-center rounded-full font-semibold tracking-wide transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
  const content = (
    <>
      {loading ? (
        <Loader2 size={16} strokeWidth={1.5} className="animate-spin" />
      ) : Icon ? (
        <Icon size={16} strokeWidth={1.5} />
      ) : null}
      {children}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        {content}
      </a>
    );
  }
  return (
    <button type={type} disabled={disabled || loading} className={classes} {...rest}>
      {content}
    </button>
  );
}
