import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Phone, Mail, MapPin, MailQuestion, CheckCircle2, RefreshCw, Trash2 } from 'lucide-react';
import { Card, Skeleton } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/form';
import { PageHeader, StatusBadge, EmptyState, ErrorState, Pagination } from '@/components/admin/primitives';
import { DateRangeFilter } from '@/components/admin/DateRangeFilter';
import { apiGet, apiPatch, apiDelete, apiError } from '@/lib/api';
import { formatDate, initials } from '@/lib/format';

export default function Enquiries() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [range, setRange] = useState({ from: '', to: '' });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [nonce, setNonce] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [selected, setSelected] = useState(() => new Set());

  useEffect(() => {
    let alive = true;
    setData(null);
    setError('');
    const params = new URLSearchParams();
    if (filterStatus && filterStatus !== 'all') params.set('status', filterStatus);
    if (range.from) params.set('from', range.from);
    if (range.to) params.set('to', range.to);
    params.set('page', String(page));
    params.set('limit', String(limit));
    apiGet(`/admin/enquiries?${params.toString()}`)
      .then((res) => { if (alive) setData(res); })
      .catch((err) => { if (alive) setError(apiError(err)); });
    return () => { alive = false; };
  }, [filterStatus, range.from, range.to, page, limit, nonce]);

  async function toggle(enq) {
    const next = enq.status === 'handled' ? 'new' : 'handled';
    setSavingId(enq._id);
    try {
      await apiPatch(`/admin/enquiries/${enq._id}`, { status: next });
      toast.success(next === 'handled' ? 'Marked as handled' : 'Reopened as new');
      setNonce((n) => n + 1); // refetch the current page
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setSavingId(null);
    }
  }

  async function del(enq) {
    if (!window.confirm('Delete this enquiry? This cannot be undone.')) return;
    try {
      await apiDelete(`/admin/enquiries/${enq._id}`);
      toast.success('Enquiry deleted');
      setSelected(new Set());
      setNonce((n) => n + 1);
    } catch (err) { toast.error(apiError(err)); }
  }

  async function bulkDelete() {
    const ids = [...selected];
    if (!ids.length) return;
    if (!window.confirm(`Delete ${ids.length} enquir${ids.length > 1 ? 'ies' : 'y'}? This cannot be undone.`)) return;
    try {
      await Promise.all(ids.map((id) => apiDelete(`/admin/enquiries/${id}`)));
      toast.success(`${ids.length} enquir${ids.length > 1 ? 'ies' : 'y'} deleted`);
      setSelected(new Set());
      setNonce((n) => n + 1);
    } catch (err) { toast.error(apiError(err)); }
  }

  const items = data?.items ?? [];
  const toggleOne = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const allChecked = items.length > 0 && items.every((e) => selected.has(e._id));
  const toggleAll = () => setSelected((s) => {
    const n = new Set(s);
    if (allChecked) items.forEach((e) => n.delete(e._id));
    else items.forEach((e) => n.add(e._id));
    return n;
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Enquiries" subtitle="Messages submitted through the contact form.">
        <DateRangeFilter onChange={(r) => { setRange(r); setPage(1); }} />
        <Select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }} className="w-40" aria-label="Filter by status">
          <option value="all">All</option>
          <option value="new">New</option>
          <option value="handled">Handled</option>
        </Select>
      </PageHeader>

      {error ? (
        <Card><ErrorState message={error} onRetry={() => setNonce((n) => n + 1)} /></Card>
      ) : !data ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
        </div>
      ) : items.length === 0 ? (
        <Card>
          <EmptyState
            icon={MailQuestion}
            title="No enquiries"
            message={filterStatus === 'all' ? 'New messages from the contact form will show up here.' : `No ${filterStatus} enquiries right now.`}
          />
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between px-1">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
              <input type="checkbox" checked={allChecked} onChange={toggleAll} className="h-4 w-4 accent-[hsl(var(--primary))]" /> Select all
            </label>
            {selected.size > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">{selected.size} selected</span>
                <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>Clear</Button>
                <Button variant="danger" size="sm" onClick={bulkDelete}><Trash2 className="h-3.5 w-3.5" /> Delete selected</Button>
              </div>
            )}
          </div>
          <div className="space-y-4">
            {items.map((enq) => {
              const busy = savingId === enq._id;
              const handled = enq.status === 'handled';
              return (
                <Card key={enq._id} className={`p-5 ${selected.has(enq._id) ? 'ring-2 ring-primary/30' : ''}`}>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <input type="checkbox" checked={selected.has(enq._id)} onChange={() => toggleOne(enq._id)} aria-label={`Select ${enq.name || 'enquiry'}`} className="h-4 w-4 accent-[hsl(var(--primary))]" />
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                          {initials(enq.name) || '?'}
                        </span>
                        <span className="font-display font-bold text-foreground">{enq.name || 'Anonymous'}</span>
                        <StatusBadge status={enq.status} />
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                        {enq.mobile && <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {enq.mobile}</span>}
                        {enq.email && <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {enq.email}</span>}
                        {enq.city && <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {enq.city}</span>}
                      </div>

                      {enq.subject && <p className="mt-3 font-semibold text-foreground">{enq.subject}</p>}
                      {enq.message && <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{enq.message}</p>}
                    </div>

                    <div className="flex shrink-0 flex-row items-center gap-3 sm:flex-col sm:items-end">
                      <span className="text-xs text-muted-foreground">{formatDate(enq.createdAt)}</span>
                      <Button
                        variant={handled ? 'outline' : 'primary'}
                        size="sm"
                        loading={busy}
                        onClick={() => toggle(enq)}
                      >
                        {handled ? <><RefreshCw className="h-3.5 w-3.5" /> Mark new</> : <><CheckCircle2 className="h-3.5 w-3.5" /> Mark handled</>}
                      </Button>
                      <button onClick={() => del(enq)} title="Delete enquiry" aria-label="Delete enquiry" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
          <Pagination
            page={data.page} pages={data.pages} total={data.total} onPage={setPage}
            pageSize={limit} onPageSize={(n) => { setLimit(n); setPage(1); }}
          />
        </>
      )}
    </div>
  );
}
