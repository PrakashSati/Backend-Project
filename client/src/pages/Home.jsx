import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, X, Search, MapPin, Building2 } from 'lucide-react';
import Hero from '@/components/marketing/Hero';
import { CountUp } from '@/components/marketing/CountUp';
import { PlanCard } from '@/components/marketing/PlanCard';
import { FaqAccordion } from '@/components/marketing/FaqAccordion';
import Testimonials from '@/components/marketing/Testimonials';
import { IMAGES, CARE_PORTRAITS } from '@/data/media';
import { Section, SectionHeading, Reveal, Eyebrow, Card, Skeleton, chipClass } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { STATS, getSteps, getPillars, getComparison } from '@/data/content';
import { BLOG_POSTS } from '@/data/blog';
import { getServices } from '@/data/services';
import { getFaqs } from '@/data/faqs';
import { apiGet } from '@/lib/api';
import { useMinPlanPrice } from '@/lib/useMinPlanPrice';
import { fadeUp, stagger } from '@/lib/motion';
import { useI18n } from '@/lib/i18n.jsx';
import { Morph } from '@/components/ui/Morph';

const STAT_KEYS = ['stats.families', 'stats.partners', 'stats.cities', 'stats.savings'];
const NETWORK_PARTNERS = [
  { n: 'Radhika Multispeciality', c: 'Mathura' },
  { n: 'Taj Care Hospital', c: 'Agra' },
  { n: 'Yamuna Diagnostics', c: 'Mathura' },
  { n: 'Aligarh Medical Centre', c: 'Aligarh' },
];

export default function Home() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [plans, setPlans] = useState(null);
  useEffect(() => { apiGet('/plans').then(setPlans).catch(() => setPlans([])); }, []);
  // Live network preview — real partners from the admin, not hardcoded.
  const [netPartners, setNetPartners] = useState(null);
  useEffect(() => {
    apiGet('/partners?limit=4')
      .then((res) => setNetPartners((res.partners || []).slice(0, 4)))
      .catch(() => setNetPartners([]));
  }, []);
  const minPlanPrice = useMinPlanPrice();

  const steps = getSteps(lang);
  const pillars = getPillars(lang);
  const comparison = getComparison(lang);
  const services = getServices(lang);
  const faqs = getFaqs(lang);
  const partnerTags = t('home.partnerTags');
  const careList = t('home.careList');

  return (
    <>
      <Hero />

      {/* Trust stats band */}
      <div className="border-y border-border bg-primary/[0.03]">
        <div className="container-page grid grid-cols-2 gap-6 py-10 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><s.icon className="h-6 w-6" /></span>
              <div>
                <p className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">{s.text ? `${s.text}${s.suffix}` : <CountUp to={s.value} suffix={s.suffix} />}</p>
                <p className="text-xs text-muted-foreground sm:text-sm"><Morph>{t(STAT_KEYS[i])}</Morph></p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* How it works */}
      <Section>
        <SectionHeading center eyebrow={t('sec.howEyebrow')} title={t('sec.howTitle')} subtitle={t('sec.howSub')} />
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }} className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <motion.div key={step.title} variants={fadeUp} className="relative">
              <Card className="h-full p-7">
                <div className="flex items-center justify-between">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-soft"><step.icon className="h-7 w-7" /></span>
                  <span className="font-display text-5xl font-extrabold text-primary/10">{i + 1}</span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </Section>

      {/* Plans */}
      <Section className="bg-muted/40">
        <SectionHeading center eyebrow={t('sec.plansEyebrow')} title={t('sec.plansTitle')} subtitle={t('sec.plansSub')} />
        <div className="mx-auto mt-14 grid max-w-3xl gap-6 sm:grid-cols-2">
          {plans === null
            ? Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-[520px] rounded-3xl" />)
            : plans.map((p) => <PlanCard key={p.id} plan={p} onSelect={(plan) => navigate(`/checkout/${plan.id}`)} />)}
        </div>
        <p className="mt-8 text-center text-sm text-muted-foreground">{t('common.physicalCard')} · <Link to="/plans" className="font-semibold text-primary hover:underline">{t('common.comparePlans')} →</Link></p>
      </Section>

      {/* Network preview */}
      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow={t('home.netEyebrow')} title={t('home.netTitle')} subtitle={t('home.netSub')} />
            <form action="/network" className="mt-8 flex max-w-md items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-card">
              <Search className="ml-2 h-5 w-5 text-muted-foreground" />
              <input name="q" placeholder={t('home.searchPlaceholder')} className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
              <Button to="/network" size="sm">{t('home.searchBtn')}</Button>
            </form>
            <div className="mt-6 flex flex-wrap gap-2">
              {['Mathura', 'Agra', 'Firozabad', 'Aligarh', 'Hathras'].map((c) => (
                <Link key={c} to={`/network?city=${c}`} className={chipClass(false)}>
                  <MapPin className="h-3.5 w-3.5" /> {c}
                </Link>
              ))}
            </div>
          </div>
          <Reveal className="grid gap-4 sm:grid-cols-2">
            {netPartners === null ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
            ) : netPartners.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border p-8 text-center sm:col-span-2">
                <p className="text-sm text-muted-foreground">{t('home.netEmpty')}</p>
                <Button to="/network" variant="soft" size="sm" className="mt-4">{t('hero.explore')}</Button>
              </div>
            ) : (
              netPartners.map((p, i) => {
                const badge = p.discountText || p.services?.find((s) => s.discount)?.discount || t('home.netDefaultBadge');
                return (
                  <Link key={p.id} to={`/network?city=${encodeURIComponent(p.city || '')}`}>
                    <Card hover className="h-full p-5">
                      <div className="flex items-center gap-3">
                        {p.images?.[0] ? (
                          <img src={p.images[0]} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-xl object-cover ring-2 ring-primary/10" />
                        ) : (
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 text-primary/60"><Building2 className="h-5 w-5" /></span>
                        )}
                        <div className="min-w-0">
                          <h4 className="truncate font-semibold capitalize text-foreground">{p.name}</h4>
                          <p className="flex items-center gap-1 truncate text-xs capitalize text-muted-foreground"><MapPin className="h-3 w-3 shrink-0" /> {p.city}</p>
                        </div>
                      </div>
                      <span className="mt-3 inline-block rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
                        {p.comingSoon ? t('home.netComingSoon') : badge}
                      </span>
                    </Card>
                  </Link>
                );
              })
            )}
          </Reveal>
        </div>
      </Section>

      {/* Services */}
      <Section className="bg-muted/40">
        <SectionHeading center eyebrow={t('home.svcEyebrow')} title={t('home.svcTitle')} subtitle={t('home.svcSub')} />
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {services.map((s) => (
            <Link key={s.slug} to={`/services/${s.slug}`}>
              <Card hover className="group h-full p-5">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><s.icon className="h-5.5 w-5.5" /></span>
                <h4 className="mt-4 text-sm font-bold text-foreground">{s.title}</h4>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{s.short}</p>
              </Card>
            </Link>
          ))}
        </div>
      </Section>

      {/* Why us */}
      <Section>
        <SectionHeading center eyebrow={t('home.whyEyebrow')} title={t('home.whyTitle')} />
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p) => (
            <Reveal key={p.title}>
              <Card className="h-full p-6">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 text-primary"><p.icon className="h-6 w-6" /></span>
                <h3 className="mt-4 font-display font-bold text-foreground">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body.replace('{price}', `₹${minPlanPrice}`)}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Care band with photo */}
      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal className="relative order-2 lg:order-1">
            <div className="overflow-hidden rounded-3xl shadow-lift">
              <img src={IMAGES.hospital} alt="A partner hospital in the network" loading="lazy" className="aspect-[4/3] w-full object-cover" />
            </div>
            {/* overlapping doctor photo */}
            <div className="absolute -left-5 -top-6 hidden w-32 overflow-hidden rounded-2xl border-4 border-background shadow-lift sm:block">
              <img src={IMAGES.careConsult} alt="Doctor consulting a patient" loading="lazy" className="aspect-square w-full object-cover" />
            </div>
            <div className="absolute -bottom-5 -right-4 hidden rounded-2xl border border-border bg-card p-4 shadow-lift sm:block">
              <p className="font-display text-3xl font-extrabold text-primary">50%</p>
              <p className="text-xs text-muted-foreground">{t('home.avgSaving')}</p>
            </div>
          </Reveal>
          <div className="order-1 lg:order-2">
            <SectionHeading eyebrow={t('home.careEyebrow')} title={t('home.careTitle')} subtitle={t('home.careSub')} />
            <ul className="mt-6 space-y-3">
              {careList.map((item) => (
                <li key={item} className="flex items-center gap-3 text-foreground/90">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>{item}
                </li>
              ))}
            </ul>
            <Button to="/plans" size="lg" className="mt-8">{t('common.getCard')} <ArrowRight className="h-4 w-4" /></Button>
          </div>
        </div>
      </Section>

      {/* Comparison */}
      <Section className="bg-muted/40">
        <SectionHeading center eyebrow={t('home.cmpEyebrow')} title={t('home.cmpTitle')} subtitle={t('home.cmpSub')} />
        <Reveal className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="bg-gradient-to-r from-[hsl(150_60%_37%)] to-[hsl(162_55%_30%)] text-white">
                  <th className="p-4 text-left font-bold">Features</th>
                  {comparison.columns.map((c, i) => (
                    <th key={c} className={`p-4 text-center font-bold ${i === 0 ? 'bg-white/15' : ''}`}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparison.rows.map((row) => (
                  <tr key={row.label} className="border-b border-border last:border-0">
                    <td className="p-4 font-medium text-foreground">{row.label}</td>
                    {row.values.map((v, i) => (
                      <td key={i} className={`p-4 text-center ${i === 0 ? 'bg-accent/[0.07]' : ''}`}>
                        {v === true ? <Check className="mx-auto h-5 w-5 text-success" strokeWidth={2.5} /> : v === false ? <X className="mx-auto h-5 w-5 text-muted-foreground/40" /> : <span className={i === 0 ? 'font-semibold text-accent' : 'text-muted-foreground'}>{v}</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
        <p className="mx-auto mt-4 max-w-2xl text-center text-xs text-muted-foreground">{t('common.notInsuranceNote')}</p>
      </Section>

      {/* Testimonials */}
      <Testimonials />

      {/* From the blog */}
      <Section className="bg-muted/40">
        <SectionHeading center eyebrow="Health & savings" title="From the blog" subtitle="Practical, no-jargon guides on saving on everyday healthcare — written for Indian families." />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BLOG_POSTS.slice(0, 3).map((post) => (
            <Link key={post.slug} to={`/blog/${post.slug}`} className="group block">
              <Card hover className="flex h-full flex-col overflow-hidden !p-0">
                <div className="relative h-44 overflow-hidden">
                  <img src={post.image} alt={post.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-accent shadow-sm dark:bg-card/95">{post.tag}</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display font-bold leading-snug text-foreground transition-colors group-hover:text-primary">{post.title}</h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">{post.excerpt}</p>
                  <span className="mt-3 text-sm font-semibold text-primary">Read more →</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-center"><Link to="/blog" className="text-sm font-semibold text-primary hover:underline">View all articles →</Link></p>
      </Section>

      {/* FAQ */}
      <Section>
        <SectionHeading center eyebrow={t('sec.faqEyebrow')} title={t('sec.faqTitle')} />
        <div className="mt-12"><FaqAccordion items={faqs.slice(0, 6)} /></div>
        <p className="mt-6 text-center text-sm text-muted-foreground"><Link to="/faq" className="font-semibold text-primary hover:underline">{t('common.seeAllFaqs')} →</Link></p>
      </Section>

      {/* CTA band */}
      <section className="relative overflow-hidden">
        <div className="container-page pb-20">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,hsl(216_84%_34%),hsl(176_58%_40%))] px-6 py-14 text-center text-white shadow-lift sm:px-12 sm:py-16">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
              <Eyebrow className="justify-center text-white/80">{t('common.startToday')}</Eyebrow>
              <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t('home.ctaTitle')}</h2>
              <p className="mx-auto mt-4 max-w-xl text-white/80">{t('home.ctaSub')}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button to="/plans" variant="white" size="lg">{t('common.getCard')} <ArrowRight className="h-4.5 w-4.5" /></Button>
                <Button to="/contact" variant="glass" size="lg">{t('common.talkToUs')}</Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
