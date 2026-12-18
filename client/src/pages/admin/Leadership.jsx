import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, ImagePlus, Users2, X } from 'lucide-react';
import { Card } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { Modal } from '@/components/admin/Modal';
import { PageHeader, EmptyState, ErrorState } from '@/components/admin/primitives';
import { api, apiGet, apiDelete, apiError } from '@/lib/api';
import { initials } from '@/lib/format';

const EMPTY = { name: '', role: 'Director', blurb: '', bio: '', order: 0, active: true };

export default function Leadership() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [nonce, setNonce] = useState(0);
  const [editing, setEditing] = useState(null); // null | {} (new) | leader

  const load = useCallback(() => {
    setData(null); setError('');
    apiGet('/admin/leaders').then(setData).catch((e) => setError(apiError(e)));
  }, []);
  useEffect(() => load(), [load, nonce]);

  async function del(l) {
    if (!window.confirm(`Delete "${l.name}"? This cannot be undone.`)) return;
    try {
      await apiDelete(`/admin/leaders/${l.id}`);
      toast.success('Leader removed');
      setNonce((n) => n + 1);
    } catch (e) { toast.error(apiError(e)); }
  }

  const leaders = data?.leaders ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="Leadership" subtitle="The team shown on the About page — fully editable, with photos.">
        <Button onClick={() => setEditing({})}><Plus className="h-4 w-4" /> New leader</Button>
      </PageHeader>

      {error ? (
        <Card><ErrorState message={error} onRetry={() => setNonce((n) => n + 1)} /></Card>
      ) : !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Card key={i} className="h-48 animate-pulse" />)}</div>
      ) : leaders.length === 0 ? (
        <Card>
          <EmptyState icon={Users2} title="No leaders yet" message="Add your directors / team members — they'll appear on the About page."
            action={<Button onClick={() => setEditing({})}><Plus className="h-4 w-4" /> New leader</Button>} />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {leaders.map((l) => (
            <Card key={l.id} className="p-5">
              <div className="flex items-center gap-3">
                {l.image ? (
                  <img src={l.image} alt={l.name} className="h-14 w-14 rounded-2xl object-cover ring-2 ring-primary/10" />
                ) : (
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent font-display font-bold text-white">{initials(l.name)}</span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{l.name}</p>
                  <p className="text-sm text-primary">{l.role || '—'}</p>
                </div>
              </div>
              {l.blurb && <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{l.blurb}</p>}
              <div className="mt-4 flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditing(l)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
                <button onClick={() => del(l)} title="Delete" className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
                {!l.active && <span className="ml-auto text-xs text-muted-foreground">Hidden</span>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <LeaderFormModal open={!!editing} leader={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); setNonce((n) => n + 1); }} />
    </div>
  );
}

function LeaderFormModal({ open, leader, onClose, onSaved }) {
  const editingExisting = leader && leader.id;
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [removeImage, setRemoveImage] = useState(false); // clear the saved photo on save
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(editingExisting ? { name: leader.name || '', role: leader.role || '', blurb: leader.blurb || '', bio: leader.bio || '', order: leader.order || 0, active: leader.active !== false } : EMPTY);
    setFile(null);
    setPreview(editingExisting ? leader.image : null);
    setRemoveImage(false);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onFile = (e) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    setRemoveImage(false);
    if (f) setPreview(URL.createObjectURL(f));
  };

  // Remove the photo — clears a just-picked file, and flags a saved photo for
  // deletion on the server (an initials badge then shows instead).
  const clearImage = () => {
    setFile(null);
    setPreview(null);
    setRemoveImage(Boolean(editingExisting && leader.image));
  };

  async function save() {
    if (!form.name.trim()) return toast.error('Enter a name');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('role', form.role.trim());
      fd.append('blurb', form.blurb.trim());
      fd.append('bio', form.bio.trim());
      fd.append('order', String(form.order || 0));
      fd.append('active', String(form.active));
      if (file) fd.append('image', file);
      else if (removeImage) fd.append('removeImage', 'true');
      if (editingExisting) await api.patch(`/admin/leaders/${leader.id}`, fd);
      else await api.post('/admin/leaders', fd);
      toast.success(editingExisting ? 'Leader updated' : 'Leader added');
      onSaved();
    } catch (e) { toast.error(apiError(e)); }
    finally { setSaving(false); }
  }

  return (
    <Modal open={open} onClose={saving ? undefined : onClose} title={editingExisting ? 'Edit leader' : 'New leader'} size="lg">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 shrink-0">
            <label className="grid h-full w-full cursor-pointer place-items-center overflow-hidden rounded-2xl border border-dashed border-input bg-muted/40 hover:border-primary/50">
              {preview ? <img src={preview} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-6 w-6 text-muted-foreground" />}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onFile} />
            </label>
            {preview && (
              <button
                type="button" onClick={clearImage} title="Remove photo" aria-label="Remove photo"
                className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-danger text-white shadow-md ring-2 ring-card transition-transform hover:scale-105"
              >
                <X className="h-3.5 w-3.5" strokeWidth={3} />
              </button>
            )}
          </div>
          <div className="text-sm text-muted-foreground">
            Click the box to upload a photo (JPG/PNG/WEBP, max 6&nbsp;MB). Optional — a coloured initials badge shows if none.
            {preview && <span className="mt-1 block text-xs text-muted-foreground/80">Tap the red × to remove the photo.</span>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" required><Input value={form.name} onChange={set('name')} placeholder="Full name" /></Field>
          <Field label="Role"><Input value={form.role} onChange={set('role')} placeholder="e.g. Director" /></Field>
        </div>
        <Field label="Short line (card)"><Input value={form.blurb} onChange={set('blurb')} placeholder="One line shown on the card" /></Field>
        <Field label="Full profile (opens on 'View profile')"><Textarea value={form.bio} onChange={set('bio')} className="min-h-[120px]" placeholder="Full bio shown when the card is opened" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Order" hint="Lower shows first"><Input type="number" value={form.order} onChange={set('order')} /></Field>
          <label className="flex cursor-pointer items-center gap-2 self-end pb-3 text-sm">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} className="h-4 w-4 accent-[hsl(var(--primary))]" />
            <span className="font-medium text-foreground">Show on the website</span>
          </label>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-end gap-2">
        <Button variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
        <Button onClick={save} loading={saving}>{editingExisting ? 'Save changes' : 'Add leader'}</Button>
      </div>
    </Modal>
  );
}
