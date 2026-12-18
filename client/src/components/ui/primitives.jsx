import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { fadeUp } from '@/lib/motion';
import { Morph } from './Morph';

// ─── Section: consistent vertical rhythm + max-width container ────────────────
export function Section({ children, className, containerClassName, id }) {
  return (
    <section id={id} className={cn('py-16 sm:py-24', className)}>
      <div className={cn('container-page', containerClassName)}>{children}</div>
    </section>
  );
}

// ─── Reveal: scroll-triggered entrance, reduced-motion safe ───────────────────
export function Reveal({ children, variants = fadeUp, className, delay = 0, as = 'div' }) {
  const reduce = useReducedMotion();
  const M = motion[as] || motion.div;
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <M
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-80px' }}
      transition={{ delay }}
    >
      {children}
    </M>
  );
}

// ─── Eyebrow ──────────────────────────────────────────────────────────────────
export function Eyebrow({ children, className }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-accent', className)}>
      <span className="h-px w-6 bg-gradient-to-r from-accent/0 to-accent" />
      {children}
    </span>
  );
}

// ─── SectionHeading ───────────────────────────────────────────────────────────
export function SectionHeading({ eyebrow, title, subtitle, center, className }) {
  return (
    <div className={cn('max-w-2xl', center && 'mx-auto text-center', className)}>
      {eyebrow && <Reveal><Eyebrow className={center && 'justify-center'}><Morph>{eyebrow}</Morph></Eyebrow></Reveal>}
      <Reveal delay={0.05}>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl"><Morph>{title}</Morph></h2>
      </Reveal>
      {subtitle && (
        <Reveal delay={0.1}>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg"><Morph>{subtitle}</Morph></p>
        </Reveal>
      )}
    </div>
  );
}

// ─── Badge / Pill ─────────────────────────────────────────────────────────────
const badgeTones = {
  primary: 'bg-primary/10 text-primary',
  gold: 'bg-gold/15 text-amber-700',
  success: 'bg-success/12 text-success',
  warning: 'bg-warning/15 text-amber-700',
  danger: 'bg-danger/10 text-danger',
  muted: 'bg-muted text-muted-foreground',
};
export function Badge({ children, tone = 'primary', className }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', badgeTones[tone], className)}>
      {children}
    </span>
  );
}

// ─── Chip (filter pill) — reads well in light & dark ─────────────────────────
export function chipClass(active) {
  return cn(
    'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all duration-200',
    active
      ? 'border-primary/40 bg-primary/10 text-primary shadow-sm'
      : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-primary'
  );
}

export function Chip({ active, children, className, as: As = 'button', ...props }) {
  return (
    <As className={cn(chipClass(active), className)} {...props}>{children}</As>
  );
}

// ─── Card surface ─────────────────────────────────────────────────────────────
export function Card({ children, className, hover, ...props }) {
  return (
    <div className={cn('rounded-2xl border border-border bg-card shadow-card', hover && 'transition-all duration-300 hover:-translate-y-1 hover:shadow-lift', className)} {...props}>
      {children}
    </div>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ className }) {
  return (
    <svg className={cn('h-5 w-5 animate-spin text-primary', className)} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
    </svg>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
export function Skeleton({ className }) {
  return <div className={cn('skeleton rounded-lg', className)} />;
}
