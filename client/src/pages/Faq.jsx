import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { FaqAccordion } from '@/components/marketing/FaqAccordion';
import { Section, Reveal, Eyebrow } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { getFaqs } from '@/data/faqs';
import { useConfig } from '@/lib/useConfig';
import { useI18n } from '@/lib/i18n.jsx';

const digits = (s) => String(s || '').replace(/\D/g, '');

export default function Faq() {
  const config = useConfig();
  const { t, lang } = useI18n();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-glow pt-28 pb-12 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:22px_22px] opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
        <div className="container-page relative text-center">
          <Reveal><Eyebrow className="justify-center">{t('faq.heroEyebrow')}</Eyebrow></Reveal>
          <Reveal delay={0.05}>
            <h1 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
              {t('faq.heroA')}<span className="text-gradient">{t('faq.heroHi')}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {t('faq.heroSub')}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Accordion */}
      <Section className="pt-8">
        <FaqAccordion items={getFaqs(lang)} />

        {/* Still have questions */}
        <Reveal className="mx-auto mt-14 max-w-3xl">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 text-center shadow-card sm:p-10">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
              <MessageCircle className="h-7 w-7" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold text-foreground">{t('faq.ctaTitle')}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {t('faq.ctaSub')}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button to="/contact" size="lg">{t('faq.contactUs')} <ArrowRight className="h-4.5 w-4.5" /></Button>
              {config.phone?.support && (
                <Button href={`tel:${digits(config.phone.support)}`} variant="outline" size="lg">
                  <Phone className="h-4.5 w-4.5" /> {config.phone.support}
                </Button>
              )}
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
