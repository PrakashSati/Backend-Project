import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

// Animates a text swap: when `children` changes (e.g. on a language switch) the
// old text blurs + lifts away and the new text blurs in from below. `mode:
// popLayout` pops the exiting text out of flow so there's no layout jump.
// `initial={false}` means no animation on first render — only on change.
export function Morph({ children, className, as = 'span' }) {
  const reduce = useReducedMotion();
  const M = motion[as] || motion.span;

  if (reduce) {
    const El = as;
    return <El className={className}>{children}</El>;
  }

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <M
        key={String(children)}
        initial={{ opacity: 0, filter: 'blur(12px)', y: 14 }}
        animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
        exit={{ opacity: 0, filter: 'blur(12px)', y: -14 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={cn('inline-block', className)}
      >
        {children}
      </M>
    </AnimatePresence>
  );
}

export default Morph;
