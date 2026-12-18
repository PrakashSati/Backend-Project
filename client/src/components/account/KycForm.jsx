import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, DateField } from '@/components/ui/form';
import { api, apiError } from '@/lib/api';
import { useAuth } from '@/lib/auth.jsx';

// Date-of-birth bounds: must be at least 18, and within a sane 100-year range.
const _now = new Date();
const MAX_DOB = new Date(_now.getFullYear() - 18, _now.getMonth(), _now.getDate()).toISOString().slice(0, 10);
const MIN_DOB = new Date(_now.getFullYear() - 100, _now.getMonth(), _now.getDate()).toISOString().slice(0, 10);

// Quick KYC collected once, before the first purchase. No ID number or document
// upload — the admin verifies and activates the card. Address is optional.
export default function KycForm({ onDone }) {
  const { member, setMember } = useAuth();
  const rejected = member?.kyc?.status === 'rejected';

  const [form, setForm] = useState({
    fullName: member?.name || '',
    mobile: member?.mobile || '',
    dob: '',
    gender: 'male',
    address: '',
    city: '',
    state: 'Uttar Pradesh',
    pincode: '',
  });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (form.fullName.trim().length < 2) e.fullName = 'Enter your full name';
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) e.mobile = 'Enter a valid 10-digit mobile number';
    if (!form.dob) {
      e.dob = 'Select your date of birth';
    } else {
      const d = new Date(form.dob);
      const age = (Date.now() - d.getTime()) / 31557600000;
      if (Number.isNaN(d.getTime()) || d.getTime() > Date.now()) e.dob = 'Date of birth cannot be in the future';
      else if (age < 18) e.dob = 'You must be at least 18 years old';
    }
    if (form.city.trim().length < 2) e.city = 'Enter your city';
    if (form.state.trim().length < 2) e.state = 'Enter your state';
    if (!/^[1-9]\d{5}$/.test(form.pincode)) e.pincode = 'Enter a valid 6-digit PIN code';
    if (!agree) e.agree = 'Please confirm the declaration';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      const { data } = await api.post('/account/kyc', fd);
      setMember(data.data.member);
      toast.success('Details saved — you can continue to payment');
      onDone?.();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-primary" />
        <h3 className="font-display font-bold text-foreground">Verify your identity</h3>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        A quick one-time step before your first purchase. Our team verifies these details and activates your card.
      </p>

      {rejected && member?.kyc?.rejectReason && (
        <div className="mt-4 rounded-xl border border-danger/25 bg-danger/[0.06] p-3 text-sm text-foreground">
          <span className="font-semibold text-danger">Previous submission was rejected:</span> {member.kyc.rejectReason}
          <span className="block text-muted-foreground">Please correct the details below and resubmit.</span>
        </div>
      )}

      <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" required error={errors.fullName}>
            <Input value={form.fullName} onChange={set('fullName')} placeholder="Rahul Verma" />
          </Field>
          <Field label="Mobile number" required error={errors.mobile} hint="Your card & WhatsApp updates are sent here">
            <Input inputMode="numeric" maxLength={10} value={form.mobile} onChange={set('mobile')} placeholder="9XXXXXXXXX" />
          </Field>
          <Field label="Date of birth" required error={errors.dob}>
            <DateField min={MIN_DOB} max={MAX_DOB} value={form.dob} onChange={set('dob')} placeholder="Select your date of birth" />
          </Field>
          <Field label="Gender" required>
            <Select value={form.gender} onChange={set('gender')}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </Select>
          </Field>
          <Field label="PIN code" required error={errors.pincode}>
            <Input inputMode="numeric" maxLength={6} value={form.pincode} onChange={set('pincode')} placeholder="281001" />
          </Field>
        </div>

        <Field label="Full address" hint="Optional" error={errors.address}>
          <Input value={form.address} onChange={set('address')} placeholder="House no, street, locality" />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="City" required error={errors.city}>
            <Input value={form.city} onChange={set('city')} placeholder="Mathura" />
          </Field>
          <Field label="State" required error={errors.state}>
            <Input value={form.state} onChange={set('state')} />
          </Field>
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 accent-[hsl(var(--primary))]" />
          <span className="text-muted-foreground">
            I confirm these details are true and belong to me. They will be used only to verify my membership.
            {errors.agree && <span className="block font-medium text-danger">{errors.agree}</span>}
          </span>
        </label>

        <Button type="submit" size="lg" className="w-full" loading={saving}>
          Save &amp; continue
        </Button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-primary" /> We never ask for your Aadhaar. Details are visible only to our verification team.
        </p>
      </form>
    </Card>
  );
}
