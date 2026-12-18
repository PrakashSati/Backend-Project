import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Check, Plus, Trash2, ShieldCheck, Lock, ArrowLeft, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, Skeleton, Badge } from '@/components/ui/primitives';
import { Field, Input, Select } from '@/components/ui/form';
import KycForm from '@/components/account/KycForm';
import GuestCheckout from '@/components/checkout/GuestCheckout';
import { apiGet, apiPost, apiError } from '@/lib/api';
import { useAuth } from '@/lib/auth.jsx';
import { inr } from '@/lib/format';

const RELATIONS = ['Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Other'];
const GST_RATE = 18;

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

export default function Checkout() {
  const { planId } = useParams();
  const navigate = useNavigate();
  const { member } = useAuth();

  const [plan, setPlan] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [physical, setPhysical] = useState(false);
  const [family, setFamily] = useState([]);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    apiGet('/plans').then((plans) => {
      const p = plans.find((x) => x.id === planId);
      if (p) setPlan(p); else setNotFound(true);
    }).catch(() => setNotFound(true));
  }, [planId]);

  const addFamily = () => {
    if (!plan) return;
    if (1 + family.length >= plan.memberCap) return toast.error(`This plan covers up to ${plan.memberCap} members`);
    setFamily((f) => [...f, { name: '', relation: 'Spouse', dob: '', gender: 'male' }]);
  };
  const updateFamily = (i, k, v) => setFamily((f) => f.map((m, idx) => (idx === i ? { ...m, [k]: v } : m)));
  const removeFamily = (i) => setFamily((f) => f.filter((_, idx) => idx !== i));

  // Display breakdown (server recomputes authoritatively).
  const base = plan ? Math.round((plan.priceRupees / (1 + GST_RATE / 100))) : 0;
  const gst = plan ? plan.priceRupees - base : 0;
  const cardFee = physical ? 50 : 0;
  const total = (plan?.priceRupees || 0) + cardFee;

  const pay = async () => {
    // validate family entries
    for (const f of family) if (!f.name.trim()) return toast.error('Please fill in every family member name (or remove the blank rows)');
    setPaying(true);
    try {
      const res = await apiPost('/orders/checkout', { planId, physicalCard: physical, familyMembers: family });
      const { orderId, gateway, keyId, razorpayOrderId, amountPaise, prefill } = res.data;

      if (gateway === 'razorpay') {
        const ok = await loadRazorpay();
        if (!ok) throw new Error('Could not load payment gateway');
        await new Promise((resolve, reject) => {
          const rzp = new window.Razorpay({
            key: keyId, order_id: razorpayOrderId, amount: amountPaise, currency: 'INR',
            name: 'Arogya Bachat', description: `${plan.name} membership`,
            prefill: { name: prefill.name, email: prefill.email, contact: prefill.contact },
            theme: { color: '#1a7ff0' },
            handler: async (r) => {
              try {
                await apiPost(`/orders/${orderId}/confirm`, { razorpayPaymentId: r.razorpay_payment_id, razorpaySignature: r.razorpay_signature });
                resolve();
              } catch (e) { reject(e); }
            },
            modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
          });
          rzp.open();
        });
      } else {
        // Mock gateway — confirm immediately (full flow, no real money).
        await new Promise((r) => setTimeout(r, 700));
        await apiPost(`/orders/${orderId}/confirm`, {});
      }

      toast.success('Payment successful — your card will be activated after verification');
      navigate('/account/card', { replace: true });
    } catch (err) {
      toast.error(apiError(err, 'Payment could not be completed'));
    } finally {
      setPaying(false);
    }
  };

  if (notFound) return (
    <div className="mx-auto max-w-md py-20 text-center">
      <h1 className="font-display text-xl font-bold text-foreground">Plan not found</h1>
      <Button to="/plans" className="mt-4">Back to plans</Button>
    </div>
  );
  if (!plan) return <div className="mx-auto max-w-4xl px-4 py-10"><Skeleton className="h-96 rounded-2xl" /></div>;

  // Not logged in → guest checkout (no login required; account is created on
  // payment, then the customer verifies themselves to reach the dashboard).
  if (!member) return <GuestCheckout plan={plan} />;

  // KYC is collected INLINE on this page (no separate gate) — the Pay button
  // stays disabled until it's submitted.
  const needKyc = !['submitted', 'approved'].includes(member?.kyc?.status);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <button onClick={() => navigate('/plans')} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to plans</button>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Left: configure */}
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Checkout</h1>
            <p className="mt-1 text-muted-foreground">You're getting the <strong className="text-foreground">{plan.name}</strong> plan.</p>
          </div>

          {/* One-time KYC, collected inline — Pay unlocks once it's submitted. */}
          {needKyc && <KycForm />}

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-foreground">Family members</h3>
              <Badge tone="muted">{1 + family.length} of {plan.memberCap}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">You are the primary member. Add up to {plan.memberCap - 1} more.</p>

            <div className="mt-4 flex items-center gap-3 rounded-xl bg-muted/50 px-4 py-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">You</span>
              <div><p className="text-sm font-semibold text-foreground">{member?.name}</p><p className="text-xs text-muted-foreground">Primary member</p></div>
            </div>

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

          <div className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" /> We never collect your Aadhaar. Only what your card needs.</div>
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

            <Button onClick={pay} size="lg" className="mt-6 w-full" loading={paying} disabled={needKyc}><Lock className="h-4 w-4" /> {needKyc ? 'Verify above to pay' : `Pay ${inr(total)}`}</Button>
            {needKyc && <p className="mt-2 text-center text-xs text-amber-600">Complete the quick verification above to unlock payment.</p>}
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><CreditCard className="h-3.5 w-3.5" /> Secured payments · UPI, cards, netbanking</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
