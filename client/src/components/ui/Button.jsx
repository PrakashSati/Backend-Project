import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const variants = {
  primary:
    'btn-shine bg-gradient-to-br from-primary via-[hsl(188_72%_43%)] to-accent text-white ring-1 ring-inset ring-white/20 shadow-[0_6px_22px_-6px_hsl(var(--primary)/0.55)] hover:-translate-y-0.5 hover:shadow-[0_12px_34px_-6px_hsl(var(--accent)/0.6)] active:translate-y-0 active:scale-[.97]',
  gradient:
    'btn-shine bg-gradient-to-br from-primary via-[hsl(190_70%_44%)] to-accent text-white ring-1 ring-inset ring-white/20 shadow-[0_6px_22px_-6px_hsl(var(--primary)/0.55)] hover:-translate-y-0.5 hover:shadow-[0_12px_34px_-6px_hsl(var(--accent)/0.6)] active:translate-y-0 active:scale-[.97]',
  gold:
    'btn-shine bg-gradient-to-br from-gold to-amber-500 text-gold-foreground shadow-[0_6px_20px_-6px_hsl(var(--gold)/0.6)] hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-6px_hsl(var(--gold)/0.7)] active:scale-[.97]',
  outline:
    'border border-border bg-white/50 text-foreground backdrop-blur-md hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/[0.06] hover:text-primary hover:shadow-[0_8px_24px_-8px_hsl(var(--primary)/0.4)] active:translate-y-0 dark:bg-white/[0.06] dark:border-white/10 dark:hover:bg-white/[0.1]',
  ghost: 'text-foreground hover:bg-muted active:scale-[.98]',
  soft: 'bg-primary/10 text-primary ring-1 ring-inset ring-primary/10 hover:bg-primary/15 hover:shadow-[0_6px_20px_-8px_hsl(var(--primary)/0.45)] active:scale-[.98]',
  danger: 'bg-danger text-white shadow-[0_6px_18px_-6px_hsl(var(--danger)/0.55)] hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 active:scale-[.97]',
  white:
    'btn-shine bg-white text-primary shadow-[0_8px_26px_-6px_rgba(0,0,0,0.28)] hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-6px_rgba(0,0,0,0.4)] active:translate-y-0 active:scale-[.97]',
  glass:
    'btn-shine border border-white/25 bg-white/10 text-white backdrop-blur-md shadow-[0_6px_24px_-8px_rgba(0,0,0,0.4)] hover:-translate-y-0.5 hover:bg-white/20 hover:border-white/40 active:translate-y-0 active:scale-[.97]',
};

const sizes = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-6 text-sm',
  lg: 'h-13 px-8 text-base py-3.5',
  icon: 'h-10 w-10',
};

export const Button = forwardRef(function Button(
  { as, to, href, variant = 'primary', size = 'md', className, loading, disabled, children, ...props },
  ref
) {
  const classes = cn(
    'group relative inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition-all duration-300 ease-out focus-visible:outline-none disabled:opacity-60 disabled:pointer-events-none whitespace-nowrap',
    variants[variant],
    sizes[size],
    className
  );

  if (to) return <Link to={to} className={classes} ref={ref} {...props}>{children}</Link>;
  if (href) return <a href={href} className={classes} ref={ref} {...props}>{children}</a>;

  return (
    <button ref={ref} className={classes} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
});

export default Button;
