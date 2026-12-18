import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

const skip = () => {
  try {
    return localStorage.getItem('as-skip-preload') === '1' || new URLSearchParams(location.search).get('preload') === '0';
  } catch { return false; }
};

const EASE = [0.4, 0, 0.2, 1];

// Branded intro loader — the wordmark eases in, a hair-thin (2px) progress line
// fills smoothly beneath it, then the whole layer softly blur-fades away.
export default function Preloader() {
  const [visible, setVisible] = useState(() => !skip());
  const reduce = useReducedMotion();

  useEffect(() => {
    if (skip()) return;
    const hold = reduce ? 400 : 2000;
    const t = setTimeout(() => setVisible(false), hold);
    return () => clearTimeout(t);
  }, [reduce]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, filter: 'blur(6px)' }}
          transition={{ duration: 0.7, ease: EASE }}
          className="fixed inset-0 z-[9999] grid place-items-center bg-background"
          aria-hidden="true"
        >
          <motion.div
            className="pointer-events-none absolute inset-0 bg-hero-glow"
            animate={reduce ? {} : { opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />

          <div className="relative flex w-[260px] flex-col items-center sm:w-[300px]">
            {/* wordmark */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="flex items-center gap-2.5"
            >
              <motion.span
                animate={reduce ? {} : { scale: [1, 1.06, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <img src="/img/logo-mark.png" alt="Arogya Bachat" className="h-12 w-12 object-contain" />
              </motion.span>
              <span className="font-display text-2xl font-extrabold tracking-tight text-foreground">
                Arogya<span className="text-primary"> Bachat</span>
              </span>
            </motion.div>

            {/* thin ECG heartbeat line — draws across with 3 beats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="relative mt-8 w-[280px] overflow-hidden sm:w-[340px]"
            >
              <svg viewBox="0 0 400 80" className="w-full" fill="none" preserveAspectRatio="none">
                <path d="M0 40 H400" stroke="hsl(var(--border))" strokeWidth="1" />
                <path
                  className="ecg-path"
                  pathLength="100"
                  d="M0,40 L20,40 L44,40 L48,33 L52,40 L60,40 L64,45 L70,13 L76,67 L80,40 L88,40 L94,34 L100,40 L150,40 L174,40 L178,33 L182,40 L190,40 L194,45 L200,13 L206,67 L210,40 L218,40 L224,34 L230,40 L280,40 L304,40 L308,33 L312,40 L320,40 L324,45 L330,13 L336,67 L340,40 L348,40 L354,34 L360,40 L400,40"
                  stroke="hsl(var(--primary))"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="ecg-blip absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_12px_4px_hsl(var(--primary)/0.7)]" />
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.6 }}
              className="mt-5 text-xs font-medium tracking-wide text-muted-foreground"
            >
              Caring for every heartbeat…
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
