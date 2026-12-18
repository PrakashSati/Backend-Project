import { Check, Star, Users, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { inr } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n.jsx';
import { localizePlan } from '@/lib/planLocale';

export function PlanCard({ plan: rawPlan, onSelect, ctaLabel }) {
  const { t, lang } = useI18n();
  const plan = localizePlan(rawPlan, lang);
  const label = ctaLabel || t('common.choosePlan');
  const featured = plan.highlight;
  const perMonth = Math.round(plan.priceRupees / 12);
  return (
    <div
      className={cn(
        'group relative flex flex-col rounded-3xl border p-6 transition-all duration-300 sm:p-8',
        featured
          ? 'border-transparent bg-gradient-to-b from-primary/[0.09] via-card to-accent/[0.07] shadow-[0_28px_64px_-28px_hsl(var(--primary)/0.5)] ring-1 ring-primary/30 lg:-translate-y-3'
          : 'border-border bg-card shadow-card hover:-translate-y-1 hover:border-primary/30 hover:shadow-lift'
      )}
    >
      {featured && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-primary to-accent px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_8px_22px_-6px_hsl(var(--primary)/0.7)]">
            <Star className="h-3.5 w-3.5 fill-current" /> {t('plans.mostPopular')}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-xl font-bold text-foreground">{plan.name}</h3>
        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-xs font-semibold text-muted-foreground">
          <Users className="h-3.5 w-3.5" /> {plan.memberCap}
        </span>
      </div>
      <p className="mt-1.5 text-sm text-muted-foreground">{plan.tagline}</p>

      <div className="mt-6 flex items-end gap-1.5">
        <span className={cn('font-display text-5xl font-extrabold tracking-tight', featured ? 'text-gradient' : 'text-foreground')}>
          {inr(plan.priceRupees)}
        </span>
        <span className="mb-1.5 text-sm font-medium text-muted-foreground">{t('common.perYear')}</span>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-md bg-accent/10 px-2 py-1 font-semibold text-accent">≈ {inr(perMonth)}/{t('common.month')}</span>
        <span className="text-muted-foreground">{t('common.gstIncluded')} · {t('common.upTo')} {plan.memberCap} {t('common.members')}</span>
      </div>

      <div className="my-6 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <ul className="flex-1 space-y-3">
        {plan.features.map((f, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm text-foreground/90">
            <span className={cn('mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full', featured ? 'bg-gradient-to-br from-primary to-accent text-white' : 'bg-primary/10 text-primary')}>
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
            {f}
          </li>
        ))}
      </ul>

      <Button
        onClick={() => onSelect?.(plan)}
        to={onSelect ? undefined : '/plans'}
        variant={featured ? 'gradient' : 'outline'}
        size="lg"
        className="mt-8 w-full"
      >
        {label} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Button>
    </div>
  );
}
