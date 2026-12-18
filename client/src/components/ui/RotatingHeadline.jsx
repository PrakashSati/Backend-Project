import { useState, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

// Cycles the hero headline through several lines. Each item is
// { pre, highlight, post } so the accent lands on the right word. The line
// blur-lifts in word-agnostically, and the highlight carries a slow gradient
// sheen. Parent reserves the height to avoid layout shift.
export function RotatingHeadline({ items = [], interval = 3600, highlightClass = 'text-gradient-shine animate-shine' }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (items.length < 2 || reduce) return undefined;
    const id = setInterval(() => setI((p) => (p + 1) % items.length), interval);
    return () => clearInterval(id);
  }, [items.length, interval, reduce]);

  if (!items.length) return null;
  const it = items[i];

  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={i}
        initial={reduce ? false : { opacity: 0, y: 28, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={reduce ? {} : { opacity: 0, y: -22, filter: 'blur(8px)' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="block"
      >
        {it.pre}
        <span className={cn(highlightClass)}>{it.highlight}</span>
        {it.post}
      </motion.span>
    </AnimatePresence>
  );
}
