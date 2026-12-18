import { Link } from 'react-router-dom';
import { ShieldCheck, Wallet, HeartPulse, Users } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { MembershipCardVisual } from '@/components/marketing/MembershipCardVisual';
import { useMinPlanPrice } from '@/lib/useMinPlanPrice';

// Split auth layout: form on the left, a branded reassurance panel on the right.
export default function AuthLayout({ children, title, subtitle }) {
  const minPlanPrice = useMinPlanPrice();
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Form side */}
      <div className="flex flex-col px-5 py-8 sm:px-10">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </div>
        </div>
        <p className="text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Arogya Bachat · Not insurance — a discount membership</p>
      </div>

      {/* Brand side */}
      <div className="relative hidden overflow-hidden bg-[linear-gradient(150deg,hsl(216_84%_30%),hsl(176_58%_38%)_60%,hsl(150_62%_37%))] lg:block">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex h-full flex-col justify-center px-12 text-white">
          <h2 className="max-w-md font-display text-3xl font-extrabold leading-tight">Healthcare your whole family can actually afford</h2>
          <p className="mt-3 max-w-md text-white/80">Save up to 50% at 2,000+ partner hospitals, labs and pharmacies — with one membership card.</p>

          <div className="mt-8 max-w-sm">
            <MembershipCardVisual holderName="Rahul Verma" planName="Gold Family" cardId="AB-2026-7K9QXY" validThru="2027-07-15" coveredCount={4} />
          </div>

          <ul className="mt-8 space-y-3 text-sm">
            {[
              { icon: Wallet, t: `Plans from ₹${minPlanPrice}/year for the whole family` },
              { icon: ShieldCheck, t: 'No claims, no paperwork, instant discounts' },
              { icon: Users, t: 'Cover up to 4 family members on one card' },
              { icon: HeartPulse, t: 'Digital card issued the moment you pay' },
            ].map((f, i) => (
              <li key={i} className="flex items-center gap-3 text-white/90">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/15"><f.icon className="h-4 w-4" /></span>
                {f.t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
