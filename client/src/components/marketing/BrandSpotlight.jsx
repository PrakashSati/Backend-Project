import { useEffect, useRef } from 'react';

// Giant footer wordmark: outlined by default; a soft blue→green glow follows the
// cursor with easing (lerp) and lights up only the letters near the mouse.
const FONT = 'clamp(1.9rem, 10.5vw, 9rem)';
const TEXT = 'Arogya Bachat';
// leading + padding must fully contain the glyphs (incl. g / y descenders) so
// bg-clip-text has a background to paint on them — a tight line box would leave
// descenders transparent.
const BASE =
  'block select-none whitespace-nowrap text-center font-wordmark font-extrabold leading-[1.2] pb-[0.12em] tracking-tighter';
// soft circular spotlight with a gentle falloff (no hard edge)
const SPOT =
  'radial-gradient(260px circle at var(--mx) var(--my), #000 0%, rgba(0,0,0,0.5) 40%, transparent 74%)';

export default function BrandSpotlight() {
  const wrap = useRef(null);
  const target = useRef({ x: 0, y: 0 });
  const cur = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    cur.current = { x: r.width / 2, y: r.height * 1.4 };
    target.current = { ...cur.current };
    let raf = 0;
    const tick = () => {
      cur.current.x += (target.current.x - cur.current.x) * 0.1;
      cur.current.y += (target.current.y - cur.current.y) * 0.1;
      el.style.setProperty('--mx', `${cur.current.x}px`);
      el.style.setProperty('--my', `${cur.current.y}px`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onMove = (e) => {
    const el = wrap.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    target.current.x = e.clientX - r.left;
    target.current.y = e.clientY - r.top;
  };

  return (
    <div ref={wrap} onMouseMove={onMove} aria-label={TEXT} className="group relative mt-14 [--mx:50%] [--my:140%]">
      {/* Outlined base — always visible */}
      <span style={{ fontSize: FONT }} className={`${BASE} text-transparent [-webkit-text-stroke:1px_hsl(var(--border))]`}>
        {TEXT}
      </span>

      {/* Soft colour reveal following the cursor */}
      <span
        aria-hidden="true"
        style={{ fontSize: FONT, WebkitMaskImage: SPOT, maskImage: SPOT }}
        className={`${BASE} pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,hsl(var(--primary)/0.9),hsl(var(--accent)/0.9)_50%,hsl(var(--primary)/0.9))] bg-clip-text text-transparent opacity-0 transition-opacity duration-500 ease-out [filter:drop-shadow(0_0_9px_hsl(var(--primary)/0.35))_drop-shadow(0_0_20px_hsl(var(--accent)/0.28))] group-hover:opacity-100`}
      >
        {TEXT}
      </span>

      {/* Lit stroke following the cursor (soft glowing border) */}
      <span
        aria-hidden="true"
        style={{ fontSize: FONT, WebkitMaskImage: SPOT, maskImage: SPOT }}
        className={`${BASE} pointer-events-none absolute inset-0 text-transparent opacity-0 transition-opacity duration-500 ease-out [-webkit-text-stroke:1px_hsl(var(--primary)/0.55)] group-hover:opacity-100`}
      >
        {TEXT}
      </span>
    </div>
  );
}
