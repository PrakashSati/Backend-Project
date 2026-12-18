import { useState } from 'react';
import { ShieldCheck, Users, RotateCw, Globe, Mail } from 'lucide-react';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { getCardDesign } from '@/data/cardDesigns';

// The premium membership card — used as the hero mockup, the interactive card in
// the member area, and (via `face`) the flat front/back panels captured for the
// printable "cut-out" PDF. Carries NO sensitive data by design.
//
// Modes:
//   • default        → interactive: flips (hover on desktop / tap on mobile) to
//                       a back face with the key terms + contact.
//   • face="front"   → a single flat front panel (no 3D) — for PDF capture.
//   • face="back"    → a single flat back panel  (no 3D) — for PDF capture.
export function MembershipCardVisual({
  holderName = 'Your Name',
  planName = 'Gold Family',
  cardId = 'AB-2026-XXXXXX',
  validThru,
  coveredCount = 6,
  qr,
  className,
  status = 'active',
  flippable = true,
  design = 'emerald',
  face, // undefined | 'front' | 'back'
}) {
  const [flipped, setFlipped] = useState(false);
  const theme = getCardDesign(design);

  const statusTone = {
    active: 'bg-emerald-400/90 text-emerald-950',
    pending: 'bg-amber-300/90 text-amber-950',
    expired: 'bg-amber-400/90 text-amber-950',
    suspended: 'bg-red-400/90 text-red-950',
    cancelled: 'bg-red-400/90 text-red-950',
  }[status];

  const showFlipHint = !face && flippable;

  // ── Front panel ─────────────────────────────────────────────────────────────
  const FrontPanel = ({ absolute }) => (
    <div
      className={cn(
        'overflow-hidden rounded-3xl p-6 text-white shadow-lift',
        absolute ? 'absolute inset-0 [backface-visibility:hidden]' : 'relative h-full w-full'
      )}
      style={{ background: theme.front }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-30 [background:radial-gradient(120%_120%_at_100%_0%,rgba(255,255,255,0.25),transparent_45%)]" />
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/25 blur-2xl" />

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-white p-1 shadow-sm">
              <img src="/img/logo-mark.png" alt="" className="h-full w-full object-contain" />
            </div>
            <div>
              <p className="font-display text-sm font-extrabold leading-tight">Arogya Bachat</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/70">Health Membership</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {showFlipHint && <RotateCw className="h-3.5 w-3.5 text-white/55" title="Tap to flip" />}
            <span className={cn('rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide', statusTone)}>{status}</span>
          </div>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/60">Member</p>
            <p className="truncate font-display text-xl font-bold">{holderName}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/80">
              <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" /> {planName}</span>
              <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {coveredCount} members</span>
            </div>
            <div className="mt-3 flex items-center gap-4">
              <div>
                <p className="text-[9px] uppercase tracking-widest text-white/50">Card No.</p>
                <p className="font-mono text-sm font-semibold tracking-wider">{cardId}</p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-widest text-white/50">Valid thru</p>
                <p className="font-mono text-sm font-semibold">{validThru ? formatDate(validThru) : '—'}</p>
              </div>
            </div>
          </div>

          {qr ? (
            <img src={qr} alt="Verify QR" className="h-20 w-20 shrink-0 rounded-lg bg-white p-1" />
          ) : (
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded-lg bg-white/90 p-1.5">
              <div className="h-full w-full rounded [background:repeating-conic-gradient(#0f2e2a_0_25%,#fff_0_50%)_50%/8px_8px]" />
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // ── Back panel (terms + contact) ─────────────────────────────────────────────
  const BackPanel = ({ absolute }) => (
    <div
      className={cn(
        'overflow-hidden rounded-3xl text-white shadow-lift',
        absolute ? 'absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]' : 'relative h-full w-full'
      )}
      style={{ background: theme.back }}
    >
      {/* magnetic strip, like a real card */}
      <div className="absolute inset-x-0 top-5 h-9 bg-black/70" />
      <div className="relative flex h-full flex-col justify-between p-6 pt-[4.75rem]">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">Membership terms</p>
          <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-white/85">
            <li>• A discount membership — <strong className="text-white">not insurance</strong>.</li>
            <li>• Show this card <strong className="text-white">before billing</strong> to claim your discount.</li>
            <li>• Non-transferable · valid only for the named members.</li>
            <li>• Discounts vary by partner, service &amp; location.</li>
          </ul>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-white/20 pt-3 text-[11px] text-white/85">
          <span className="inline-flex items-center gap-1.5"><Globe className="h-3.5 w-3.5" /> arogyabachat.com</span>
          <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> support@arogyabachat.com</span>
        </div>
      </div>
    </div>
  );

  // ── Flat single-face modes (used to capture clean images for the print PDF) ──
  if (face === 'front') return <div className={cn('h-full w-full', className)}><FrontPanel absolute={false} /></div>;
  if (face === 'back') return <div className={cn('h-full w-full', className)}><BackPanel absolute={false} /></div>;

  // ── Interactive flip card ────────────────────────────────────────────────────
  return (
    <div
      className={cn('group aspect-[1.6/1] w-full [perspective:1600px]', flippable && 'cursor-pointer', className)}
      onClick={() => flippable && setFlipped((f) => !f)}
    >
      <div
        className={cn(
          'relative h-full w-full transition-transform duration-700 ease-out [transform-style:preserve-3d]',
          flipped ? '[transform:rotateY(180deg)]' : flippable ? 'md:group-hover:[transform:rotateY(180deg)]' : ''
        )}
      >
        <FrontPanel absolute />
        {flippable && <BackPanel absolute />}
      </div>
    </div>
  );
}
