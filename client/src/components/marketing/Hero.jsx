import { motion } from 'framer-motion';
import { ArrowRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { MembershipCardVisual } from './MembershipCardVisual';
import { fadeUp, stagger } from '@/lib/motion';
import { initials } from '@/lib/format';
import { useI18n } from '@/lib/i18n.jsx';
import { Morph } from '@/components/ui/Morph';
import { RotatingHeadline } from '@/components/ui/RotatingHeadline';

const AVATARS = ['Aarav', 'Priya', 'Rahul', 'Sana'];

export default function Hero() {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden bg-hero-glow pt-32 sm:pt-36 lg:pt-40">
      <div className="container-page relative grid items-center gap-12 pb-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-24">
        {/* Copy */}
        <motion.div variants={stagger} initial="hidden" animate="show">
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
              </span>
              <Morph>{t('hero.badge')}</Morph>
            </span>
          </motion.div>

          <motion.h1 variants={fadeUp} className="mt-5 flex min-h-[5rem] items-start font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:min-h-[6.75rem] sm:text-5xl lg:min-h-[8.5rem] lg:text-6xl">
            <RotatingHeadline items={t('hero.headlines')} />
          </motion.h1>

          <motion.p variants={fadeUp} className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            <Morph>{t('hero.subtitle')}</Morph>
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-3">
            <Button to="/plans" size="lg" className="group shadow-glow">
              <Morph>{t('hero.getCard')}</Morph> <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-0.5" />
            </Button>
            <Button to="/network" variant="outline" size="lg"><Morph>{t('hero.explore')}</Morph></Button>
          </motion.div>

          <motion.div variants={fadeUp} className="mt-8 flex items-center">
            <div className="flex -space-x-2">
              {AVATARS.map((n, i) => (
                <span key={i} className="grid h-9 w-9 place-items-center rounded-full border-2 border-background bg-gradient-to-br from-primary to-accent text-xs font-bold text-white">{initials(n)}</span>
              ))}
            </div>
            <div className="ml-3 text-sm">
              <div className="flex items-center gap-0.5 text-gold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}</div>
              <p className="text-muted-foreground">{t('hero.trusted')} <strong className="text-foreground">{t('hero.familiesCount')}</strong> {t('hero.families')}</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Membership card — the only element on the right */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          className="mx-auto w-full max-w-sm sm:max-w-md"
        >
          <div className="animate-float-slow">
            <MembershipCardVisual holderName="Rahul Sharma" planName="Gold Family" cardId="AB-2026-7K9QXY" validThru="2027-07-15" coveredCount={4} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
