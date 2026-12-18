import { Link } from 'react-router-dom';
import { Home, ArrowRight, Search, LifeBuoy } from 'lucide-react';
import { Reveal } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';

const LINKS = [
  { label: 'Membership plans', to: '/plans' },
  { label: 'Our network', to: '/network' },
  { label: 'Services', to: '/services' },
  { label: 'Contact us', to: '/contact' },
];

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-hero-glow pt-28 pb-16 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:22px_22px] opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
      <div className="container-page relative">
        <div className="mx-auto max-w-xl text-center">
          <Reveal>
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white/70 shadow-soft backdrop-blur">
              <img src="/img/logo-mark.png" alt="Arogya Bachat" className="h-11 w-11 object-contain" />
            </span>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="mt-8 font-display text-7xl font-extrabold tracking-tight text-gradient sm:text-8xl">404</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-4 font-display text-2xl font-bold text-foreground sm:text-3xl">This page took a sick day</h1>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
              The page you're looking for doesn't exist or may have moved. Let's get you back to something healthy.
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button to="/" size="lg"><Home className="h-4.5 w-4.5" /> Back to home</Button>
              <Button to="/network" variant="outline" size="lg"><Search className="h-4.5 w-4.5" /> Find a partner</Button>
            </div>
          </Reveal>

          <Reveal delay={0.25}>
            <div className="mt-10 border-t border-border pt-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Popular pages</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {LINKS.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white/60 px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary dark:bg-white/[0.04]"
                  >
                    {l.label} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.3}>
            <p className="mt-8 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <LifeBuoy className="h-3.5 w-3.5" /> Need help? <Link to="/contact" className="font-semibold text-primary hover:underline">Contact our team</Link>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
