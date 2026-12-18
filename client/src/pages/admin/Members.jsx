import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Search, Users, Trash2, AlertTriangle, UserPlus } from 'lucide-react';
import { Card, Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/form';
import { Modal } from '@/components/admin/Modal';
import AddMemberCard from '@/components/admin/AddMemberCard';
import { PageHeader, StatusBadge, EmptyState, ErrorState, TableSkeleton, Pagination } from '@/components/admin/primitives';
import { DateRangeFilter } from '@/components/admin/DateRangeFilter';
import { apiGet, apiDelete, apiError } from '@/lib/api';
import { formatDate } from '@/lib/format';

const KYC = {
  submitted: { tone: 'warning', label: 'Submitted' },
  approved: { tone: 'success', label: 'Approved' },
  rejected: { tone: 'danger', label: 'Rejected' },
  none: { tone: 'muted', label: 'Not started' },
};

export default function Members() {
  const [qInput, setQInput] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [kyc, setKyc] = useState('');
  const [range, setRange] = useState({ from: '', to: '' });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [nonce, setNonce] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [delTarget, setDelTarget] = useState(null); // member pending deletion
  const [deleting, setDeleting] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [selected, setSelected] = useState(() => new Set()); // ids checked for bulk delete
  const [bulkOpen, setBulkOpen] = useState(false);

  async function confirmDelete() {
    if (!delTarget) return;
    setDeleting(true);
    try {
      await apiDelete(`/admin/members/${delTarget.id}`);
      toast.success('Member deleted');
      setDelTarget(null);
      setNonce((n) => n + 1); // refresh the list
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setDeleting(false);
    }
  }

  async function confirmBulkDelete() {
    const ids = [...selected];
    if (!ids.length) return;
    setDeleting(true);
    try {
      await Promise.all(ids.map((id) => apiDelete(`/admin/members/${id}`)));
      toast.success(`${ids.length} member${ids.length > 1 ? 's' : ''} deleted`);
      setSelected(new Set());
      setBulkOpen(false);
      setNonce((n) => n + 1);
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setDeleting(false);
    }
  }

  // Debounce the search box → resets to page 1 on a new query.
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(qInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [qInput]);

  useEffect(() => {
    let alive = true;
    setData(null);
    setError('');
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (status) params.set('status', status);
    if (kyc) params.set('kyc', kyc);
    if (range.from) params.set('from', range.from);
    if (range.to) params.set('to', range.to);
    params.set('page', String(page));
    params.set('limit', String(limit));
    apiGet(`/admin/members?${params.toString()}`)
      .then((res) => { if (alive) setData(res); })
      .catch((err) => { if (alive) setError(apiError(err)); });
    return () => { alive = false; };
  }, [q, status, kyc, range.from, range.to, page, limit, nonce]);

  const members = data?.members ?? [];
  // Bulk selection — admins can't be deleted, so they're never selectable.
  const selectable = members.filter((m) => m.role !== 'admin');
  const toggleOne = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const allChecked = selectable.length > 0 && selectable.every((m) => selected.has(m.id));
  const toggleAll = () => setSelected((s) => {
    const n = new Set(s);
    if (allChecked) selectable.forEach((m) => n.delete(m.id));
    else selectable.forEach((m) => n.add(m.id));
    return n;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader title="Members" subtitle="Search, filter and manage member accounts." />
        <Button onClick={() => setAddOpen(true)}><UserPlus className="h-4 w-4" /> Add member &amp; card</Button>
      </div>

      <AddMemberCard open={addOpen} onClose={() => setAddOpen(false)} onCreated={() => setNonce((n) => n + 1)} />

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <Input
            icon={Search}
            placeholder="Search by name, email, mobile or card no.…"
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            aria-label="Search members"
          />
        </div>
        <Select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="sm:w-44"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="deactivated">Deactivated</option>
        </Select>
        <Select
          value={kyc}
          onChange={(e) => { setKyc(e.target.value); setPage(1); }}
          className="sm:w-52"
          aria-label="Filter by KYC status"
        >
          <option value="">All KYC</option>
          <option value="submitted">KYC: awaiting review</option>
          <option value="approved">KYC: approved</option>
          <option value="rejected">KYC: rejected</option>
          <option value="none">KYC: not started</option>
        </Select>
        <DateRangeFilter onChange={(r) => { setRange(r); setPage(1); }} />
      </div>

      {selected.size > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-danger/30 bg-danger/[0.06] px-4 py-2.5">
          <span className="text-sm font-medium text-foreground">{selected.size} selected</span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>Clear</Button>
            <Button variant="danger" size="sm" onClick={() => setBulkOpen(true)}><Trash2 className="h-3.5 w-3.5" /> Delete selected</Button>
          </div>
        </div>
      )}

      <Card className="overflow-hidden">
        {error ? (
          <ErrorState message={error} onRetry={() => setNonce((n) => n + 1)} />
        ) : !data ? (
          <TableSkeleton rows={8} cols={6} />
        ) : members.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No members found"
            message={q || status ? 'Try a different search term or filter.' : 'Members will appear here once people sign up.'}
          />
        ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-5 py-3"><input type="checkbox" checked={allChecked} onChange={toggleAll} aria-label="Select all" className="h-4 w-4 accent-[hsl(var(--primary))]" /></th>
                    <th className="px-5 py-3 font-semibold">Name</th>
                    <th className="px-5 py-3 font-semibold">Email</th>
                    <th className="px-5 py-3 font-semibold">Mobile</th>
                    <th className="px-5 py-3 font-semibold">KYC</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Joined</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.id} className={`border-t border-border transition-colors hover:bg-muted/40 ${selected.has(m.id) ? 'bg-primary/[0.04]' : ''}`}>
                      <td className="px-5 py-3">
                        {m.role !== 'admin' && <input type="checkbox" checked={selected.has(m.id)} onChange={() => toggleOne(m.id)} aria-label={`Select ${m.name}`} className="h-4 w-4 accent-[hsl(var(--primary))]" />}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">{m.name || '—'}</span>
                          {m.role === 'admin' && <Badge tone="gold">Admin</Badge>}
                          {m.providers?.google && <Badge tone="muted">Google</Badge>}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">{m.email || '—'}</td>
                      <td className="px-5 py-3 text-muted-foreground">{m.mobile || '—'}</td>
                      <td className="px-5 py-3">
                        <Badge tone={(KYC[m.kyc?.status] || KYC.none).tone}>{(KYC[m.kyc?.status] || KYC.none).label}</Badge>
                      </td>
                      <td className="px-5 py-3"><StatusBadge status={m.status} /></td>
                      <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">{formatDate(m.createdAt)}</td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button to={`/admin/members/${m.id}`} variant="soft" size="sm">View</Button>
                          {m.role !== 'admin' && (
                            <button
                              onClick={() => setDelTarget(m)}
                              title="Delete member"
                              aria-label={`Delete ${m.name || 'member'}`}
                              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        )}
      </Card>

      {data && members.length > 0 && (
        <Pagination
          className="px-1"
          page={data.page} pages={data.pages} total={data.total} onPage={setPage}
          pageSize={limit} onPageSize={(n) => { setLimit(n); setPage(1); }}
        />
      )}

      {/* Delete confirmation */}
      <Modal open={!!delTarget} onClose={() => (deleting ? null : setDelTarget(null))} title="Delete member?">
        <div className="flex items-start gap-3 rounded-xl border border-danger/25 bg-danger/[0.06] p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
          <p className="text-sm text-foreground">
            This permanently deletes <span className="font-semibold">{delTarget?.name || delTarget?.email}</span> and all their data — orders, membership and card.
            <span className="font-semibold"> This cannot be undone.</span>
          </p>
        </div>
        <div className="mt-5 flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={() => setDelTarget(null)} disabled={deleting}>Cancel</Button>
          <Button variant="danger" onClick={confirmDelete} loading={deleting}>Delete member</Button>
        </div>
      </Modal>

      <Modal open={bulkOpen} onClose={() => (deleting ? null : setBulkOpen(false))} title={`Delete ${selected.size} member${selected.size > 1 ? 's' : ''}?`}>
        <div className="flex items-start gap-3 rounded-xl border border-danger/25 bg-danger/[0.06] p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
          <p className="text-sm text-foreground">
            This permanently deletes <span className="font-semibold">{selected.size} member{selected.size > 1 ? 's' : ''}</span> and all their data — orders, memberships and cards.
            <span className="font-semibold"> This cannot be undone.</span>
          </p>
        </div>
        <div className="mt-5 flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={() => setBulkOpen(false)} disabled={deleting}>Cancel</Button>
          <Button variant="danger" onClick={confirmBulkDelete} loading={deleting}>Delete {selected.size}</Button>
        </div>
      </Modal>
    </div>
  );
}
