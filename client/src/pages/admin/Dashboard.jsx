import { useCallback, useEffect, useState } from 'react';
import {
  Users, UserCheck, UserX, CreditCard, IndianRupee, Building2, MailQuestion,
  ArrowRight, BarChart3, Layers,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, Skeleton } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { PageHeader, StatTile, EmptyState, ErrorState } from '@/components/admin/primitives';
import { TrendChart } from '@/components/admin/Charts';
import { apiGet, apiError } from '@/lib/api';
import { inr } from '@/lib/format';
import { cn } from '@/lib/utils';

const QUICK_ACTIONS = [
  { to: '/admin/members', label: 'Manage members', icon: Users },
  { to: '/admin/enquiries', label: 'Review enquiries', icon: MailQuestion },
  { to: '/admin/partners', label: 'Manage partners', icon: Building2 },
  { to: '/admin/plans', label: 'Edit plans', icon: Layers },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    setStats(null);
    apiGet('/admin/stats')
      .then(setStats)
      .catch((err) => setError(apiError(err)));
  }, []);

  useEffect(() => { load(); }, [load]);

  const tiles = stats && [
    { label: 'Total members', value: stats.totalMembers ?? 0, icon: Users, tone: 'primary', to: '/admin/members' },
    { label: 'Active', value: stats.activeMembers ?? 0, icon: UserCheck, tone: 'success', to: '/admin/members' },
    { label: 'Deactivated', value: stats.deactivatedMembers ?? 0, icon: UserX, tone: 'danger', to: '/admin/members' },
    { label: 'Paid orders', value: stats.paidOrders ?? 0, icon: CreditCard, tone: 'primary', to: '/admin/orders' },
    { label: 'Revenue', value: inr(stats.revenueRupees ?? 0), icon: IndianRupee, tone: 'gold', to: '/admin/orders' },
    { label: 'Partners', value: stats.partners ?? 0, icon: Building2, tone: 'primary', to: '/admin/partners' },
    { label: 'New enquiries', value: stats.newEnquiries ?? 0, icon: MailQuestion, tone: 'warning', to: '/admin/enquiries' },
  ];

  const byPlan = stats?.membersByPlan ?? [];
  const maxPlan = Math.max(1, ...byPlan.map((p) => p.count || 0));

  const signupsSeries = stats?.signupsSeries ?? [];
  const revenueSeries = stats?.revenueSeries ?? [];
  const signups30 = signupsSeries.reduce((s, d) => s + (d.count || 0), 0);
  const revenue30 = revenueSeries.reduce((s, d) => s + (d.amount || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="Overview of members, revenue and activity across Arogya Bachat." />

      {error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : !stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 7 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Skeleton className="h-64 rounded-2xl lg:col-span-2" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        </>
      ) : (
        <>
          {/* Stat tiles — clickable, jump to the section */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tiles.map((t) => (
              <StatTile key={t.label} icon={t.icon} label={t.label} value={t.value} tone={t.tone} to={t.to} />
            ))}
          </div>

          {/* Trend charts — last 30 days · click to open the section */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Link to="/admin/members" className="group block">
              <Card className="p-6 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">New members</p>
                    <p className="mt-0.5 font-display text-2xl font-bold text-foreground">{signups30}</p>
                  </div>
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">Last 30 days</span>
                </div>
                <TrendChart data={signupsSeries} yKey="count" colorVar="--primary" height={170} />
              </Card>
            </Link>

            <Link to="/admin/orders" className="group block">
              <Card className="p-6 transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-lift">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Revenue</p>
                    <p className="mt-0.5 font-display text-2xl font-bold text-foreground">{inr(revenue30)}</p>
                  </div>
                  <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">Last 30 days</span>
                </div>
                <TrendChart data={revenueSeries} yKey="amount" colorVar="--accent" height={170} money />
              </Card>
            </Link>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {/* Members by plan */}
            <Card className="p-6 lg:col-span-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                <h2 className="font-display text-lg font-bold text-foreground">Members by plan</h2>
              </div>
              {byPlan.length === 0 ? (
                <EmptyState title="No memberships yet" message="Plan distribution will appear once members subscribe." className="py-10" />
              ) : (
                <ul className="mt-5 space-y-4">
                  {byPlan.map((p) => (
                    <li key={p.plan}>
                      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                        <span className="font-medium text-foreground">{p.plan || 'Unassigned'}</span>
                        <span className="font-semibold text-muted-foreground">{p.count}</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                          style={{ width: `${Math.max(4, ((p.count || 0) / maxPlan) * 100)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Quick actions */}
            <Card className="p-6">
              <h2 className="font-display text-lg font-bold text-foreground">Quick actions</h2>
              <p className="mt-1 text-sm text-muted-foreground">Jump straight to a section.</p>
              <div className="mt-5 flex flex-col gap-2.5">
                {QUICK_ACTIONS.map((a) => (
                  <Button key={a.to} to={a.to} variant="outline" className={cn('w-full justify-between')}>
                    <span className="flex items-center gap-2"><a.icon className="h-4 w-4" /> {a.label}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
