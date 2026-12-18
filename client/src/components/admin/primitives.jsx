import { Link } from 'react-router-dom';
import { AlertTriangle, ChevronLeft, ChevronRight, ChevronRight as ArrowIcon, Inbox } from 'lucide-react';
import { Badge, Card, Skeleton } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/form';
import { cn } from '@/lib/utils';

// ─── PageHeader: h1 + subtitle + optional right-side actions ───────────────────
export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

// ─── StatTile: icon chip + uppercase label + big value ─────────────────────────
const tileTones = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/12 text-success',
  danger: 'bg-danger/10 text-danger',
  gold: 'bg-gold/15 text-amber-600',
  warning: 'bg-warning/15 text-amber-600',
  muted: 'bg-muted text-muted-foreground',
};
export function StatTile({ icon: Icon, label, value, tone = 'primary', hint, className, to }) {
  const body = (
    <>
      <div className="flex items-center gap-3">
        {Icon && (
          <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl', tileTones[tone])}>
            <Icon className="h-5 w-5" />
          </span>
        )}
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="mt-0.5 truncate font-display text-2xl font-bold text-foreground">{value}</p>
        </div>
        {to && <ArrowIcon className="ml-auto h-4 w-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />}
      </div>
      {hint && <p className="mt-3 text-xs text-muted-foreground">{hint}</p>}
    </>
  );

  if (to) {
    return (
      <Link to={to} className="group block">
        <Card className={cn('p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift', className)}>{body}</Card>
      </Link>
    );
  }
  return <Card className={cn('p-5', className)}>{body}</Card>;
}

// ─── StatusBadge: maps any status string to a Badge tone ───────────────────────
const statusTones = {
  active: 'success',
  paid: 'success',
  handled: 'success',
  completed: 'success',
  captured: 'success',
  new: 'warning',
  pending: 'warning',
  processing: 'warning',
  created: 'muted',
  deactivated: 'danger',
  failed: 'danger',
  cancelled: 'danger',
  canceled: 'danger',
  expired: 'muted',
  refunded: 'muted',
  admin: 'gold',
  member: 'muted',
};
export function statusTone(status) {
  return statusTones[String(status || '').toLowerCase()] || 'muted';
}
export function StatusBadge({ status, className }) {
  if (!status) return <span className="text-muted-foreground">—</span>;
  const s = String(status);
  const label = s.charAt(0).toUpperCase() + s.slice(1);
  return <Badge tone={statusTone(s)} className={cn('capitalize', className)}>{label}</Badge>;
}

// ─── EmptyState: friendly "nothing here" message ───────────────────────────────
export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', message, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 px-6 py-16 text-center', className)}>
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="h-7 w-7" />
      </span>
      <div>
        <p className="font-display text-base font-semibold text-foreground">{title}</p>
        {message && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{message}</p>}
      </div>
      {action}
    </div>
  );
}

// ─── ErrorState: load failure with a retry ─────────────────────────────────────
export function ErrorState({ message = 'Something went wrong', onRetry, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 px-6 py-16 text-center', className)}>
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-danger/10 text-danger">
        <AlertTriangle className="h-7 w-7" />
      </span>
      <div>
        <p className="font-display text-base font-semibold text-foreground">Couldn&apos;t load this</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{message}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

// ─── TableSkeleton: shimmer rows while a table loads ───────────────────────────
export function TableSkeleton({ rows = 6, cols = 5, className }) {
  return (
    <div className={cn('space-y-3 p-4', className)}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-4">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className={cn('h-7 flex-1', c === 0 && 'max-w-[36%]')} />
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── Pagination: rows-per-page + prev / next with page indicator ───────────────
const PAGE_SIZES = [10, 15, 25, 50];
export function Pagination({ page, pages = 1, total, onPage, pageSize, onPageSize, pageSizeOptions = PAGE_SIZES, className }) {
  const showPager = pages > 1;
  if (!showPager && !onPageSize) return null;
  return (
    <div className={cn('flex flex-col items-center justify-between gap-3 sm:flex-row', className)}>
      <div className="flex items-center gap-3">
        {onPageSize && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Rows</span>
            <Select
              value={String(pageSize)}
              onChange={(e) => onPageSize(Number(e.target.value))}
              className="h-9 w-[4.75rem] pr-2 text-sm"
              aria-label="Rows per page"
            >
              {pageSizeOptions.map((n) => <option key={n} value={n}>{n}</option>)}
            </Select>
          </div>
        )}
        {typeof total === 'number' && (
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{total}</span> total
          </p>
        )}
      </div>
      {showPager && (
        <div className="flex items-center gap-3">
          <p className="hidden text-sm text-muted-foreground sm:block">
            Page <span className="font-semibold text-foreground">{page}</span> of {pages}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
              <ChevronLeft className="h-4 w-4" /> Prev
            </Button>
            <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
