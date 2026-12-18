import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Users, Receipt, ArrowRight, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, Badge, Skeleton } from '@/components/ui/primitives';
import { apiGet } from '@/lib/api';
import { useAuth } from '@/lib/auth.jsx';
import { formatDate, fromNow, inr } from '@/lib/format';

const statusTone = { active: 'success', expired: 'warning', suspended: 'danger', cancelled: 'danger' };

export default function Dashboard() {
  const { member } = useAuth();
  const [data, setData] = useState(null);
  useEffect(() => { apiGet('/account/overview').then(setData).catch(() => setData({ membership: null, recentOrders: [] })); }, []);

  const m = data?.membership;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Hello, {member?.name?.split(' ')[0]} 👋</h1>
        <p className="mt-1 text-muted-foreground">Here's your membership at a glance.</p>
      </div>

      {!data ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : m ? (
        <>
          {/* Membership status */}
          <Card className="overflow-hidden">
            <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><ShieldCheck className="h-7 w-7" /></span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-foreground">{m.planName}</h2>
                    <Badge tone={statusTone[m.status] || 'muted'} className="capitalize">{m.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">Valid till {formatDate(m.validThru)} · {fromNow(m.validThru)}</p>
                </div>
              </div>
              <Button to="/account/card">View card <ArrowRight className="h-4 w-4" /></Button>
            </div>
            {m.status === 'expired' && (
              <div className="flex items-center gap-2 border-t border-amber-200 bg-amber-50 px-6 py-3 text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200"><AlertCircle className="h-4 w-4" /> Your membership has expired. Renew to keep saving.</div>
            )}
            {m.status === 'suspended' && (
              <div className="flex items-center gap-2 border-t border-red-200 bg-red-50 px-6 py-3 text-sm text-red-800 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200"><AlertCircle className="h-4 w-4" /> Your membership is suspended. Please contact support.</div>
            )}
          </Card>

          {/* Quick tiles */}
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { to: '/account/card', icon: CreditCard, label: 'Membership card', value: 'View & download' },
              { to: '/account/family', icon: Users, label: 'Family covered', value: `${m.coveredCount} of ${m.memberCap} members` },
              { to: '/account/orders', icon: Receipt, label: 'Orders', value: `${data.recentOrders.length} total` },
            ].map((t) => (
              <Link key={t.to} to={t.to}>
                <Card hover className="h-full p-5">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><t.icon className="h-5.5 w-5.5" /></span>
                  <p className="mt-3 text-xs uppercase tracking-wide text-muted-foreground">{t.label}</p>
                  <p className="mt-0.5 font-semibold text-foreground">{t.value}</p>
                </Card>
              </Link>
            ))}
          </div>
        </>
      ) : (
        // No membership yet
        <Card className="relative overflow-hidden p-8 text-center">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-2xl" />
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Sparkles className="h-7 w-7" /></span>
          <h2 className="mt-4 font-display text-xl font-bold text-foreground">You don't have a membership yet</h2>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">Choose a family plan and get your digital health card issued instantly — start saving up to 50% today.</p>
          <Button to="/plans" size="lg" className="mt-6">Choose a plan <ArrowRight className="h-4 w-4" /></Button>
        </Card>
      )}

      {/* Recent orders */}
      {data?.recentOrders?.length > 0 && (
        <div>
          <h3 className="mb-3 font-display font-bold text-foreground">Recent orders</h3>
          <Card className="divide-y divide-border">
            {data.recentOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between px-5 py-3.5">
                <div>
                  <p className="font-semibold text-foreground">{o.planName}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(o.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-foreground">{inr(o.totalRupees)}</span>
                  <Badge tone={o.status === 'paid' ? 'success' : o.status === 'failed' ? 'danger' : 'muted'} className="capitalize">{o.status}</Badge>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
}
