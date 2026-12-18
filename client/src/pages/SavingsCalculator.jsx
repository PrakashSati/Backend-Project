import { useEffect, useMemo, useState } from 'react';
import { motion, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowRight, Stethoscope, FlaskConical, Pill, Users, TrendingUp, Sparkles, Info, Percent } from 'lucide-react';
import { Section, Reveal, Eyebrow, Card, Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { inr } from '@/lib/format';
import { useI18n } from '@/lib/i18n.jsx';

// Illustrative average unit costs & member discount rates (per docs; conservative).
const AVG_CONSULT = 500;   // ₹ per doctor visit
const AVG_TEST = 800;      // ₹ per lab test
const DISC_CONSULT = 0.4;  // up to 40% off consultations
const DISC_TEST = 0.4;     // up to 40% off diagnostics
const DISC_MEDICINE = 0.2; // 20% off medicines

const SILVER = { name: 'Silver', price: 999, cap: 1 };
const GOLD = { name: 'Gold', price: 1499, cap: 4 };

function AnimatedRupees({ value }) {
  const reduce = useReducedMotion();
  const spring = useSpring(0, { stiffness: 90, damping: 18, mass: 0.8 });
  useEffect(() => { spring.set(value); }, [value, spring]);
  const text = useTransform(spring, (v) => inr(Math.max(0, Math.round(v))));
  if (reduce) return <span>{inr(Math.max(0, Math.round(value)))}</span>;
  return <motion.span>{text}</motion.span>;
}

function SliderRow({ icon: Icon, label, value, min, max, step = 1, onChange, format, hint }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4.5 w-4.5" /></span>
          {label}
        </span>
        <span className="rounded-lg bg-muted px-2.5 py-1 font-display text-sm font-bold text-foreground tabular-nums">{format(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full accent-primary"
        style={{ background: `linear-gradient(to right, hsl(var(--primary)) ${pct}%, hsl(var(--muted)) ${pct}%)` }}
      />
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function SavingsCalculator() {
  const { t } = useI18n();
  const [visits, setVisits] = useState(4);      // doctor visits / year / person
  const [tests, setTests] = useState(3);        // lab tests / year / person
  const [medicine, setMedicine] = useState(800);// monthly medicine spend / person
  const [family, setFamily] = useState(4);      // family size

  const calc = useMemo(() => {
    const consultSaving = visits * AVG_CONSULT * DISC_CONSULT;
    const testSaving = tests * AVG_TEST * DISC_TEST;
    const medicineSaving = medicine * 12 * DISC_MEDICINE;
    const perPersonSaving = consultSaving + testSaving + medicineSaving;
    const savings = perPersonSaving * family;

    const grossPerPerson = visits * AVG_CONSULT + tests * AVG_TEST + medicine * 12;
    const gross = grossPerPerson * family;

    const plan = family <= SILVER.cap ? SILVER : GOLD;
    const net = savings - plan.price;
    const roi = plan.price > 0 ? savings / plan.price : 0;
    const blended = gross > 0 ? savings / gross : 0;

    return { savings, gross, plan, net, roi, blended };
  }, [visits, tests, medicine, family]);

  const worthIt = calc.net > 0;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-glow pt-28 pb-12 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:22px_22px] opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
        <div className="container-page relative text-center">
          <Reveal><Eyebrow className="justify-center">{t('savings.heroEyebrow')}</Eyebrow></Reveal>
          <Reveal delay={0.05}>
            <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
              {t('savings.heroA')}<span className="text-gradient">{t('savings.heroHi')}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {t('savings.heroSub')}
            </p>
          </Reveal>
        </div>
      </section>

      <Section className="pt-8">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Inputs */}
          <Card className="p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-foreground">{t('savings.inputsTitle')}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t('savings.inputsSub')}</p>
            <div className="mt-7 space-y-7">
              <SliderRow icon={Stethoscope} label={t('savings.visitsLabel')} value={visits} min={0} max={20} onChange={setVisits} format={(v) => `${v}`} hint={t('savings.visitsHint')} />
              <SliderRow icon={FlaskConical} label={t('savings.testsLabel')} value={tests} min={0} max={15} onChange={setTests} format={(v) => `${v}`} hint={t('savings.testsHint')} />
              <SliderRow icon={Pill} label={t('savings.medicineLabel')} value={medicine} min={0} max={5000} step={100} onChange={setMedicine} format={(v) => inr(v)} hint={t('savings.medicineHint')} />
              <SliderRow icon={Users} label={t('savings.familyLabel')} value={family} min={1} max={8} onChange={setFamily} format={(v) => `${v}`} hint={t('savings.familyHint')} />
            </div>

            <div className="mt-8 flex items-start gap-2.5 rounded-2xl border border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {t('savings.inputsDisclaimer')}
            </div>
          </Card>

          {/* Result */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Card className="overflow-hidden p-0">
              <div className="relative overflow-hidden bg-[linear-gradient(135deg,hsl(216_84%_34%),hsl(176_58%_40%))] p-8 text-white">
                <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-accent/25 blur-3xl" />
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                  <TrendingUp className="h-3.5 w-3.5" /> {t('savings.estAnnualSavings')}
                </span>
                <p className="mt-4 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
                  <AnimatedRupees value={calc.savings} />
                </p>
                <p className="mt-2 text-sm text-white/80">
                  {t('savings.forFamilyA')}{family}{t('savings.forFamilyB')}<AnimatedRupees value={calc.gross} />{t('savings.forFamilyC')}
                </p>
              </div>

              <div className="space-y-5 p-6 sm:p-7">
                {/* Recommended plan */}
                <div className="flex items-center justify-between rounded-2xl border border-border bg-muted/40 p-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t('savings.recommendedPlan')}</p>
                    <p className="mt-0.5 font-display text-lg font-bold text-foreground">{t('savings.planNames')[calc.plan.name]} · {inr(calc.plan.price)}{t('savings.perYear')}</p>
                  </div>
                  <Badge tone={calc.plan.name === 'Gold' ? 'gold' : 'primary'}>
                    <Sparkles className="h-3.5 w-3.5" /> {t('common.upTo')} {calc.plan.cap}
                  </Badge>
                </div>

                {/* Net + ROI */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-border p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t('savings.netSaving')}</p>
                    <p className={`mt-1 font-display text-xl font-extrabold ${worthIt ? 'text-success' : 'text-foreground'}`}>
                      {worthIt ? inr(calc.net) : inr(0)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{t('savings.afterFee')}</p>
                  </div>
                  <div className="rounded-2xl border border-border p-4">
                    <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground"><Percent className="h-3.5 w-3.5" /> {t('savings.effectiveOff')}</p>
                    <p className="mt-1 font-display text-xl font-extrabold text-primary">{Math.round(calc.blended * 100)}%</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{t('savings.blendedDiscount')}</p>
                  </div>
                </div>

                {/* ROI line */}
                {worthIt && calc.roi >= 1 && (
                  <p className="rounded-2xl bg-success/10 px-4 py-3 text-center text-sm font-semibold text-success">
                    {t('savings.roiA')}{calc.roi.toFixed(1)}{t('savings.roiB')}
                  </p>
                )}

                <Button to="/plans" size="lg" className="w-full">{t('common.getCard')} <ArrowRight className="h-4.5 w-4.5" /></Button>
                <p className="text-center text-xs text-muted-foreground">{t('savings.notInsuranceShort')}</p>
              </div>
            </Card>
          </div>
        </div>
      </Section>
    </>
  );
}
