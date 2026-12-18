import { Star, Quote } from 'lucide-react';
import { SectionHeading } from '@/components/ui/primitives';
import { getTestimonials } from '@/data/media';
import { useI18n } from '@/lib/i18n.jsx';
import { cn } from '@/lib/utils';

function TCard({ t }) {
  return (
    <figure className="flex h-full w-[340px] shrink-0 flex-col rounded-2xl border border-border bg-card p-6 shadow-card">
      <Quote className="h-7 w-7 text-primary/25" />
      <div className="mt-2 flex gap-0.5 text-gold">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className={`h-4 w-4 ${i < t.rating ? 'fill-current' : 'text-muted-foreground/25'}`} />
        ))}
      </div>
      <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed text-foreground/90">"{t.quote}"</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
        <img src={t.avatar} alt={t.name} loading="lazy" className="h-11 w-11 rounded-full object-cover ring-2 ring-primary/10" />
        <div>
          <p className="font-semibold text-foreground">{t.name}</p>
          <p className="text-xs text-muted-foreground">{t.city}</p>
        </div>
      </figcaption>
    </figure>
  );
}

// One infinite marquee row. Content is duplicated once so the -50% translate
// loops seamlessly. `reverse` runs it the other way; hovering pauses (CSS).
function Row({ items, reverse }) {
  const loop = [...items, ...items];
  return (
    <div className="relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
      <div className={cn('marquee-track flex w-max shrink-0 gap-5 pr-5 animate-marquee', reverse && '[animation-direction:reverse]')}>
        {loop.map((t, i) => <TCard key={i} t={t} />)}
      </div>
    </div>
  );
}

export default function Testimonials() {
  const { t, lang } = useI18n();
  const TESTIMONIALS = getTestimonials(lang);
  const half = Math.ceil(TESTIMONIALS.length / 2);
  return (
    <section className="overflow-hidden bg-muted/40 py-16 sm:py-24">
      <div className="container-page">
        <SectionHeading center eyebrow={t('sec.tEyebrow')} title={t('sec.tTitle')} subtitle={t('sec.tSub')} />
      </div>
      <div className="mt-14 flex flex-col gap-5">
        <Row items={TESTIMONIALS.slice(0, half)} />
        <Row items={TESTIMONIALS.slice(half)} reverse />
      </div>
    </section>
  );
}
