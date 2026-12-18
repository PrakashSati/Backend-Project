import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, X, ShieldCheck, CreditCard, Sparkles } from 'lucide-react';
import { PlanCard } from '@/components/marketing/PlanCard';
import { FaqAccordion } from '@/components/marketing/FaqAccordion';
import { Section, SectionHeading, Reveal, Eyebrow, Card, Badge, Skeleton } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { getFaqs } from '@/data/faqs';
import { apiGet } from '@/lib/api';
import { inr } from '@/lib/format';
import { useI18n } from '@/lib/i18n.jsx';
import { localizePlan } from '@/lib/planLocale';

function validityLabel(days, t) {
  if (!days) return `1 ${t('plans.year')}`;
  if (days % 365 === 0) { const y = days / 365; return `${y} ${y > 1 ? t('plans.years') : t('plans.year')}`; }
  if (days >= 60) return `${Math.round(days / 30)} ${t('plans.months')}`;
  return `${days} ${t('plans.days')}`;
}

export default function Plans() {
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const [plans, setPlans] = useState(null);

  useEffect(() => {
    apiGet('/plans')
      .then((data) => setPlans([...data].sort((a, b) => a.priceRupees - b.priceRupees)))
      .catch(() => setPlans([]));
  }, []);

  const faqs = getFaqs(lang);
  const locPlans = plans ? plans.map((p) => localizePlan(p, lang)) : plans;

  // Structural spec comparison — rendered from the two live plans + known facts.
  const SPEC_ROWS = [
    { label: t('plans.rows.annual'), render: (p) => <span className="font-display text-lg font-extrabold text-foreground">{inr(p.priceRupees)}</span>, highlight: true },
    { label: t('plans.rows.members'), render: (p) => `${t('common.upTo')} ${p.memberCap}` },
    { label: t('plans.rows.validity'), render: (p) => validityLabel(p.validityDays, t) },
    { label: t('plans.rows.digitalCard'), value: true },
    { label: t('plans.rows.physicalCard'), render: () => '+₹50' },
    { label: t('plans.rows.discount'), value: true },
    { label: t('plans.rows.preExisting'), value: true },
    { label: t('plans.rows.waiting'), render: () => t('plans.none') },
    { label: t('plans.rows.claims'), render: () => t('plans.none') },
  ];

  const headerPlans = (locPlans && locPlans.length ? locPlans : [{ id: 's', name: 'Silver', highlight: false }, { id: 'g', name: 'Gold', highlight: true }]);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-glow pt-28 pb-14 sm:pt-32 sm:pb-16">
        <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:22px_22px] opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
        <div className="container-page relative text-center">
          <Reveal><Eyebrow className="justify-center">{t('plans.heroEyebrow')}</Eyebrow></Reveal>
          <Reveal delay={0.05}>
            <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
              {t('plans.heroA')}<span className="text-gradient">{t('plans.heroHi')}</span>{t('plans.heroB')}
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {t('plans.heroSub')}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Plan cards */}
      <Section className="pt-0">
        <div className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-2">
          {plans === null
            ? Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-[540px] rounded-3xl" />)
            : plans.map((p) => (
                <PlanCard
                  key={p.id}
                  plan={p}
                  onSelect={(plan) => navigate(`/checkout/${plan.id}`)}
                />
              ))}
        </div>
        <p className="mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-sm text-muted-foreground">
          <CreditCard className="h-4 w-4 text-primary" />
          {t('plans.physicalNote')}
        </p>
      </Section>

      {/* Detailed comparison */}
      <Section className="bg-muted/40">
        <SectionHeading center eyebrow={t('plans.specEyebrow')} title={t('plans.specTitle')} subtitle={t('plans.specSub')} />

        <Reveal className="mx-auto mt-12 max-w-3xl overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="p-4 text-left font-semibold text-muted-foreground">{t('plans.featureCol')}</th>
                  {headerPlans.map((p) => (
                    <th key={p.id} className={`p-4 text-center font-bold ${p.highlight ? 'text-primary' : 'text-foreground'}`}>
                      <span className="inline-flex items-center gap-1.5">{p.highlight && <Sparkles className="h-4 w-4" />}{p.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SPEC_ROWS.map((row) => (
                  <tr key={row.label} className="border-b border-border last:border-0">
                    <td className="p-4 font-medium text-foreground">{row.label}</td>
                    {(locPlans && locPlans.length ? locPlans : [{ id: 's', highlight: false }, { id: 'g', highlight: true }]).map((p) => (
                      <td key={p.id} className={`p-4 text-center ${p.highlight ? 'bg-primary/[0.04]' : ''}`}>
                        {row.value === true
                          ? <Check className="mx-auto h-5 w-5 text-success" strokeWidth={2.5} />
                          : row.value === false
                            ? <X className="mx-auto h-5 w-5 text-muted-foreground/40" />
                            : <span className={p.highlight ? 'font-semibold text-primary' : 'text-muted-foreground'}>{row.render ? row.render(p) : '—'}</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        {/* What's included in each */}
        {locPlans && locPlans.length > 0 && (
          <div className="mx-auto mt-8 grid max-w-3xl gap-6 sm:grid-cols-2">
            {locPlans.map((p) => (
              <Reveal key={p.id}>
                <Card className={`h-full p-6 ${p.highlight ? 'ring-1 ring-primary/20' : ''}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-foreground">{p.name}</h3>
                    {p.highlight && <Badge tone="gold">{t('plans.mostPopular')}</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{p.tagline}</p>
                  <ul className="mt-5 space-y-2.5">
                    {p.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-foreground/90">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </Card>
              </Reveal>
            ))}
          </div>
        )}

        {/* Not-insurance disclaimer */}
        <Reveal className="mx-auto mt-10 flex max-w-3xl items-start gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/60 p-4 text-sm text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p>{t('common.notInsuranceNote')}</p>
        </Reveal>
      </Section>

      {/* FAQ */}
      <Section>
        <SectionHeading center eyebrow={t('plans.faqEyebrow')} title={t('plans.faqTitle')} />
        <div className="mt-12"><FaqAccordion items={faqs} /></div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {t('plans.faqUnsure')} <Link to="/contact" className="font-semibold text-primary hover:underline">{t('plans.talkTeam')}</Link>
        </p>
      </Section>

      {/* CTA band */}
      <section className="relative overflow-hidden">
        <div className="container-page pb-20">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,hsl(216_84%_34%),hsl(176_58%_40%))] px-6 py-14 text-center text-white shadow-lift sm:px-12 sm:py-16">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
              <Eyebrow className="justify-center text-white/80">{t('plans.ctaEyebrow')}</Eyebrow>
              <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t('plans.ctaTitle')}</h2>
              <p className="mx-auto mt-4 max-w-xl text-white/80">{t('plans.ctaSub')}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button to="/network" variant="white" size="lg">{t('plans.exploreNetwork')} <ArrowRight className="h-4.5 w-4.5" /></Button>
                <Button to="/savings-calculator" variant="glass" size="lg">{t('plans.estimateSavings')}</Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
