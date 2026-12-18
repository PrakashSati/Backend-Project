import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Search, Plus, Pencil, Building2, Power, PowerOff, Trash2, ImagePlus, X, Tag } from 'lucide-react';
import { Card, Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea, Select } from '@/components/ui/form';
import { Modal } from '@/components/admin/Modal';
import { PageHeader, EmptyState, ErrorState, TableSkeleton, Pagination } from '@/components/admin/primitives';
import { DateRangeFilter } from '@/components/admin/DateRangeFilter';
import { api, apiGet, apiPost, apiPatch, apiDelete, apiError } from '@/lib/api';
import { STATES, districtsOf } from '@/data/indiaLocations';

const EMPTY = {
  name: '', owner: '', state: 'Uttar Pradesh', city: '', address: '',
  contact: '', discountText: '', addOns: '', active: true, comingSoon: false,
  services: [{ name: '', discount: '' }],
};

// Keep city casing consistent so the public filter + chips never fragment
// (e.g. "mathura" / "MATHURA" both become "Mathura").
const titleCity = (s) => (s || '').trim().replace(/\s+/g, ' ').toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());

function toForm(p) {
  if (!p) return { ...EMPTY, services: [{ name: '', discount: '' }] };
  const services = p.services?.length
    ? p.services.map((s) => ({ name: s.name || '', discount: s.discount || '' }))
    : p.specialties?.length
      ? p.specialties.map((n) => ({ name: n, discount: '' }))
      : [{ name: '', discount: '' }];
  return {
    name: p.name ?? '',
    owner: p.owner ?? '',
    state: p.state || 'Uttar Pradesh',
    city: p.city ?? '',
    address: p.address ?? '',
    contact: p.contact ?? '',
    discountText: p.discountText ?? '',
    addOns: p.addOns ?? '',
    active: p.active ?? true,
    comingSoon: p.comingSoon ?? false,
    services,
  };
}

export default function Partners() {
  const [qInput, setQInput] = useState('');
  const [q, setQ] = useState('');
  const [range, setRange] = useState({ from: '', to: '' });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [nonce, setNonce] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null = closed; {} = new; partner = edit
  const [selected, setSelected] = useState(() => new Set()); // ids checked for bulk delete

  useEffect(() => {
    const t = setTimeout(() => { setQ(qInput.trim()); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [qInput]);

  const load = useCallback(() => {
    let alive = true;
    setData(null);
    setError('');
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (range.from) params.set('from', range.from);
    if (range.to) params.set('to', range.to);
    params.set('page', String(page));
    params.set('limit', String(limit));
    apiGet(`/admin/partners?${params.toString()}`)
      .then((res) => { if (alive) setData(res); })
      .catch((err) => { if (alive) setError(apiError(err)); });
    return () => { alive = false; };
  }, [q, range.from, range.to, page, limit]);

  useEffect(() => load(), [load, nonce]);

  async function setActive(partner, active) {
    if (!active && !window.confirm(`Deactivate "${partner.name}"? They'll be hidden from the member network (not deleted).`)) return;
    try {
      await apiPatch(`/admin/partners/${partner._id}`, { active });
      toast.success(active ? 'Partner reactivated' : 'Partner deactivated');
      setNonce((n) => n + 1);
    } catch (err) {
      toast.error(apiError(err));
    }
  }

  // Permanent delete (single + bulk).
  async function del(partner) {
    if (!window.confirm(`Permanently delete "${partner.name}"? This cannot be undone.`)) return;
    try {
      await apiDelete(`/admin/partners/${partner._id}`);
      toast.success('Partner deleted');
      setSelected(new Set());
      setNonce((n) => n + 1);
    } catch (err) { toast.error(apiError(err)); }
  }

  async function bulkDelete() {
    const ids = [...selected];
    if (!ids.length) return;
    if (!window.confirm(`Permanently delete ${ids.length} partner${ids.length > 1 ? 's' : ''}? This cannot be undone.`)) return;
    try {
      await Promise.all(ids.map((id) => apiDelete(`/admin/partners/${id}`)));
      toast.success(`${ids.length} partner${ids.length > 1 ? 's' : ''} deleted`);
      setSelected(new Set());
      setNonce((n) => n + 1);
    } catch (err) { toast.error(apiError(err)); }
  }

  const partners = data?.partners ?? [];
  const toggleOne = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const allChecked = partners.length > 0 && partners.every((p) => selected.has(p._id));
  const toggleAll = () => setSelected((s) => {
    const n = new Set(s);
    if (allChecked) partners.forEach((p) => n.delete(p._id));
    else partners.forEach((p) => n.add(p._id));
    return n;
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Partners" subtitle="Hospitals, labs and clinics in the member network.">
        <Button onClick={() => setEditing({})}><Plus className="h-4 w-4" /> New partner</Button>
      </PageHeader>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="sm:max-w-md sm:flex-1">
          <Input
            icon={Search}
            placeholder="Search by name or city…"
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            aria-label="Search partners"
          />
        </div>
        <DateRangeFilter onChange={(r) => { setRange(r); setPage(1); }} />
      </div>

      {selected.size > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-danger/30 bg-danger/[0.06] px-4 py-2.5">
          <span className="text-sm font-medium text-foreground">{selected.size} selected</span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>Clear</Button>
            <Button variant="danger" size="sm" onClick={bulkDelete}><Trash2 className="h-3.5 w-3.5" /> Delete selected</Button>
          </div>
        </div>
      )}

      <Card className="overflow-hidden">
        {error ? (
          <ErrorState message={error} onRetry={() => setNonce((n) => n + 1)} />
        ) : !data ? (
          <TableSkeleton rows={8} cols={6} />
        ) : partners.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No partners found"
            message={q ? 'Try a different search term.' : 'Add your first network partner to get started.'}
            action={!q && <Button onClick={() => setEditing({})}><Plus className="h-4 w-4" /> New partner</Button>}
          />
        ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-5 py-3"><input type="checkbox" checked={allChecked} onChange={toggleAll} aria-label="Select all" className="h-4 w-4 accent-[hsl(var(--primary))]" /></th>
                    <th className="px-5 py-3 font-semibold">Partner</th>
                    <th className="px-5 py-3 font-semibold">City</th>
                    <th className="px-5 py-3 font-semibold">Specialties</th>
                    <th className="px-5 py-3 font-semibold">Discount</th>
                    <th className="px-5 py-3 font-semibold">Contact</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {partners.map((p) => (
                    <tr key={p._id} className={`border-t border-border transition-colors hover:bg-muted/40 ${selected.has(p._id) ? 'bg-primary/[0.04]' : ''} ${!p.active ? 'opacity-60' : ''}`}>
                      <td className="px-5 py-3"><input type="checkbox" checked={selected.has(p._id)} onChange={() => toggleOne(p._id)} aria-label={`Select ${p.name}`} className="h-4 w-4 accent-[hsl(var(--primary))]" /></td>
                      <td className="px-5 py-3">
                        <div className="font-semibold text-foreground">{p.name}</div>
                        {p.owner && <div className="text-xs text-muted-foreground">{p.owner}</div>}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">{p.city || '—'}</td>
                      <td className="px-5 py-3">
                        <div className="flex max-w-[220px] flex-wrap gap-1">
                          {(p.specialties ?? []).slice(0, 2).map((s, i) => <Badge key={i} tone="muted">{s}</Badge>)}
                          {(p.specialties?.length ?? 0) > 2 && <Badge tone="muted">+{p.specialties.length - 2}</Badge>}
                          {(p.specialties?.length ?? 0) === 0 && <span className="text-muted-foreground">—</span>}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        {p.discountText ? <span className="font-medium text-success">{p.discountText}</span> : <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">{p.contact || '—'}</td>
                      <td className="px-5 py-3">
                        {p.comingSoon ? <Badge tone="warning">Coming soon</Badge> : p.active ? <Badge tone="success">Active</Badge> : <Badge tone="muted">Inactive</Badge>}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => setEditing(p)} title="Edit" aria-label={`Edit ${p.name}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                            <Pencil className="h-4 w-4" />
                          </button>
                          {p.active ? (
                            <button onClick={() => setActive(p, false)} title="Deactivate" aria-label={`Deactivate ${p.name}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger">
                              <PowerOff className="h-4 w-4" />
                            </button>
                          ) : (
                            <button onClick={() => setActive(p, true)} title="Reactivate" aria-label={`Reactivate ${p.name}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-success/10 hover:text-success">
                              <Power className="h-4 w-4" />
                            </button>
                          )}
                          <button onClick={() => del(p)} title="Delete permanently" aria-label={`Delete ${p.name}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        )}
      </Card>

      {data && partners.length > 0 && (
        <Pagination
          className="px-1"
          page={data.page} pages={data.pages} total={data.total} onPage={setPage}
          pageSize={limit} onPageSize={(n) => { setLimit(n); setPage(1); }}
        />
      )}

      <PartnerFormModal
        open={editing !== null}
        partner={editing && editing._id ? editing : null}
        onClose={() => setEditing(null)}
        onSaved={() => { setEditing(null); setNonce((n) => n + 1); }}
      />
    </div>
  );
}

function PartnerFormModal({ open, partner, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [cityOther, setCityOther] = useState(false); // true = city typed manually (not in the dropdown)
  const [existingImages, setExistingImages] = useState([]); // URLs already on the partner
  const [newFiles, setNewFiles] = useState([]); // File objects to upload
  const [saving, setSaving] = useState(false);
  const isEdit = !!partner;

  useEffect(() => {
    if (open) {
      const f = toForm(partner);
      setForm(f);
      setCityOther(!!f.city && !districtsOf(f.state).includes(f.city));
      setExistingImages(partner?.images ? [...partner.images] : []);
      setNewFiles([]);
    }
  }, [open, partner]);

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
  };

  // Per-specialty discount rows
  const setService = (i, key) => (e) =>
    setForm((f) => ({ ...f, services: f.services.map((s, idx) => (idx === i ? { ...s, [key]: e.target.value } : s)) }));
  const addService = () => setForm((f) => ({ ...f, services: [...f.services, { name: '', discount: '' }] }));
  const removeService = (i) => setForm((f) => ({ ...f, services: f.services.filter((_, idx) => idx !== i) || [] }));

  // Images
  const onPickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    const room = 8 - (existingImages.length + newFiles.length);
    if (room <= 0) { toast.error('Up to 8 images per partner'); return; }
    setNewFiles((prev) => [...prev, ...picked.slice(0, room)]);
    e.target.value = '';
  };
  const removeExisting = (url) => setExistingImages((prev) => prev.filter((u) => u !== url));
  const removeNew = (idx) => setNewFiles((prev) => prev.filter((_, i) => i !== idx));

  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    if (!form.city.trim()) return toast.error('City is required');

    const services = form.services
      .map((s) => ({ name: s.name.trim(), discount: s.discount.trim() }))
      .filter((s) => s.name);

    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('owner', form.owner.trim());
    // Normalise custom-typed cities; dropdown picks are already canonical.
    fd.append('city', cityOther ? titleCity(form.city) : form.city.trim());
    fd.append('state', (form.state || '').trim());
    fd.append('address', form.address.trim());
    fd.append('contact', form.contact.trim());
    fd.append('discountText', form.discountText.trim());
    fd.append('addOns', form.addOns.trim());
    fd.append('active', String(!!form.active));
    fd.append('comingSoon', String(!!form.comingSoon));
    fd.append('services', JSON.stringify(services));
    if (isEdit) fd.append('existingImages', JSON.stringify(existingImages.map((u) => u.split('/').pop())));
    newFiles.forEach((file) => fd.append('images', file));

    setSaving(true);
    try {
      if (isEdit) await api.patch(`/admin/partners/${partner._id}`, fd);
      else await api.post('/admin/partners', fd);
      toast.success(isEdit ? 'Partner updated' : 'Partner added');
      onSaved();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={() => (saving ? null : onClose())} title={isEdit ? 'Edit partner' : 'New partner'} size="lg">
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" required>
            <Input value={form.name} onChange={set('name')} placeholder="Radhika Multispeciality" />
          </Field>
          <Field label="Owner / contact person">
            <Input value={form.owner} onChange={set('owner')} placeholder="Dr. R. Sharma" />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="State" required>
            <Select
              value={form.state}
              onChange={(e) => { setForm((f) => ({ ...f, state: e.target.value, city: '' })); setCityOther(false); }}
              searchable
            >
              {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </Field>
          <Field label="City / District" required>
            <Select
              value={cityOther ? '__other' : form.city}
              onChange={(e) => {
                const v = e.target.value;
                if (v === '__other') { setCityOther(true); setForm((f) => ({ ...f, city: '' })); }
                else { setCityOther(false); setForm((f) => ({ ...f, city: v })); }
              }}
              searchable
            >
              <option value="">Select city…</option>
              {districtsOf(form.state).map((d) => <option key={d} value={d}>{d}</option>)}
              <option value="__other">Other (type manually)…</option>
            </Select>
          </Field>
        </div>

        {cityOther && (
          <Field label="City / town name" required hint="Not a district? Type it here — it will be saved in a consistent format.">
            <Input value={form.city} onChange={set('city')} placeholder="e.g. Vrindavan" />
          </Field>
        )}

        <Field label="Contact number">
          <Input value={form.contact} onChange={set('contact')} placeholder="+91 98765 43210" />
        </Field>

        <Field label="Address">
          <Textarea value={form.address} onChange={set('address')} placeholder="Full address" className="min-h-[80px]" />
        </Field>

        {/* Per-specialty discounts */}
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Tag className="h-4 w-4 text-primary" /> Specialties &amp; discounts
          </div>
          <p className="mb-3 text-xs text-muted-foreground">Add every specialty this partner offers with its own discount — shown to members transparently.</p>
          <div className="space-y-2">
            {form.services.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input value={s.name} onChange={setService(i, 'name')} placeholder="Specialty (e.g. Cardiology)" className="h-11 flex-[1.4]" />
                <Input value={s.discount} onChange={setService(i, 'discount')} placeholder="Discount (e.g. 35% off)" className="h-11 flex-1" />
                <button
                  type="button" onClick={() => removeService(i)} aria-label="Remove"
                  className="grid h-11 w-10 shrink-0 place-items-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <Button type="button" variant="soft" size="sm" onClick={addService} className="mt-3">
            <Plus className="h-4 w-4" /> Add specialty
          </Button>
        </div>

        {/* Photos */}
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <ImagePlus className="h-4 w-4 text-primary" /> Photos
          </div>
          <p className="mb-3 text-xs text-muted-foreground">Upload up to 8 photos (JPG/PNG/WEBP). The first photo is used as the cover.</p>
          <div className="flex flex-wrap gap-3">
            {existingImages.map((url) => (
              <div key={url} className="group relative h-24 w-24 overflow-hidden rounded-xl border border-border">
                <img src={url} alt="" className="h-full w-full object-cover" />
                <button type="button" onClick={() => removeExisting(url)} aria-label="Remove photo"
                  className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {newFiles.map((file, i) => (
              <div key={i} className="group relative h-24 w-24 overflow-hidden rounded-xl border border-primary/40">
                <img src={URL.createObjectURL(file)} alt="" className="h-full w-full object-cover" />
                <button type="button" onClick={() => removeNew(i)} aria-label="Remove photo"
                  className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <label className="grid h-24 w-24 cursor-pointer place-items-center rounded-xl border border-dashed border-input text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary">
              <ImagePlus className="h-6 w-6" />
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={onPickFiles} />
            </label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Headline badge" hint="Optional, shown on the card, e.g. “Up to 50% off”.">
            <Input value={form.discountText} onChange={set('discountText')} placeholder="Up to 50% off" />
          </Field>
          <Field label="Add-ons" hint="Extra perks, e.g. “Free ambulance”.">
            <Input value={form.addOns} onChange={set('addOns')} placeholder="Free ambulance, ECG" />
          </Field>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2.5">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground">
            <input type="checkbox" checked={form.active} onChange={set('active')} className="h-4 w-4 rounded border-input accent-primary" />
            Active (listed in the member network)
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground">
            <input type="checkbox" checked={form.comingSoon} onChange={set('comingSoon')} className="h-4 w-4 rounded border-input accent-primary" />
            Coming soon (deal in progress — shows a “Coming soon” badge)
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" loading={saving}>{isEdit ? 'Save changes' : 'Add partner'}</Button>
        </div>
      </form>
    </Modal>
  );
}
