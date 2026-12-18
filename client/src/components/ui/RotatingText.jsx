import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

// Cycles through `words`, sliding each up as the next rises in — the animated
// tagline effect. Reserves the width of the longest word so the line never
// jumps as words change.
export function RotatingText({ words = [], className, interval = 2100 }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (words.length < 2) return undefined;
    const id = setInterval(() => setI((p) => (p + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  if (!words.length) return null;
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), '');

  return (
    <span className="relative inline-grid overflow-hidden align-bottom">
      {/* Invisible sizer keeps the box as wide as the longest word. */}
      <span aria-hidden className={`invisible col-start-1 row-start-1 whitespace-nowrap ${className || ''}`}>{longest}</span>
      <AnimatePresence mode="wait">
        <motion.span
          key={words[i]}
          initial={{ y: '110%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-110%', opacity: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className={`col-start-1 row-start-1 whitespace-nowrap ${className || ''}`}
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
