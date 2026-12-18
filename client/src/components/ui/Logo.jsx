import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

// Brand mark: a leaf/heartbeat motif in the brand gradient. Self-contained SVG
// so there's no dependency on the dead S3 logo the old site relied on.
export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('h-9 w-9', className)} aria-hidden="true">
      <defs>
        <linearGradient id="asg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="hsl(212 88% 52%)" />
          <stop offset="1" stopColor="hsl(218 84% 34%)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#asg)" />
      <path d="M32 15c-3.6 5.4-9 8-9 14.4C23 35 27 39 32 39s9-4 9-9.6C41 23 35.6 20.4 32 15z" fill="#fff" opacity="0.95" />
      <path d="M19 43h7l2.6-5.4 4.2 10.4 3-6.2 2 3.2H49" fill="none" stroke="hsl(150 64% 55%)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className, textClassName, to = '/' }) {
  return (
    <Link to={to} className={cn('inline-flex items-center gap-2.5', className)}>
      <img src="/img/logo-mark.png" alt="Arogya Bachat" className="h-9 w-9 shrink-0 object-contain" />
      <span className={cn('font-display text-lg font-extrabold leading-none tracking-tight text-foreground', textClassName)}>
        Arogya<span className="text-primary"> Bachat</span>
      </span>
    </Link>
  );
}

export default Logo;
