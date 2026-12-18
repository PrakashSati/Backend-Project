import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { EASE } from '@/lib/motion';

export function CountUp({ to, suffix = '', duration = 1.6 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) { setVal(to); return; }
    const controls = animate(0, to, { duration, ease: EASE, onUpdate: (v) => setVal(Math.floor(v)) });
    return () => controls.stop();
  }, [inView, to, reduce, duration]);

  return <span ref={ref}>{val.toLocaleString('en-IN')}{suffix}</span>;
}
