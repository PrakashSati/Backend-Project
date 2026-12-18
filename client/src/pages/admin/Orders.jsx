import { useEffect, useState } from 'react';
import { ReceiptText, CreditCard, IndianRupee } from 'lucide-react';
import { Card } from '@/components/ui/primitives';
import { Select } from '@/components/ui/form';
import { PageHeader, StatTile, StatusBadge, EmptyState, ErrorState, TableSkeleton, Pagination } from '@/components/admin/primitives';
import { DateRangeFilter } from '@/components/admin/DateRangeFilter';
import { apiGet, apiError } from '@/lib/api';
import { inr, formatDate } from '@/lib/format';

const STATUSES = ['all', 'paid', 'pending', 'failed', 'created', 'refunded'];

export default function Orders() {
  const [status, setStatus] = useState('all');
  const [range, setRange] = useState({ from: '', to: '' });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [nonce, setNonce] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setData(null);
    setError('');
    const params = new URLSearchParams();
    if (status && status !== 'all') params.set('status', status);
    if (range.from) params.set('from', range.from);
    if (range.to) params.set('to', range.to);
    params.set('page', String(page));
    params.set('limit', String(limit));
    apiGet(`/admin/orders?${params.toString()}`)
      .then((res) => { if (alive) setData(res); })
      .catch((err) => { if (alive) setError(apiError(err)); });
    return () => { alive = false; };
  }, [status, range.from, range.to, page, limit, nonce]);

  const orders = data?.orders ?? [];
  const summary = data?.summary ?? { count: 0, paidCount: 0, paidSumRupees: 0 };

  return (
    <div className="space-y-6">
      <PageHeader title="Orders" subtitle="Payment records across all members. Read-only.">
        <DateRangeFilter onChange={(r) => { setRange(r); setPage(1); }} />
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-44" aria-label="Filter by status">
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s === 'all' ? 'All statuses' : s[0].toUpperCase() + s.slice(1)}</option>
          ))}
        </Select>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile icon={ReceiptText} label={status === 'all' ? 'Total orders' : 'Orders (filtered)'} value={data ? summary.count : '—'} tone="primary" />
        <StatTile icon={CreditCard} label="Paid orders" value={data ? summary.paidCount : '—'} tone="success" />
        <StatTile icon={IndianRupee} label="Revenue (paid)" value={data ? inr(summary.paidSumRupees) : '—'} tone="gold" />
      </div>

      <Card className="overflow-hidden">
        {error ? (
          <ErrorState message={error} onRetry={() => setNonce((n) => n + 1)} />
        ) : !data ? (
          <TableSkeleton rows={8} cols={6} />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="No orders found"
            message={status === 'all' ? 'Orders will appear here once members purchase a plan.' : `No ${status} orders.`}
          />
        ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-5 py-3 font-semibold">Member</th>
                    <th className="px-5 py-3 font-semibold">Plan</th>
                    <th className="px-5 py-3 font-semibold">Amount</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Gateway</th>
                    <th className="px-5 py-3 font-semibold">Payment ID</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-t border-border transition-colors hover:bg-muted/40">
                      <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">{formatDate(o.createdAt)}</td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-foreground">{o.member?.name || '—'}</div>
                        <div className="text-xs text-muted-foreground">{o.member?.mobile || o.member?.email || ''}</div>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">{o.planName || '—'}</td>
                      <td className="px-5 py-3 font-semibold text-foreground">{inr(o.totalRupees ?? 0)}</td>
                      <td className="px-5 py-3"><StatusBadge status={o.status} /></td>
                      <td className="px-5 py-3 capitalize text-muted-foreground">{o.gateway || '—'}</td>
                      <td className="px-5 py-3">
                        <span className="font-mono text-xs text-muted-foreground">{o.razorpayPaymentId || '—'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        )}
      </Card>

      {data && orders.length > 0 && (
        <Pagination
          className="px-1"
          page={data.page} pages={data.pages} total={data.total} onPage={setPage}
          pageSize={limit} onPageSize={(n) => { setLimit(n); setPage(1); }}
        />
      )}
    </div>
  );
}
