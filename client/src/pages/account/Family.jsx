import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { UserPlus, Trash2, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, Skeleton, Badge } from '@/components/ui/primitives';
import { Field, Input, Select } from '@/components/ui/form';
import { apiGet, apiPost, apiDelete, apiError } from '@/lib/api';
import { formatDate } from '@/lib/format';

const RELATIONS = ['Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Brother', 'Sister', 'Other'];

export default function Family() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ name: '', relation: 'Spouse', dob: '', gender: 'male' });
  const [saving, setSaving] = useState(false);

  const load = () => apiGet('/account/family').then(setData).catch(() => setData({ memberCap: 0, familyMembers: [] }));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const covered = 1 + (data?.familyMembers?.length || 0);
  const full = data && covered >= data.memberCap;

  const add = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Enter a name');
    setSaving(true);
    try {
      await apiPost('/account/family', form);
      toast.success(`${form.name} added`);
      setForm({ name: '', relation: 'Spouse', dob: '', gender: 'male' });
      load();
    } catch (err) { toast.error(apiError(err)); } finally { setSaving(false); }
  };

  const remove = async (id, name) => {
    if (!window.confirm(`Remove ${name} from your plan?`)) return;
    try { await apiDelete(`/account/family/${id}`); toast.success('Removed'); load(); }
    catch (err) { toast.error(apiError(err)); }
  };

  if (!data) return <Skeleton className="h-64 rounded-2xl" />;

  if (!data.memberCap) {
    return (
      <Card className="p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Users className="h-7 w-7" /></span>
        <h2 className="mt-4 font-display text-xl font-bold text-foreground">No active membership</h2>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">Purchase a plan to start adding family members to your card.</p>
        <Button to="/plans" className="mt-6">Choose a plan</Button>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Family members</h1>
          <p className="mt-1 text-muted-foreground">Everyone covered under your membership.</p>
        </div>
        <Badge tone={full ? 'warning' : 'primary'}>{covered} of {data.memberCap} used</Badge>
      </div>

      {/* Primary + members */}
      <Card className="divide-y divide-border">
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">You</span>
            <div><p className="font-semibold text-foreground">Primary member</p><p className="text-xs text-muted-foreground">Account holder</p></div>
          </div>
        </div>
        {data.familyMembers.map((f) => (
          <div key={f._id} className="flex items-center justify-between px-5 py-4">
            <div>
              <p className="font-semibold text-foreground">{f.name}</p>
              <p className="text-xs text-muted-foreground">{f.relation}{f.dob ? ` · ${formatDate(f.dob)}` : ''}</p>
            </div>
            <button onClick={() => remove(f._id, f.name)} className="text-muted-foreground hover:text-danger" title="Remove"><Trash2 className="h-4.5 w-4.5" /></button>
          </div>
        ))}
      </Card>

      {/* Add form */}
      {full ? (
        <Card className="p-5 text-center text-sm text-muted-foreground">Your plan is full. Upgrade to add more members.</Card>
      ) : (
        <Card className="p-6">
          <h3 className="font-display font-bold text-foreground">Add a family member</h3>
          <form onSubmit={add} className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" required><Input value={form.name} onChange={set('name')} placeholder="Full name" /></Field>
            <Field label="Relation"><Select value={form.relation} onChange={set('relation')}>{RELATIONS.map((r) => <option key={r}>{r}</option>)}</Select></Field>
            <Field label="Date of birth"><Input type="date" value={form.dob} onChange={set('dob')} /></Field>
            <Field label="Gender"><Select value={form.gender} onChange={set('gender')}><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></Select></Field>
            <div className="sm:col-span-2"><Button type="submit" loading={saving}><UserPlus className="h-4 w-4" /> Add member</Button></div>
          </form>
        </Card>
      )}
    </div>
  );
}
