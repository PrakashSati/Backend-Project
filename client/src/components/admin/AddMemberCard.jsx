import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { UserPlus, Plus, Trash2, Wallet, CreditCard, CheckCircle2, IdCard } from 'lucide-react';
import { Modal } from '@/components/admin/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, DateField } from '@/components/ui/form';
import { apiGet, apiPost, apiError } from '@/lib/api';
import { formatDate } from '@/lib/format';

const _now = new Date();
const MAX_DOB = new Date(_now.getFullYear() - 18, _now.getMonth(), _now.getDate()).toISOString().slice(0, 10);
const MIN_DOB = new Date(_now.getFullYear() - 100, _now.getMonth(), _now.getDate()).toISOString().slice(0, 10);
const digits = (s) => String(s || '').replace(/\D/g, '');

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const EMPTY = {
  name: '', email: '', mobile: '', dob: '', gender: 'male',
  address: '', city: '', state: 'Uttar Pradesh', pincode: '',
  aadhaar: '',
};

// Admin "walk-in / agent sale" — create a member + card in one form, collect
// payment by cash or Razorpay, and issue an active card immediately.
export default function AddMemberCard({ open, onClose, onCreated }) {
  const [plans, setPlans] = useState([]);
  const [planId, setPlanId] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [family, setFamily] = useState([]);
  const [physical, setPhysical] = useState(false);
  const [payment, setPayment] = useState('cash');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null); // { card } after success

  useEffect(() => {
    if (!open) return;
    apiGet('/plans').then((list) => {
      const arr = Array.isArray(list) ? list : [];
      setPlans(arr);
      setPlanId((p) => p || arr[0]?.id || '');
    }).catch(() => {});
  }, [open]);

  // Reset everything each time the modal is freshly opened.
  useEffect(() => {
    if (open) { setForm(EMPTY); setFamily([]); setPhysical(false); setPayment('cash'); setErrors({}); setDone(null); }
  }, [open]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((p) => (p[k] ? { ...p, [k]: undefined } : p));
  };
  const plan = plans.find((p) => p.id === planId);
  const cap = plan?.memberCap || 4;

  const addFamily = () => {
    if (1 + family.length >= cap) return toast.error(`This plan covers up to ${cap} members`);
    setFamily((f) => [...f, { name: '', relation: 'Spouse', dob: '', gender: 'male' }]);
  };
  const updFamily = (i, k, v) => setFamily((f) => f.map((m, idx) => (idx === i ? { ...m, [k]: v } : m)));
  const rmFamily = (i) => setFamily((f) => f.filter((_, idx) => idx !== i));

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter the full name';
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email';
    if (!/^[6-9]\d{9}$/.test(digits(form.mobile))) e.mobile = 'Enter a valid 10-digit mobile';
    if (!form.dob) e.dob = 'Select date of birth';
    else if ((Date.now() - new Date(form.dob).getTime()) / 31557600000 < 18) e.dob = 'Must be at least 18';
    if (form.city.trim().length < 2) e.city = 'Enter the city';
    if (form.state.trim().length < 2) e.state = 'Enter the state';
    if (!/^[1-9]\d{5}$/.test(form.pincode)) e.pincode = 'Enter a valid 6-digit PIN';
    if (digits(form.aadhaar) && !/^\d{12}$/.test(digits(form.aadhaar))) e.aadhaar = 'Aadhaar must be 12 digits';
    if (!planId) e.plan = 'Choose a plan';
    for (const f of family) if (!f.name.trim()) e.family = 'Fill every family member name (or remove blank rows)';
    setErrors(e);
    if (Object.keys(e).length) toast.error('Please fix the highlighted fields');
    return Object.keys(e).length === 0;
  };

  const finish = (card) => { setDone({ card }); onCreated?.(); };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const body = {
        name: form.name.trim(),
        email: form.email.trim(),
        mobile: digits(form.mobile),
        dob: form.dob,
        gender: form.gender,
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode,
        aadhaar: digits(form.aadhaar),
        planId,
        physicalCard: physical,
        familyMembers: family.map((f) => ({ name: f.name.trim(), relation: f.relation, dob: f.dob || undefined, gender: f.gender })),
        paymentMethod: payment,
      };
      const res = await apiPost('/admin/members/create-with-card', body);
      const d = res.data;

      if (d.paid) { finish(d.card); toast.success('Member & card created'); return; }

      // Razorpay — collect payment on the spot, then confirm.
      if (d.gateway === 'razorpay') {
        const ok = await loadRazorpay();
        if (!ok) throw new Error('Could not load the payment gateway');
        await new Promise((resolve, reject) => {
          const rzp = new window.Razorpay({
            key: d.keyId, order_id: d.razorpayOrderId, amount: d.amountPaise, currency: 'INR',
            name: 'Arogya Bachat', description: `${plan?.name || 'Membership'} — walk-in`,
            prefill: { name: d.prefill?.name, email: d.prefill?.email, contact: d.prefill?.contact },
            theme: { color: '#1a7ff0' },
            handler: async (r) => {
              try {
                const cr = await apiPost(`/admin/orders/${d.orderId}/confirm`, {
                  razorpayPaymentId: r.razorpay_payment_id, razorpaySignature: r.razorpay_signature,
                });
                finish(cr.data.card); toast.success('Payment received — card issued'); resolve();
              } catch (e) { reject(e); }
            },
            modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
          });
          rzp.open();
        });
      } else {
        // Mock gateway (no live Razorpay keys) — confirm immediately.
        const cr = await apiPost(`/admin/orders/${d.orderId}/confirm`, {});
        finish(cr.data.card); toast.success('Member & card created');
      }
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={saving ? () => {} : onClose} title="Add member & card" description="Create a member, take payment and issue an active card." size="lg">
      {done ? (
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-success/10 text-success"><CheckCircle2 className="h-7 w-7" /></span>
          <h3 className="mt-4 font-display text-lg font-bold text-foreground">Card issued 🎉</h3>
          <p className="mt-1 text-sm text-muted-foreground">The member is active and a welcome email has been sent.</p>
          <div className="mx-auto mt-5 max-w-sm rounded-xl border border-border bg-muted/30 p-4 text-left">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground"><IdCard className="h-3.5 w-3.5" /> Card</p>
            <p className="mt-1 font-display text-lg font-bold tracking-wide text-foreground">{done.card?.cardId}</p>
            <p className="text-sm text-muted-foreground">{done.card?.holderName} · {done.card?.planName}</p>
            {done.card?.validThru && <p className="mt-1 text-xs text-muted-foreground">Valid thru {formatDate(done.card.validThru)}</p>}
          </div>
          <div className="mt-6 flex items-center justify-center gap-2">
            <Button variant="outline" onClick={() => setDone(null)}>Add another</Button>
            <Button onClick={onClose}>Done</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" required error={errors.name}><Input value={form.name} onChange={set('name')} placeholder="Rahul Verma" /></Field>
            <Field label="Mobile" required error={errors.mobile}><Input inputMode="numeric" maxLength={10} value={form.mobile} onChange={set('mobile')} placeholder="9876543210" /></Field>
            <Field label="Email" hint="Optional — the welcome email goes here" error={errors.email}><Input type="email" value={form.email} onChange={set('email')} placeholder="name@email.com" /></Field>
            <Field label="Date of birth" required error={errors.dob}><DateField min={MIN_DOB} max={MAX_DOB} value={form.dob} onChange={set('dob')} placeholder="Select date of birth" /></Field>
            <Field label="Gender" required><Select value={form.gender} onChange={set('gender')}><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></Select></Field>
            <Field label="PIN code" required error={errors.pincode}><Input inputMode="numeric" maxLength={6} value={form.pincode} onChange={set('pincode')} placeholder="281001" /></Field>
          </div>

          <Field label="Full address" hint="Optional" error={errors.address}><Input value={form.address} onChange={set('address')} placeholder="House no, street, locality" /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City" required error={errors.city}><Input value={form.city} onChange={set('city')} placeholder="Mathura" /></Field>
            <Field label="State" required error={errors.state}><Input value={form.state} onChange={set('state')} /></Field>
            <Field label="Aadhaar" hint="Optional — 12 digits" error={errors.aadhaar}><Input inputMode="numeric" maxLength={12} value={form.aadhaar} onChange={set('aadhaar')} placeholder="XXXX XXXX XXXX" /></Field>
            <Field label="Plan" required error={errors.plan}>
              <Select value={planId} onChange={(e) => setPlanId(e.target.value)}>
                {plans.length === 0 && <option value="">Loading…</option>}
                {plans.map((p) => <option key={p.id} value={p.id}>{p.name} — ₹{p.priceRupees}</option>)}
              </Select>
            </Field>
          </div>

          {/* Family members */}
          <div className="rounded-xl border border-border p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-foreground">Family members <span className="font-normal text-muted-foreground">({1 + family.length}/{cap} covered)</span></p>
              <Button type="button" variant="soft" size="sm" onClick={addFamily}><Plus className="h-4 w-4" /> Add</Button>
            </div>
            {errors.family && <p className="mt-1 text-xs font-medium text-danger">{errors.family}</p>}
            {family.map((f, i) => (
              <div key={i} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <Input value={f.name} onChange={(e) => updFamily(i, 'name', e.target.value)} placeholder="Name" />
                <Select value={f.relation} onChange={(e) => updFamily(i, 'relation', e.target.value)}>
                  {['Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Other'].map((r) => <option key={r} value={r}>{r}</option>)}
                </Select>
                <button type="button" onClick={() => rmFamily(i)} className="grid h-11 w-11 place-items-center rounded-xl text-muted-foreground hover:bg-danger/10 hover:text-danger"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input type="checkbox" checked={physical} onChange={(e) => setPhysical(e.target.checked)} className="h-4 w-4 accent-[hsl(var(--primary))]" />
            <span className="text-foreground">Physical card (+₹50)</span>
          </label>

          {/* Payment method */}
          <div>
            <p className="mb-2 text-sm font-semibold text-foreground">Payment</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'cash', label: 'Cash', sub: 'Collected in person', icon: Wallet },
                { id: 'razorpay', label: 'Razorpay', sub: 'Pay now (card/UPI)', icon: CreditCard },
              ].map((m) => (
                <button type="button" key={m.id} onClick={() => setPayment(m.id)}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${payment === m.id ? 'border-primary bg-primary/[0.06] ring-1 ring-primary' : 'border-border hover:border-primary/40'}`}>
                  <span className={`grid h-9 w-9 place-items-center rounded-lg ${payment === m.id ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}><m.icon className="h-4.5 w-4.5" /></span>
                  <span><span className="block text-sm font-semibold text-foreground">{m.label}</span><span className="block text-xs text-muted-foreground">{m.sub}</span></span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-sm text-muted-foreground">Total <span className="font-bold text-foreground">₹{(plan?.priceRupees || 0) + (physical ? 50 : 0)}</span></p>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
              <Button type="submit" loading={saving}>
                <UserPlus className="h-4 w-4" /> {payment === 'cash' ? 'Create & issue card' : 'Take payment & issue'}
              </Button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}
