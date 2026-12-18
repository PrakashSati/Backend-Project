import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Section, Reveal, Eyebrow } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { getServices } from '@/data/services';
import { fadeUp, stagger } from '@/lib/motion';
import { useI18n } from '@/lib/i18n.jsx';

export default function Services() {
  const { t, lang } = useI18n();
  const services = getServices(lang);
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-glow pt-28 pb-14 sm:pt-32 sm:pb-16">
        <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:22px_22px] opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
        <div className="container-page relative text-center">
          <Reveal><Eyebrow className="justify-center">{t('services.eyebrow')}</Eyebrow></Reveal>
          <Reveal delay={0.05}>
            <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
              {t('services.heroA')}<span className="text-gradient">{t('services.heroHi')}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {t('services.heroSub')}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Services grid */}
      <Section className="pt-4">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {services.map((s, i) => (
            <motion.div key={s.slug} variants={fadeUp}>
              <Link to={`/services/${s.slug}`} className="group block h-full">
                <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_22px_50px_-22px_hsl(var(--primary)/0.45)]">
                  {/* soft corner glow on hover */}
                  <div aria-hidden className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br from-primary/25 to-accent/20 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="relative flex items-center justify-between">
                    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary/12 to-accent/12 text-primary ring-1 ring-inset ring-primary/10 transition-all duration-300 group-hover:from-primary group-hover:to-accent group-hover:text-white group-hover:shadow-[0_8px_20px_-6px_hsl(var(--primary)/0.55)] group-hover:ring-white/20">
                      <s.icon className="h-7 w-7" />
                    </span>
                    <span className="font-display text-2xl font-extrabold text-muted-foreground/15 transition-colors duration-300 group-hover:text-primary/25">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="relative mt-5 font-display text-lg font-bold text-foreground transition-colors duration-300 group-hover:text-primary">{s.title}</h3>
                  <p className="relative mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">{s.short}</p>
                  <div className="relative mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
                    <span className="text-sm font-semibold text-primary/90">{s.focus}</span>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-primary/50 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </Section>

      {/* CTA band */}
      <section className="relative overflow-hidden">
        <div className="container-page pb-20">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,hsl(216_84%_34%),hsl(176_58%_40%))] px-6 py-14 text-center text-white shadow-lift sm:px-12 sm:py-16">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
              <Eyebrow className="justify-center text-white/80">{t('services.ctaEyebrow')}</Eyebrow>
              <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t('services.ctaTitle')}</h2>
              <p className="mx-auto mt-4 max-w-xl text-white/80">{t('services.ctaSub')}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button to="/plans" variant="white" size="lg">{t('services.viewPlans')} <ArrowRight className="h-4.5 w-4.5" /></Button>
                <Button to="/network" variant="glass" size="lg">{t('services.findPartner')}</Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
