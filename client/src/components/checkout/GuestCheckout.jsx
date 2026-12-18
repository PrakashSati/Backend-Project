import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Check, Plus, Trash2, ShieldCheck, Lock, ArrowLeft, CreditCard,
  PartyPopper, ArrowRight, Clock, Users2, MessageCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, Badge } from '@/components/ui/primitives';
import { Field, Input, Select, DateField } from '@/components/ui/form';
import { api, apiPost, apiError } from '@/lib/api';
import { useConfig } from '@/lib/useConfig';
import { inr } from '@/lib/format';

const RELATIONS = ['Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Other'];
// "How did you hear about us?" — admins can add more options here anytime.
const HEARD_OPTIONS = [
  { value: 'agent', label: 'Agent / Advisor' },
  { value: 'online', label: 'Online / Social media' },
  { value: 'friend', label: 'Friend or family' },
  { value: 'others', label: 'Others' },
];
const GST_RATE = 18;

// DOB bounds — must be 18+, within a sane 100-year window.
const _now = new Date();
const MAX_DOB = new Date(_now.getFullYear() - 18, _now.getMonth(), _now.getDate()).toISOString().slice(0, 10);
const MIN_DOB = new Date(_now.getFullYear() - 100, _now.getMonth(), _now.getDate()).toISOString().slice(0, 10);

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

const digits = (s) => String(s || '').replace(/\D/g, '');

// Guest checkout — no login required. Contact + KYC are collected here; on
// payment the backend auto-creates the account. The customer then verifies
// themselves (sets a password) to reach their dashboard.
export default function GuestCheckout({ plan }) {
  const navigate = useNavigate();
  const config = useConfig();

  const [form, setForm] = useState({
    name: '', email: '', mobile: '',
    dob: '', gender: 'male', address: '', city: '', state: '',
    aadhaar: '', heardFrom: '', agentCode: '',
  });
  const [agree, setAgree] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [pincode, setPincode] = useState('');
  const [family, setFamily] = useState([]);
  const [physical, setPhysical] = useState(false);
  const [errors, setErrors] = useState({});
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState(null); // { name, email, card } after payment

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((p) => (p[k] ? { ...p, [k]: undefined } : p));
  };

  const addFamily = () => {
    if (1 + family.length >= plan.memberCap) return toast.error(`This plan covers up to ${plan.memberCap} members`);
    setFamily((f) => [...f, { name: '', relation: 'Spouse', dob: '', gender: 'male' }]);
  };
  const updateFamily = (i, k, v) => setFamily((f) => f.map((m, idx) => (idx === i ? { ...m, [k]: v } : m)));
  const removeFamily = (i) => setFamily((f) => f.filter((_, idx) => idx !== i));

  const base = Math.round(plan.priceRupees / (1 + GST_RATE / 100));
  const gst = plan.priceRupees - base;
  const cardFee = physical ? 50 : 0;
  const total = plan.priceRupees + cardFee;

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your full name (as on your ID)';
    // Email is optional now — only validate the format if one was entered.
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (!/^[6-9]\d{9}$/.test(digits(form.mobile))) e.mobile = 'Enter a valid 10-digit mobile number';
    if (!form.dob) e.dob = 'Select your date of birth';
    else {
      const age = (Date.now() - new Date(form.dob).getTime()) / 31557600000;
      if (age < 18) e.dob = 'You must be at least 18 years old';
    }
    if (form.address.trim().length < 5) e.address = 'Enter your full address';
    if (form.city.trim().length < 2) e.city = 'Enter your city';
    if (form.state.trim().length < 2) e.state = 'Enter your state';
    if (!/^[1-9]\d{5}$/.test(pincode)) e.pincode = 'Enter a valid 6-digit PIN code';
    // Aadhaar is optional — but if given it must be a 12-digit number.
    if (digits(form.aadhaar) && !/^\d{12}$/.test(digits(form.aadhaar))) e.aadhaar = 'Aadhaar must be a 12-digit number';
    if (!form.heardFrom) e.heardFrom = 'Please tell us how you heard about us';
    if (form.heardFrom === 'agent' && !form.agentCode.trim()) e.agentCode = 'Enter your agent’s reference code';
    if (!agree) e.agree = 'Please confirm the declaration';
    if (!acceptTerms) e.terms = 'Please accept the Terms & Conditions to continue';
    for (const f of family) if (!f.name.trim()) e.family = 'Fill in every family member name (or remove the blank rows)';
    setErrors(e);
    if (Object.keys(e).length) toast.error('Please fix the highlighted fields');
    return Object.keys(e).length === 0;
  };

  const pay = async () => {
    if (!validate()) return;
    setPaying(true);
    try {
      const fd = new FormData();
      fd.append('planId', plan.id);
      fd.append('physicalCard', String(physical));
      fd.append('name', form.name.trim());
      fd.append('email', form.email.trim());
      fd.append('mobile', digits(form.mobile));
      fd.append('dob', form.dob);
      fd.append('gender', form.gender);
      fd.append('address', form.address.trim());
      fd.append('city', form.city.trim());
      fd.append('state', form.state.trim());
      fd.append('pincode', pincode);
      fd.append('aadhaar', digits(form.aadhaar));
      fd.append('heardFrom', form.heardFrom);
      fd.append('agentCode', form.heardFrom === 'agent' ? form.agentCode.trim() : '');
      fd.append('familyMembers', JSON.stringify(family));

      const { data: res } = await api.post('/orders/guest-checkout', fd);
      const { orderId, gateway, keyId, razorpayOrderId, amountPaise, prefill } = res.data;

      let confirmRes;
      if (gateway === 'razorpay') {
        const ok = await loadRazorpay();
        if (!ok) throw new Error('Could not load payment gateway');
        confirmRes = await new Promise((resolve, reject) => {
          const rzp = new window.Razorpay({
            key: keyId, order_id: razorpayOrderId, amount: amountPaise, currency: 'INR',
            name: 'Arogya Bachat', description: `${plan.name} membership`,
            prefill: { name: prefill.name, email: prefill.email, contact: prefill.contact },
            theme: { color: '#1a7ff0' },
            handler: async (r) => {
              try {
                const cr = await apiPost(`/orders/${orderId}/guest-confirm`, {
                  razorpayPaymentId: r.razorpay_payment_id,
                  razorpaySignature: r.razorpay_signature,
                });
                resolve(cr);
              } catch (e) { reject(e); }
            },
            modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
          });
          rzp.open();
        });
      } else {
        // Mock gateway (local/dev) — confirm immediately, no real money.
        await new Promise((r) => setTimeout(r, 700));
        confirmRes = await apiPost(`/orders/${orderId}/guest-confirm`, {});
      }

      setDone({ name: prefill.name, email: prefill.email, card: confirmRes?.data?.card || null });
    } catch (err) {
      toast.error(apiError(err, 'Payment could not be completed'));
    } finally {
      setPaying(false);
    }
  };

  // ── Success screen ─────────────────────────────────────────────────────────
  if (done) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <Card className="p-8 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-success/10 text-success">
            <PartyPopper className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-bold text-foreground">Payment successful!</h1>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            Welcome to Arogya Bachat, <strong className="text-foreground">{done.name}</strong>. Your membership
            {done.card?.cardId && <> card <span className="font-mono font-semibold text-foreground">{done.card.cardId}</span></>} has been created.
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-amber-50/70 p-4 text-left dark:border-amber-900/40 dark:bg-amber-950/30">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-400/20 text-amber-600"><Clock className="h-5 w-5" /></span>
            <p className="text-sm text-muted-foreground">
              Your card is <strong className="text-foreground">pending verification</strong>. Our team will verify your KYC and
              activate it shortly (usually within 24 hours).
            </p>
          </div>

          {done.email ? (
            <div className="mt-6 rounded-2xl border border-border bg-muted/40 p-5 text-left">
              <h3 className="font-display font-bold text-foreground">One last step — set up your login</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                To access your dashboard and download your card, verify your email <strong className="text-foreground">{done.email}</strong> and choose a password.
              </p>
              <Button to={`/activate?email=${encodeURIComponent(done.email)}`} size="lg" className="mt-4 w-full">
                Set up my login <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-border bg-muted/40 p-5 text-left">
              <h3 className="font-display font-bold text-foreground">We’ll reach you on WhatsApp</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Your card and updates will be sent to your mobile. To open your online dashboard later, just log in
                with your mobile and add an email from your profile.
              </p>
            </div>
          )}

          {/* Get the card on WhatsApp — opens a chat with the business so they
              receive the card there too (and it puts them in touch with support). */}
          {(() => {
            const wa = (config.whatsapp || '').replace(/\D/g, '');
            if (!wa) return null;
            const num = wa.length === 10 ? `91${wa}` : wa;
            const msg = encodeURIComponent(
              `Hi ${config.brand || 'Arogya Bachat'}! 🎉 I just bought the ${plan.name} plan` +
              `${done.card?.cardId ? ` (Card ${done.card.cardId})` : ''}. Please send me my membership card on WhatsApp.`
            );
            return (
              <a
                href={`https://wa.me/${num}?text=${msg}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3.5 font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
              >
                <MessageCircle className="h-5 w-5" /> Get your card on WhatsApp
              </a>
            );
          })()}

          {/* Reassure that family can be added after buying, from the dashboard. */}
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-border bg-primary/[0.04] p-4 text-left">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Users2 className="h-5 w-5" /></span>
            <p className="text-sm text-muted-foreground">
              You can <strong className="text-foreground">add family members anytime after buying</strong> — up to {plan.memberCap} members — from your dashboard.
            </p>
          </div>

          <button onClick={() => navigate('/')} className="mt-5 text-sm font-semibold text-muted-foreground hover:text-foreground">
            Back to home
          </button>
        </Card>
      </div>
    );
  }

  // ── Checkout form ──────────────────────────────────────────────────────────
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <button onClick={() => navigate('/plans')} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to plans
      </button>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Left: details */}
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Checkout</h1>
            <p className="mt-1 text-muted-foreground">
              You're getting the <strong className="text-foreground">{plan.name}</strong> plan. No account needed —
              we'll create yours automatically after payment.
            </p>
          </div>

          {/* Your details */}
          <Card className="p-6">
            <h3 className="font-display font-bold text-foreground">Your details</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Full name (as on ID)" required error={errors.name}>
                <Input value={form.name} onChange={set('name')} placeholder="Your full name" autoComplete="name" />
              </Field>
              <Field label="Mobile number" required error={errors.mobile}>
                <Input value={form.mobile} onChange={set('mobile')} inputMode="numeric" maxLength={10} placeholder="10-digit mobile" autoComplete="tel" />
              </Field>
              <Field label="Email (optional)" error={errors.email} hint="Add it to log in to your dashboard later. We’ll also send your card on WhatsApp." className="sm:col-span-2">
                <Input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" />
              </Field>
            </div>
          </Card>

          {/* KYC */}
          <Card className="p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <h3 className="font-display font-bold text-foreground">Verify your identity (KYC)</h3>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">Our team verifies these details and then activates your card.</p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
            </div>

            <Field label="Full address" required error={errors.address} className="mt-4">
              <Input value={form.address} onChange={set('address')} placeholder="House no, street, locality" />
            </Field>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="City" required error={errors.city}>
                <Input value={form.city} onChange={set('city')} placeholder="Your city" />
              </Field>
              <Field label="State" required error={errors.state}>
                <Input value={form.state} onChange={set('state')} placeholder="Your state" />
              </Field>
              <Field label="PIN code" required error={errors.pincode}>
                <Input inputMode="numeric" maxLength={6} value={pincode} onChange={(e) => { setPincode(e.target.value.replace(/\D/g, '').slice(0, 6)); setErrors((p) => (p.pincode ? { ...p, pincode: undefined } : p)); }} placeholder="6-digit PIN" />
              </Field>
              <Field label="Aadhaar number (optional)" error={errors.aadhaar} hint="12 digits — helps us verify faster">
                <Input inputMode="numeric" maxLength={12} value={form.aadhaar} onChange={(e) => { setForm((f) => ({ ...f, aadhaar: e.target.value.replace(/\D/g, '').slice(0, 12) })); setErrors((p) => (p.aadhaar ? { ...p, aadhaar: undefined } : p)); }} placeholder="XXXX XXXX XXXX" />
              </Field>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="How did you hear about us?" required error={errors.heardFrom}>
                <Select value={form.heardFrom} onChange={set('heardFrom')} placeholder="Choose an option">
                  {HEARD_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </Select>
              </Field>
              {form.heardFrom === 'agent' && (
                <Field label="Agent reference code" required error={errors.agentCode}>
                  <Input value={form.agentCode} onChange={set('agentCode')} placeholder="e.g. AG-10234" autoCapitalize="characters" />
                </Field>
              )}
            </div>
          </Card>

          {/* Family members */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-foreground">Family members</h3>
              <Badge tone="muted">{1 + family.length} of {plan.memberCap}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">You are the primary member. Add up to {plan.memberCap - 1} more.</p>
            {errors.family && <p className="mt-2 text-sm font-medium text-danger">{errors.family}</p>}

            {family.map((f, i) => (
              <div key={i} className="mt-3 rounded-xl border border-border p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Name"><Input value={f.name} onChange={(e) => updateFamily(i, 'name', e.target.value)} placeholder="Full name" /></Field>
                  <Field label="Relation"><Select value={f.relation} onChange={(e) => updateFamily(i, 'relation', e.target.value)}>{RELATIONS.map((r) => <option key={r}>{r}</option>)}</Select></Field>
                  <Field label="Date of birth"><Input type="date" value={f.dob} onChange={(e) => updateFamily(i, 'dob', e.target.value)} /></Field>
                  <Field label="Gender"><Select value={f.gender} onChange={(e) => updateFamily(i, 'gender', e.target.value)}><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></Select></Field>
                </div>
                <button onClick={() => removeFamily(i)} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
              </div>
            ))}

            {1 + family.length < plan.memberCap && (
              <Button onClick={addFamily} variant="soft" size="sm" className="mt-4"><Plus className="h-4 w-4" /> Add family member</Button>
            )}
          </Card>

          <Card className="p-5">
            <label className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" checked={physical} onChange={(e) => setPhysical(e.target.checked)} className="mt-1 h-4 w-4 accent-[hsl(var(--primary))]" />
              <span>
                <span className="font-semibold text-foreground">Add a physical card (+₹50)</span>
                <span className="block text-sm text-muted-foreground">Get a printed card mailed to you, in addition to your instant digital card.</span>
              </span>
            </label>
          </Card>

          <div className="space-y-3">
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" checked={agree} onChange={(e) => { setAgree(e.target.checked); setErrors((p) => (p.agree ? { ...p, agree: undefined } : p)); }} className="mt-1 h-4 w-4 accent-[hsl(var(--primary))]" />
              <span className="text-muted-foreground">
                I confirm the details above are true and belong to me. They will be used only to verify my membership.
                {errors.agree && <span className="block font-medium text-danger">{errors.agree}</span>}
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" checked={acceptTerms} onChange={(e) => { setAcceptTerms(e.target.checked); setErrors((p) => (p.terms ? { ...p, terms: undefined } : p)); }} className="mt-1 h-4 w-4 accent-[hsl(var(--primary))]" />
              <span className="text-muted-foreground">
                I have read and accept the{' '}
                <a href="/terms" target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">Terms &amp; Conditions</a>,{' '}
                <a href="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">Privacy Policy</a>{' '}and{' '}
                <a href="/refund-policy" target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">Refund Policy</a>.
                {errors.terms && <span className="block font-medium text-danger">{errors.terms}</span>}
              </span>
            </label>
          </div>
        </div>

        {/* Right: summary */}
        <div className="lg:sticky lg:top-24 lg:h-fit">
          <Card className="p-6">
            <h3 className="font-display font-bold text-foreground">Order summary</h3>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">{plan.name} (incl. GST)</span><span className="font-semibold text-foreground">{inr(plan.priceRupees)}</span></div>
              <div className="flex justify-between text-xs text-muted-foreground"><span className="pl-3">Base</span><span>{inr(base)}</span></div>
              <div className="flex justify-between text-xs text-muted-foreground"><span className="pl-3">GST ({GST_RATE}%)</span><span>{inr(gst)}</span></div>
              {physical && <div className="flex justify-between"><span className="text-muted-foreground">Physical card</span><span className="font-semibold text-foreground">{inr(50)}</span></div>}
              <div className="my-2 border-t border-border" />
              <div className="flex items-center justify-between"><span className="font-semibold text-foreground">Total</span><span className="font-display text-2xl font-extrabold text-foreground">{inr(total)}</span></div>
            </div>

            <ul className="mt-5 space-y-2 text-sm">
              {['Digital card issued instantly', 'Activated after a quick verification', 'Valid for 1 year', `Covers up to ${plan.memberCap} members`].map((t) => (
                <li key={t} className="flex items-center gap-2 text-muted-foreground"><Check className="h-4 w-4 text-success" strokeWidth={3} /> {t}</li>
              ))}
            </ul>

            <Button onClick={pay} size="lg" className="mt-6 w-full" loading={paying}><Lock className="h-4 w-4" /> Pay {inr(total)}</Button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><CreditCard className="h-3.5 w-3.5" /> Secured payments · UPI, cards, netbanking</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
