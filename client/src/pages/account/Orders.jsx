import { useEffect, useState } from 'react';
import { Receipt } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, Badge, Skeleton } from '@/components/ui/primitives';
import { apiGet } from '@/lib/api';
import { formatDate, inr, inrPaise } from '@/lib/format';

const tone = { paid: 'success', failed: 'danger', refunded: 'warning', pending: 'muted', created: 'muted' };

export default function Orders() {
  const [orders, setOrders] = useState(null);
  useEffect(() => { apiGet('/account/orders').then(setOrders).catch(() => setOrders([])); }, []);

  if (!orders) return <Skeleton className="h-64 rounded-2xl" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Your orders</h1>
        <p className="mt-1 text-muted-foreground">Payment history and receipts.</p>
      </div>

      {orders.length === 0 ? (
        <Card className="p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Receipt className="h-7 w-7" /></span>
          <h2 className="mt-4 font-display text-lg font-bold text-foreground">No orders yet</h2>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">When you purchase a plan, your receipts appear here.</p>
          <Button to="/plans" className="mt-6">Browse plans</Button>
        </Card>
      ) : (
        <Card className="divide-y divide-border">
          {orders.map((o) => (
            <div key={o.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-foreground">{o.planName}</p>
                  <Badge tone={tone[o.status] || 'muted'} className="capitalize">{o.status}</Badge>
                  {o.physicalCard && <Badge tone="muted">+ Physical card</Badge>}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatDate(o.createdAt)} · Base {inrPaise(o.basePaise)} + GST {inrPaise(o.taxPaise)}{o.physicalCardFeePaise ? ` + Card ${inrPaise(o.physicalCardFeePaise)}` : ''}
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-lg font-bold text-foreground">{inr(o.totalRupees)}</p>
                {o.paidAt && <p className="text-xs text-success">Paid {formatDate(o.paidAt)}</p>}
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
