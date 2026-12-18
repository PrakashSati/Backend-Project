import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronRight, Target, Quote, HeartPulse, X, Mail, MapPin, Phone, ExternalLink, ShieldCheck } from 'lucide-react';
import { CountUp } from '@/components/marketing/CountUp';
import { Section, SectionHeading, Reveal, Eyebrow, Card } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { STATS, getPillars } from '@/data/content';
import { DOCUMENTS } from '@/data/documents';
import { IMAGES } from '@/data/media';
import { apiGet } from '@/lib/api';
import { useConfig } from '@/lib/useConfig';
import { useI18n } from '@/lib/i18n.jsx';
import { initials } from '@/lib/format';
import { fadeUp, stagger } from '@/lib/motion';

const STAT_KEYS = ['stats.families', 'stats.partners', 'stats.cities', 'stats.savings'];

// Leader profile pop-up (same explore-on-click behaviour as the partner cards).
function LeaderModal({ leader, onClose }) {
  useEffect(() => {
    if (!leader) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [leader, onClose]);

  if (!leader) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] overflow-y-auto">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-lift">
          <div className="relative bg-gradient-to-br from-primary to-accent px-6 pb-6 pt-8 text-white">
            <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/20 text-white transition-colors hover:bg-white/30">
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-4">
              {leader.image ? (
                <img src={leader.image} alt={leader.name} className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-white/30" />
              ) : (
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white/20 font-display text-2xl font-extrabold">{initials(leader.name)}</span>
              )}
              <div>
                <h3 className="font-display text-xl font-bold">{leader.name}</h3>
                <p className="text-white/85">{leader.role}</p>
              </div>
            </div>
          </div>
          <div className="max-h-[55vh] overflow-y-auto p-6">
            <p className="text-[15px] leading-relaxed text-muted-foreground">{leader.bio || leader.blurb}</p>
            {leader.focus?.length > 0 && (
              <div className="mt-5">
                <h4 className="text-sm font-bold text-foreground">Focus areas</h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {leader.focus.map((f) => <span key={f} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{f}</span>)}
                </div>
              </div>
            )}
            {leader.email && (
              <a href={`mailto:${leader.email}`} className="mt-6 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary">
                <Mail className="h-4 w-4" /> {leader.email}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function About() {
  const config = useConfig();
  const brand = config.brand || 'Arogya Bachat';
  const { t, lang } = useI18n();
  const pillars = getPillars(lang);
  const [leader, setLeader] = useState(null);
  // Admin-managed leaders (with photos); fall back to the built-in copy if none.
  const [apiLeaders, setApiLeaders] = useState(null);
  useEffect(() => {
    apiGet('/leaders').then((res) => setApiLeaders(res.leaders || [])).catch(() => setApiLeaders([]));
  }, []);
  const team = apiLeaders && apiLeaders.length ? apiLeaders : t('about.team');

  const offices = [config.offices?.corporate, config.offices?.regional].filter(Boolean);
  const mapAddress = offices[0] ? offices[0].lines.join(', ') : 'Mathura, Uttar Pradesh, India';
  const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(mapAddress)}&output=embed`;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-glow pt-28 pb-14 sm:pt-32 sm:pb-16">
        <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:22px_22px] opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
        <div className="container-page relative text-center">
          <Reveal><Eyebrow className="justify-center">{t('about.heroEyebrow')}</Eyebrow></Reveal>
          <Reveal delay={0.05}>
            <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
              {t('about.heroA')}<span className="text-gradient">{t('about.heroHi')}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {brand} {t('about.heroLead')}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Story + mission */}
      <Section className="pt-6">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>{t('about.storyEyebrow')}</Eyebrow>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-foreground">{t('about.storyTitle')}</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-muted-foreground">
              <p>
                {t('about.storyP1')}
              </p>
              <p>
                {brand} {t('about.storyP2')}
              </p>
              <p>
                {t('about.storyP3')}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mb-6 overflow-hidden rounded-3xl shadow-lift">
              <img src={IMAGES.careElderly} alt="A caregiver supporting an elderly patient" loading="lazy" className="aspect-[16/10] w-full object-cover" />
            </div>
            <Card className="relative overflow-hidden p-8">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-soft">
                <Target className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-xl font-bold text-foreground">{t('about.missionTitle')}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                {t('about.missionBody')}
              </p>

              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-border bg-muted/40 p-4">
                <Quote className="h-6 w-6 shrink-0 text-primary/40" />
                <p className="text-sm italic leading-relaxed text-foreground/80">
                  “{t('about.missionQuote')}”
                </p>
              </div>
            </Card>
          </Reveal>
        </div>
      </Section>

      {/* Stats band */}
      <div className="border-y border-border bg-primary/[0.03]">
        <div className="container-page grid grid-cols-2 gap-6 py-12 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><s.icon className="h-6 w-6" /></span>
              <div>
                <p className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">{s.text ? `${s.text}${s.suffix}` : <CountUp to={s.value} suffix={s.suffix} />}</p>
                <p className="text-xs text-muted-foreground sm:text-sm">{t(STAT_KEYS[i])}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Values / pillars */}
      <Section>
        <SectionHeading center eyebrow={t('about.valuesEyebrow')} title={t('about.valuesTitle')} subtitle={t('about.valuesSub')} />
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p) => (
            <Reveal key={p.title}>
              <Card className="h-full p-6">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 text-primary"><p.icon className="h-6 w-6" /></span>
                <h3 className="mt-4 font-display font-bold text-foreground">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Certificates & registrations — alternating content ↔ preview rows */}
      {DOCUMENTS.length > 0 && (
        <Section>
          <SectionHeading center eyebrow="Trust &amp; compliance" title="Certificates &amp; registrations" subtitle="We're a registered Indian business — here are our official credentials." />
          <div className="mx-auto mt-14 max-w-5xl space-y-16">
            {DOCUMENTS.map((d, i) => (
              <Reveal key={d.file}>
                <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
                  {/* Content */}
                  <div className={i % 2 === 1 ? 'lg:order-2' : ''}>
                    {d.badge && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                        <ShieldCheck className="h-3.5 w-3.5" /> {d.badge}
                      </span>
                    )}
                    <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{d.title}</h3>
                    {d.meta && <p className="mt-1.5 text-sm font-semibold text-accent">{d.meta}</p>}
                    {d.body && <p className="mt-4 text-base leading-relaxed text-muted-foreground">{d.body}</p>}
                    <Button href={d.file} target="_blank" rel="noreferrer" className="mt-6">
                      View certificate <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                  {/* Preview */}
                  <div className={i % 2 === 1 ? 'lg:order-1' : ''}>
                    <a href={d.file} target="_blank" rel="noreferrer" title={`Open ${d.title}`}
                      className="group block overflow-hidden rounded-3xl border border-border bg-muted shadow-lift">
                      <div className="relative aspect-[4/3] w-full">
                        {d.image ? (
                          <img src={d.image} alt={d.title} loading="lazy" className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]" />
                        ) : (
                          <iframe title={d.title} src={`${d.file}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`} className="pointer-events-none absolute inset-0 h-full w-full" />
                        )}
                        <span className="pointer-events-none absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-lg bg-white/90 text-primary shadow-sm backdrop-blur dark:bg-card/90">
                          <ExternalLink className="h-4.5 w-4.5" />
                        </span>
                      </div>
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      {/* Office + map */}
      <Section className={DOCUMENTS.length > 0 ? 'bg-muted/40' : ''}>
        <SectionHeading center eyebrow="Visit us" title="Where to find us" subtitle="Come say hello, or reach us anytime — we're here to help." />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.5fr]">
          <div className="space-y-4">
            {offices.map((o) => (
              <Card key={o.label} className="p-6">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><MapPin className="h-5 w-5" /></span>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">{o.label}</h3>
                    <address className="mt-1 not-italic text-sm leading-relaxed text-muted-foreground">
                      {o.lines.map((line, i) => <span key={i} className="block">{line}</span>)}
                    </address>
                  </div>
                </div>
              </Card>
            ))}
            <Card className="p-6">
              <div className="space-y-3 text-sm">
                {config.phone?.support && (
                  <a href={`tel:${String(config.phone.support).replace(/\D/g, '')}`} className="flex items-center gap-3 text-muted-foreground transition-colors hover:text-primary">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Phone className="h-5 w-5" /></span>
                    <span className="font-semibold text-foreground">{config.phone.support}</span>
                  </a>
                )}
                {config.email?.support && (
                  <a href={`mailto:${config.email.support}`} className="flex items-center gap-3 text-muted-foreground transition-colors hover:text-primary">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Mail className="h-5 w-5" /></span>
                    <span className="font-semibold text-foreground">{config.email.support}</span>
                  </a>
                )}
              </div>
            </Card>
          </div>
          <div className="overflow-hidden rounded-2xl border border-border shadow-card">
            <iframe title="Arogya Bachat location" src={mapEmbed} className="h-full min-h-[340px] w-full" style={{ border: 0 }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </div>
        </div>
      </Section>

      {/* Leadership */}
      <Section className="bg-muted/40">
        <SectionHeading center eyebrow={t('about.teamEyebrow')} title={t('about.teamTitle')} subtitle={t('about.teamSub')} />
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="mx-auto mt-12 grid max-w-3xl gap-6 sm:grid-cols-2"
        >
          {team.map((m) => (
            <motion.div key={m.name} variants={fadeUp}>
              <Card
                hover
                onClick={() => setLeader(m)}
                className="group flex h-full cursor-pointer flex-col items-center p-7 text-center"
              >
                {m.image ? (
                  <img src={m.image} alt={m.name} loading="lazy" className="h-20 w-20 rounded-full object-cover shadow-soft ring-2 ring-primary/10" />
                ) : (
                  <span className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-primary to-accent font-display text-2xl font-extrabold text-white shadow-soft">
                    {initials(m.name)}
                  </span>
                )}
                <h3 className="mt-5 font-display text-lg font-bold text-foreground">{m.name}</h3>
                <p className="mt-0.5 text-sm font-semibold text-primary">{m.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{m.blurb}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary opacity-80 transition-opacity group-hover:opacity-100">
                  View profile <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </Section>

      {/* CTA band */}
      <section className="relative overflow-hidden">
        <div className="container-page py-20">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,hsl(216_84%_34%),hsl(176_58%_40%))] px-6 py-14 text-center text-white shadow-lift sm:px-12 sm:py-16">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold backdrop-blur">
                <HeartPulse className="h-3.5 w-3.5" /> {t('about.ctaBadge')}
              </span>
              <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t('about.ctaTitle')}</h2>
              <p className="mx-auto mt-4 max-w-xl text-white/80">{t('about.ctaSub')}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button to="/plans" variant="white" size="lg">{t('common.getCard')} <ArrowRight className="h-4.5 w-4.5" /></Button>
                <Button to="/contact" variant="glass" size="lg">{t('common.talkToUs')}</Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <LeaderModal leader={leader} onClose={() => setLeader(null)} />
    </>
  );
}
