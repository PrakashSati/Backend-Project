import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ChevronRight, HeartPulse, ShieldCheck, Compass } from 'lucide-react';
import { Section, Reveal, Eyebrow, Card } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { getServices, getService } from '@/data/services';
import { useI18n } from '@/lib/i18n.jsx';

function NotFound() {
  const { t } = useI18n();
  return (
    <Section className="pt-32">
      <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-border bg-card p-10 text-center shadow-card">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary">
          <Compass className="h-8 w-8" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-foreground">{t('services.nfTitle')}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t('services.nfBody')}
        </p>
        <Button to="/services" className="mt-6">
          <ArrowLeft className="h-4 w-4" /> {t('services.backAll')}
        </Button>
      </div>
    </Section>
  );
}

export default function ServiceDetail() {
  const { slug } = useParams();
  const { t, lang } = useI18n();
  const service = getService(slug, lang);

  if (!service) return <NotFound />;

  const Icon = service.icon;
  const shortName = service.title.split(' — ')[0];
  const related = getServices(lang).filter((s) => s.slug !== service.slug).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-glow pt-28 pb-12 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:22px_22px] opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
        <div className="container-page relative">
          <Reveal>
            <Link to="/services" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
              <ArrowLeft className="h-4 w-4" /> {t('services.allServices')}
            </Link>
          </Reveal>
          <div className="mt-6 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <Reveal>
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-primary to-accent text-white shadow-soft">
                <Icon className="h-8 w-8" />
              </span>
            </Reveal>
            <div>
              <Reveal delay={0.05}>
                <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">{service.title}</h1>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-2 text-lg font-medium text-primary/90">{service.focus}</p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <Section className="pt-10">
        <div className="grid gap-10 lg:grid-cols-[1.7fr_1fr]">
          {/* Main column */}
          <div>
            <Reveal>
              <Eyebrow>{t('services.overview')}</Eyebrow>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{service.overview}</p>
            </Reveal>

            {/* Departments */}
            <div className="mt-12">
              <Reveal>
                <h2 className="font-display text-xl font-bold text-foreground">{t('services.deptTitle')}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t('services.deptSub')}</p>
              </Reveal>
              <Reveal className="mt-5 flex flex-wrap gap-2.5">
                {service.departments.map((d) => (
                  <span key={d} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white/60 px-3.5 py-1.5 text-sm font-medium text-foreground/80 dark:bg-white/[0.04]">
                    <ChevronRight className="h-3.5 w-3.5 text-primary" /> {d}
                  </span>
                ))}
              </Reveal>
            </div>

            {/* Key features */}
            <div className="mt-12">
              <Reveal>
                <h2 className="font-display text-xl font-bold text-foreground">{t('services.featuresTitle')}</h2>
              </Reveal>
              <Reveal className="mt-5 grid gap-3 sm:grid-cols-2">
                {service.features.map((f) => (
                  <div key={f} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-card">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-success/12 text-success">
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                    <span className="text-sm font-medium text-foreground/90">{f}</span>
                  </div>
                ))}
              </Reveal>
            </div>

            {/* Enquire CTA */}
            <Reveal className="mt-10">
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-muted/40 p-6 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-lg font-bold text-foreground">{t('services.enquireTitle').replace('{name}', shortName)}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{t('services.enquireSub')}</p>
                </div>
                <Button to="/contact" variant="primary" className="shrink-0">{t('services.enquireBtn')} <ArrowRight className="h-4 w-4" /></Button>
              </div>
            </Reveal>
          </div>

          {/* Sidebar */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Card className="overflow-hidden p-0">
              <div className="bg-[linear-gradient(135deg,hsl(216_84%_34%),hsl(176_58%_40%))] p-6 text-white">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                  <ShieldCheck className="h-3.5 w-3.5" /> {t('services.included')}
                </span>
                <h3 className="mt-4 font-display text-xl font-bold">{t('services.saveOn').replace('{name}', shortName)}</h3>
                <p className="mt-2 text-sm text-white/80">{t('services.sidebarSub')}</p>
              </div>
              <div className="space-y-3 p-6">
                <Button to="/plans" size="lg" className="w-full">{t('services.viewMembership')} <ArrowRight className="h-4 w-4" /></Button>
                <Button to="/network" variant="outline" size="lg" className="w-full">{t('services.findPartnerNear')}</Button>
                <div className="flex items-center gap-2 pt-2 text-xs text-muted-foreground">
                  <HeartPulse className="h-4 w-4 text-primary" /> {t('services.instantNote')}
                </div>
              </div>
            </Card>
          </aside>
        </div>

        {/* Explore more */}
        <div className="mt-16 border-t border-border pt-12">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-xl font-bold text-foreground">{t('services.exploreMore')}</h2>
            <Link to="/services" className="text-sm font-semibold text-primary hover:underline">{t('services.viewAll')} →</Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {related.map((s) => (
              <Link key={s.slug} to={`/services/${s.slug}`} className="group block h-full">
                <Card hover className="flex h-full flex-col p-5">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <s.icon className="h-5.5 w-5.5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-foreground">{s.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{s.short}</p>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
