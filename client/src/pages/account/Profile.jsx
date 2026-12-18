import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, Skeleton } from '@/components/ui/primitives';
import { Field, Input, Select, DateField } from '@/components/ui/form';
import { apiGet, apiPatch, apiError } from '@/lib/api';
import { useAuth } from '@/lib/auth.jsx';

const _now = new Date();
const MAX_DOB = new Date(_now.getFullYear() - 18, _now.getMonth(), _now.getDate()).toISOString().slice(0, 10);
const MIN_DOB = new Date(_now.getFullYear() - 100, _now.getMonth(), _now.getDate()).toISOString().slice(0, 10);

export default function Profile() {
  const { refreshMember } = useAuth();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiGet('/account/overview').then((d) => {
      const m = d.member;
      setForm({ name: m.name || '', email: m.email || '', mobile: m.mobile || '', dob: m.dob ? m.dob.slice(0, 10) : '', gender: m.gender || '', city: m.city || '', address: m.address || '' });
    });
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiPatch('/account/profile', { name: form.name, dob: form.dob, gender: form.gender, city: form.city, address: form.address });
      await refreshMember();
      toast.success('Profile updated');
    } catch (err) { toast.error(apiError(err)); } finally { setSaving(false); }
  };

  if (!form) return <Skeleton className="h-96 rounded-2xl" />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Your profile</h1>
        <p className="mt-1 text-muted-foreground">Manage your personal details.</p>
      </div>

      <Card className="p-6">
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" className="sm:col-span-2"><Input value={form.name} onChange={set('name')} /></Field>
          <Field label="Email" hint="Contact support to change your email"><Input value={form.email} disabled /></Field>
          <Field label="Mobile" hint="Contact support to change your mobile"><Input value={form.mobile} disabled /></Field>
          <Field label="Date of birth"><DateField min={MIN_DOB} max={MAX_DOB} value={form.dob} onChange={set('dob')} placeholder="Select date of birth" /></Field>
          <Field label="Gender"><Select value={form.gender} onChange={set('gender')}><option value="">Prefer not to say</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></Select></Field>
          <Field label="City"><Input value={form.city} onChange={set('city')} placeholder="e.g. Mathura" /></Field>
          <Field label="Address"><Input value={form.address} onChange={set('address')} placeholder="Your address" /></Field>
          <div className="sm:col-span-2"><Button type="submit" loading={saving}><Save className="h-4 w-4" /> Save changes</Button></div>
        </form>
      </Card>

      <p className="text-center text-xs text-muted-foreground">We never collect your Aadhaar. Your data is protected under our <a href="/privacy" className="underline">Privacy Policy</a>.</p>
    </div>
  );
}
