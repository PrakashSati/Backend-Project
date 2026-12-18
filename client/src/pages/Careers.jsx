import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Clock, Briefcase, Mail, Heart, TrendingUp, Users } from 'lucide-react';
import { Section, SectionHeading, Reveal, Eyebrow, Card, Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { useConfig } from '@/lib/useConfig';
import { fadeUp, stagger } from '@/lib/motion';
import { useI18n } from '@/lib/i18n.jsx';

// Icons for the three values, in display order. The copy lives in the strings
// module (careers.values); icons stay here since they aren't serialisable text.
const VALUE_ICONS = [Heart, TrendingUp, Users];

export default function Careers() {
  const { t } = useI18n();
  const config = useConfig();
  const careersEmail = config.email?.info || config.email?.support || 'info@arogyabachat.com';
  const mailto = (role) =>
    `mailto:${careersEmail}?subject=${encodeURIComponent(role ? `Application: ${role}` : 'Career enquiry — Arogya Bachat')}&body=${encodeURIComponent(
      `Hi Arogya Bachat team,\n\nI'd like to apply${role ? ` for the ${role} role` : ''}. My resume is attached.\n\nName:\nPhone:\nCity:\n\nThank you.`
    )}`;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-glow pt-28 pb-12 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:22px_22px] opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
        <div className="container-page relative text-center">
          <Reveal><Eyebrow className="justify-center">{t('careers.heroEyebrow')}</Eyebrow></Reveal>
          <Reveal delay={0.05}>
            <h1 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
              {t('careers.heroA')}<span className="text-gradient">{t('careers.heroHi')}</span>{t('careers.heroB')}
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {t('careers.heroSub')}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <Section className="pt-6">
        <div className="grid gap-6 md:grid-cols-3">
          {t('careers.values').map((v, i) => {
            const Icon = VALUE_ICONS[i];
            return (
              <Reveal key={v.title}>
                <Card className="h-full p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 text-primary"><Icon className="h-6 w-6" /></span>
                  <h3 className="mt-4 font-display font-bold text-foreground">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.body}</p>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* Open roles */}
      <Section className="bg-muted/40 pt-4">
        <SectionHeading center eyebrow={t('careers.rolesEyebrow')} title={t('careers.rolesTitle')} subtitle={t('careers.rolesSub')} />
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-2"
        >
          {t('careers.roles').map((r) => (
            <motion.div key={r.title} variants={fadeUp}>
              <Card className="flex h-full flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-foreground">{r.title}</h3>
                    <Badge tone="primary" className="mt-2"><Briefcase className="h-3.5 w-3.5" /> {r.department}</Badge>
                  </div>
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{r.description}</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-primary" /> {r.location}</span>
                  <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-primary" /> {r.type}</span>
                </div>
                <Button href={mailto(r.title)} variant="outline" className="mt-5 w-full">
                  {t('careers.applyNow')} <ArrowRight className="h-4 w-4" />
                </Button>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </Section>

      {/* Resume CTA */}
      <Section>
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,hsl(216_84%_34%),hsl(176_58%_40%))] px-6 py-14 text-center text-white shadow-lift sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/15 text-white backdrop-blur">
              <Mail className="h-7 w-7" />
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t('careers.resumeTitle')}</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/80">
              {t('careers.resumeBodyA')}<span className="font-semibold text-white">{careersEmail}</span>{t('careers.resumeBodyB')}
            </p>
            <div className="mt-8 flex justify-center">
              <Button href={mailto('')} variant="white" size="lg">
                <Mail className="h-4.5 w-4.5" /> {t('careers.sendResume')}
              </Button>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
