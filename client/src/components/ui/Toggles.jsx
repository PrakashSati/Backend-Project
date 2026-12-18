import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Check, ChevronDown, Globe } from 'lucide-react';
import { useTheme } from '@/lib/theme.jsx';
import { useI18n } from '@/lib/i18n.jsx';
import { cn } from '@/lib/utils';

// Fully-animated light/dark switch — a sliding thumb that carries the active
// icon, with the inactive icon dimmed in the track and the track colour easing.
export function ThemeToggle({ className }) {
  const { isDark, toggle } = useTheme();
  return (
    <button
      onClick={(e) => toggle(e)}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'relative flex h-9 w-[62px] items-center rounded-full border p-1 transition-colors duration-300',
        isDark ? 'border-primary/30 bg-primary/15' : 'border-amber-300/50 bg-amber-100/60',
        className
      )}
    >
      {/* dim track icons */}
      <span className="pointer-events-none absolute inset-0 flex items-center justify-between px-2 text-[13px]">
        <Sun className={cn('h-4 w-4 transition-opacity', isDark ? 'opacity-30 text-amber-400' : 'opacity-0')} />
        <Moon className={cn('h-4 w-4 transition-opacity', isDark ? 'opacity-0' : 'opacity-40 text-primary')} />
      </span>
      {/* sliding thumb */}
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className={cn('grid h-7 w-7 place-items-center rounded-full shadow-md', isDark ? 'ml-auto bg-primary text-primary-foreground' : 'bg-white text-amber-500')}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.span key="m" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <Moon className="h-4 w-4" />
            </motion.span>
          ) : (
            <motion.span key="s" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <Sun className="h-4 w-4" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
    </button>
  );
}

// Language dropdown — a menu of the available languages with the active one ticked.
const LANGS = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिंदी' },
];

export function LangToggle({ className, compact = false }) {
  const { lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('touchstart', onDoc);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('touchstart', onDoc);
    };
  }, []);

  const current = LANGS.find((l) => l.code === lang) || LANGS[0];

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Choose language"
        aria-expanded={open}
        className={cn(
          'inline-flex h-9 items-center rounded-full border border-border bg-card font-semibold text-muted-foreground transition-colors hover:text-primary',
          compact ? 'w-9 justify-center text-[13px]' : 'gap-1.5 px-3 text-sm'
        )}
      >
        <Globe className="h-4 w-4" />
        {!compact && <span>{current.native}</span>}
        {!compact && <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-2 w-40 overflow-hidden rounded-xl border border-border bg-card p-1 shadow-lift"
          >
            {LANGS.map((l) => (
              <button
                key={l.code}
                onClick={() => { setLang(l.code); setOpen(false); }}
                className={cn('flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted', lang === l.code ? 'font-semibold text-primary' : 'text-foreground')}
              >
                <span>{l.native} <span className="text-xs text-muted-foreground">· {l.label}</span></span>
                {lang === l.code && <Check className="h-4 w-4 text-primary" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
