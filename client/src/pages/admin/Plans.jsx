import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Archive, Star, Layers } from 'lucide-react';
import { Card, Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { Modal } from '@/components/admin/Modal';
import { PageHeader, EmptyState, ErrorState, TableSkeleton, Pagination } from '@/components/admin/primitives';
import { DateRangeFilter } from '@/components/admin/DateRangeFilter';
import { apiGet, apiPost, apiPatch, apiDelete, apiError } from '@/lib/api';
import { inr } from '@/lib/format';
import { cn } from '@/lib/utils';

const EMPTY = {
  key: '', name: '', tagline: '', priceRupees: '', memberCap: '',
  validityDays: '', features: '', highlight: false, order: '', active: true,
};

function toForm(plan) {
  if (!plan) return { ...EMPTY };
  return {
    key: plan.key ?? '',
    name: plan.name ?? '',
    tagline: plan.tagline ?? '',
    priceRupees: plan.priceRupees ?? '',
    memberCap: plan.memberCap ?? '',
    validityDays: plan.validityDays ?? '',
    features: (plan.features ?? []).join('\n'),
    highlight: !!plan.highlight,
    order: plan.order ?? '',
    active: plan.active ?? true,
  };
}

export default function Plans() {
  const [plans, setPlans] = useState(null);
  const [error, setError] = useState('');
  const [range, setRange] = useState({ from: '', to: '' });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [editing, setEditing] = useState(null); // null = closed; {} = new; plan = edit

  const load = useCallback(() => {
    setPlans(null);
    setError('');
    const params = new URLSearchParams();
    if (range.from) params.set('from', range.from);
    if (range.to) params.set('to', range.to);
    const qs = params.toString() ? `?${params}` : '';
    apiGet(`/admin/plans${qs}`)
      .then((res) => setPlans(res ?? []))
      .catch((err) => setError(apiError(err)));
  }, [range.from, range.to]);

  useEffect(() => { load(); }, [load]);

  async function archive(plan) {
    if (!window.confirm(`Archive the "${plan.name}" plan? It will be hidden from customers but existing memberships keep working.`)) return;
    try {
      await apiDelete(`/admin/plans/${plan.id}`);
      toast.success('Plan archived');
      load();
    } catch (err) {
      toast.error(apiError(err));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Plans" subtitle="Create and manage membership plans, including archived ones.">
        <DateRangeFilter onChange={(r) => { setRange(r); setPage(1); }} />
        <Button onClick={() => setEditing({})}><Plus className="h-4 w-4" /> New plan</Button>
      </PageHeader>

      <Card className="overflow-hidden">
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : !plans ? (
          <TableSkeleton rows={4} cols={6} />
        ) : plans.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No plans yet"
            message="Create your first membership plan to get started."
            action={<Button onClick={() => setEditing({})}><Plus className="h-4 w-4" /> New plan</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3 font-semibold">Plan</th>
                  <th className="px-5 py-3 font-semibold">Price</th>
                  <th className="px-5 py-3 font-semibold">Cap</th>
                  <th className="px-5 py-3 font-semibold">Validity</th>
                  <th className="px-5 py-3 font-semibold">Order</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {plans.slice((page - 1) * limit, page * limit).map((p) => (
                  <tr key={p.id} className={cn('border-t border-border transition-colors hover:bg-muted/40', !p.active && 'opacity-60')}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{p.name}</span>
                        {p.highlight && <Badge tone="gold"><Star className="h-3 w-3 fill-current" /> Popular</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        <span className="font-mono">{p.key}</span>{p.tagline ? ` · ${p.tagline}` : ''}
                      </p>
                    </td>
                    <td className="px-5 py-3 font-semibold text-foreground">{inr(p.priceRupees ?? 0)}</td>
                    <td className="px-5 py-3 text-muted-foreground">{p.memberCap}</td>
                    <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">{p.validityDays} days</td>
                    <td className="px-5 py-3 text-muted-foreground">{p.order}</td>
                    <td className="px-5 py-3">
                      {p.active ? <Badge tone="success">Active</Badge> : <Badge tone="muted">Archived</Badge>}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => setEditing(p)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
                        {p.active && (
                          <Button variant="ghost" size="sm" className="text-danger hover:bg-danger/10" onClick={() => archive(p)}>
                            <Archive className="h-3.5 w-3.5" /> Archive
                          </Button>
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

      {plans && plans.length > 0 && (
        <Pagination
          className="px-1"
          page={page} pages={Math.max(1, Math.ceil(plans.length / limit))} total={plans.length} onPage={setPage}
          pageSize={limit} onPageSize={(n) => { setLimit(n); setPage(1); }}
        />
      )}

      <PlanFormModal
        open={editing !== null}
        plan={editing && editing.id ? editing : null}
        onClose={() => setEditing(null)}
        onSaved={() => { setEditing(null); load(); }}
      />
    </div>
  );
}

function PlanFormModal({ open, plan, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const isEdit = !!plan;

  useEffect(() => {
    if (open) setForm(toForm(plan));
  }, [open, plan]);

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
  };

  async function submit(e) {
    e.preventDefault();
    if (!form.key.trim() || !form.name.trim()) {
      toast.error('Key and name are required');
      return;
    }
    const payload = {
      key: form.key.trim(),
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      priceRupees: Number(form.priceRupees) || 0,
      memberCap: Number(form.memberCap) || 0,
      validityDays: Number(form.validityDays) || 0,
      features: form.features.split('\n').map((s) => s.trim()).filter(Boolean),
      highlight: !!form.highlight,
      order: Number(form.order) || 0,
      active: !!form.active,
    };
    setSaving(true);
    try {
      if (isEdit) await apiPatch(`/admin/plans/${plan.id}`, payload);
      else await apiPost('/admin/plans', payload);
      toast.success(isEdit ? 'Plan updated' : 'Plan created');
      onSaved();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={() => (saving ? null : onClose())} title={isEdit ? 'Edit plan' : 'New plan'} size="lg">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Key" required hint="Unique slug, e.g. family-plus">
            <Input value={form.key} onChange={set('key')} placeholder="family-plus" />
          </Field>
          <Field label="Name" required>
            <Input value={form.name} onChange={set('name')} placeholder="Family Plus" />
          </Field>
        </div>

        <Field label="Tagline">
          <Input value={form.tagline} onChange={set('tagline')} placeholder="Best for growing families" />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Price (₹)">
            <Input type="number" min="0" value={form.priceRupees} onChange={set('priceRupees')} placeholder="1999" />
          </Field>
          <Field label="Member cap">
            <Input type="number" min="0" value={form.memberCap} onChange={set('memberCap')} placeholder="4" />
          </Field>
          <Field label="Validity (days)">
            <Input type="number" min="0" value={form.validityDays} onChange={set('validityDays')} placeholder="365" />
          </Field>
        </div>

        <Field label="Features" hint="One feature per line.">
          <Textarea
            value={form.features}
            onChange={set('features')}
            placeholder={'Unlimited OPD discounts\nFree health check-up\nPriority support'}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Display order" hint="Lower numbers show first.">
            <Input type="number" value={form.order} onChange={set('order')} placeholder="1" />
          </Field>
          <div className="flex flex-col justify-end gap-2 pb-1">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground">
              <input type="checkbox" checked={form.highlight} onChange={set('highlight')} className="h-4 w-4 rounded border-input accent-primary" />
              Highlight as most popular
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground">
              <input type="checkbox" checked={form.active} onChange={set('active')} className="h-4 w-4 rounded border-input accent-primary" />
              Active (visible to customers)
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" loading={saving}>{isEdit ? 'Save changes' : 'Create plan'}</Button>
        </div>
      </form>
    </Modal>
  );
}
