import { forwardRef, useState, useRef, useEffect, useMemo, Children, isValidElement } from 'react';
import { Eye, EyeOff, ChevronDown, ChevronLeft, ChevronRight, Check, CalendarDays } from 'lucide-react';
import { cn } from '@/lib/utils';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const pad2 = (n) => String(n).padStart(2, '0');
const toISO = (y, m, d) => `${y}-${pad2(m + 1)}-${pad2(d)}`;
const parseISO = (s) => {
  if (!s) return null;
  const [y, m, d] = String(s).split('-').map(Number);
  return y && m && d ? { y, m: m - 1, d } : null;
};
const dayNum = (y, m, d) => new Date(y, m, d).setHours(0, 0, 0, 0);

const base =
  'w-full rounded-xl border border-input bg-white px-4 text-[15px] text-foreground placeholder:text-muted-foreground/70 transition-colors focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 disabled:opacity-60 dark:bg-white/[0.04]';

export function Field({ label, hint, error, children, required, className }) {
  return (
    <label className={cn('block', className)}>
      {label && (
        <span className="mb-1.5 flex items-center gap-1 text-sm font-semibold text-foreground">
          {label} {required && <span className="text-danger">*</span>}
        </span>
      )}
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-danger">{error}</span>}
    </label>
  );
}

export const Input = forwardRef(function Input({ className, icon: Icon, ...props }, ref) {
  return (
    <div className="relative">
      {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />}
      <input ref={ref} className={cn(base, 'h-12', Icon && 'pl-11', className)} {...props} />
    </div>
  );
});

export const PasswordInput = forwardRef(function PasswordInput({ className, ...props }, ref) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input ref={ref} type={show ? 'text' : 'password'} className={cn(base, 'h-12 pr-11', className)} {...props} />
      <button type="button" onClick={() => setShow((s) => !s)} tabIndex={-1}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
        {show ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
      </button>
    </div>
  );
});

export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cn(base, 'min-h-[120px] py-3', className)} {...props} />;
});

// Custom date picker — replaces <input type="date"> for a fully theme-matched
// calendar with fast month + year navigation (ideal for date of birth).
// Value is an ISO string 'YYYY-MM-DD'; onChange fires { target: { value } } so
// it's a drop-in for the native date input. `min`/`max` are ISO strings.
export function DateField({ value, onChange, min, max, placeholder = 'Select date', disabled, className }) {
  const wrapRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('days'); // 'days' | 'months' | 'years'
  const [alignRight, setAlignRight] = useState(false); // flip so it never clips the right edge
  const parsed = parseISO(value);
  const minP = parseISO(min);
  const maxP = parseISO(max);
  const now = new Date();

  const [view, setView] = useState({
    y: parsed?.y ?? maxP?.y ?? now.getFullYear(),
    m: parsed?.m ?? maxP?.m ?? now.getMonth(),
  });

  useEffect(() => {
    if (open) {
      const p = parseISO(value);
      setView({ y: p?.y ?? maxP?.y ?? now.getFullYear(), m: p?.m ?? maxP?.m ?? now.getMonth() });
      setMode('days');
      // Flip to right-aligned if a left-aligned calendar (~304px) would overflow.
      if (wrapRef.current) {
        const rect = wrapRef.current.getBoundingClientRect();
        setAlignRight(rect.left + 304 > window.innerWidth - 8);
      }
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const maxYear = maxP?.y ?? now.getFullYear();
  const minYear = minP?.y ?? now.getFullYear() - 100;
  const years = [];
  for (let y = maxYear; y >= minYear; y--) years.push(y);

  const inRange = (y, m, d) => {
    const t = dayNum(y, m, d);
    if (minP && t < dayNum(minP.y, minP.m, minP.d)) return false;
    if (maxP && t > dayNum(maxP.y, maxP.m, maxP.d)) return false;
    return true;
  };

  const firstDow = new Date(view.y, view.m, 1).getDay();
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [...Array(firstDow).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const pick = (d) => {
    if (!inRange(view.y, view.m, d)) return;
    onChange?.({ target: { value: toISO(view.y, view.m, d) } });
    setOpen(false);
  };

  // Step one month, rolling the year over, clamped to the [minYear, maxYear] range.
  const goMonth = (delta) => setView((v) => {
    let m = v.m + delta;
    let y = v.y;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    if (y < minYear || y > maxYear) return v;
    return { y, m };
  });
  const canPrev = view.y > minYear || view.m > 0;
  const canNext = view.y < maxYear || view.m < 11;

  const display = parsed ? `${pad2(parsed.d)} ${MONTHS_SHORT[parsed.m]} ${parsed.y}` : '';

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button" disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        aria-haspopup="dialog" aria-expanded={open}
        className={cn(base, 'flex h-12 items-center justify-between gap-2 text-left', !parsed && 'text-muted-foreground/70', className)}
      >
        <span className="truncate">{display || placeholder}</span>
        <CalendarDays className="h-4.5 w-4.5 shrink-0 text-muted-foreground" />
      </button>

      {open && (
        <div className={cn('absolute z-50 mt-1.5 w-[19rem] max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-card p-3 shadow-lift', alignRight ? 'right-0' : 'left-0')}>
          {/* Header: ‹ prev · Month · Year · next › — tap Month/Year to pick fast */}
          <div className="mb-2 flex items-center justify-between gap-1">
            <button
              type="button" aria-label="Previous month" disabled={!canPrev}
              onClick={() => goMonth(-1)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-25"
            >
              <ChevronLeft className="h-4.5 w-4.5" />
            </button>
            <div className="flex flex-1 items-center justify-center gap-1">
              <button
                type="button"
                onClick={() => setMode((x) => (x === 'months' ? 'days' : 'months'))}
                className={cn('rounded-lg px-2.5 py-1.5 text-sm font-semibold transition-colors hover:bg-muted', mode === 'months' ? 'bg-primary/10 text-primary' : 'text-foreground')}
              >
                {MONTHS[view.m]}
              </button>
              <button
                type="button"
                onClick={() => setMode((x) => (x === 'years' ? 'days' : 'years'))}
                className={cn('rounded-lg px-2.5 py-1.5 text-sm font-semibold transition-colors hover:bg-muted', mode === 'years' ? 'bg-primary/10 text-primary' : 'text-foreground')}
              >
                {view.y}
              </button>
            </div>
            <button
              type="button" aria-label="Next month" disabled={!canNext}
              onClick={() => goMonth(1)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-25"
            >
              <ChevronRight className="h-4.5 w-4.5" />
            </button>
          </div>

          {mode === 'years' ? (
            <div className="grid max-h-56 grid-cols-4 gap-1 overflow-y-auto p-0.5">
              {years.map((y) => (
                <button
                  key={y} type="button"
                  onClick={() => { setView((v) => ({ ...v, y })); setMode('days'); }}
                  className={cn(
                    'rounded-lg py-2 text-sm transition-colors',
                    y === view.y ? 'bg-primary font-semibold text-primary-foreground' : 'text-foreground hover:bg-primary/10 hover:text-primary'
                  )}
                >
                  {y}
                </button>
              ))}
            </div>
          ) : mode === 'months' ? (
            <div className="grid grid-cols-3 gap-1 p-0.5">
              {MONTHS_SHORT.map((mo, i) => (
                <button
                  key={mo} type="button"
                  onClick={() => { setView((v) => ({ ...v, m: i })); setMode('days'); }}
                  className={cn(
                    'rounded-lg py-2.5 text-sm transition-colors',
                    i === view.m ? 'bg-primary font-semibold text-primary-foreground' : 'text-foreground hover:bg-primary/10 hover:text-primary'
                  )}
                >
                  {mo}
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-0.5">
              {WEEKDAYS.map((w) => <div key={w} className="py-1 text-center text-xs font-semibold text-muted-foreground">{w}</div>)}
              {cells.map((d, i) =>
                d === null ? <div key={i} /> : (
                  <button
                    key={i} type="button" disabled={!inRange(view.y, view.m, d)} onClick={() => pick(d)}
                    className={cn(
                      'grid h-9 place-items-center rounded-lg text-sm transition-colors',
                      parsed && parsed.y === view.y && parsed.m === view.m && parsed.d === d
                        ? 'bg-primary font-semibold text-primary-foreground'
                        : inRange(view.y, view.m, d)
                          ? 'text-foreground hover:bg-primary/10 hover:text-primary'
                          : 'cursor-not-allowed text-muted-foreground/25'
                    )}
                  >
                    {d}
                  </button>
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Custom dropdown — replaces the native <select> so the open menu is fully
// theme-aware (Windows/Chrome render the native popup OS-light, ignoring
// `color-scheme`). Keeps the native API exactly:
//   <Select value={x} onChange={(e) => setX(e.target.value)}>
//     <option value="a">A</option>
//   </Select>
export const Select = forwardRef(function Select(
  { className, children, value, onChange, disabled, placeholder = 'Select…', searchable = false, ...props },
  ref
) {
  // Flatten <option> children into { value, label }.
  const options = useMemo(() => {
    const out = [];
    Children.toArray(children).forEach((c) => {
      if (isValidElement(c) && c.type === 'option') {
        const label = c.props.children;
        out.push({ value: c.props.value !== undefined ? c.props.value : label, label });
      }
    });
    return out;
  }, [children]);

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [dropUp, setDropUp] = useState(false); // open upward when there's no room below
  const [q, setQ] = useState(''); // type-to-search filter (searchable only)
  const wrapRef = useRef(null);
  const searchRef = useRef(null);
  const selected = options.find((o) => String(o.value) === String(value));

  // Auto-enable search once the list is long enough to be tedious to scroll.
  const canSearch = searchable || options.length > 8;

  const filtered = useMemo(() => {
    if (!canSearch || !q.trim()) return options;
    const needle = q.trim().toLowerCase();
    return options.filter((o) => String(o.label).toLowerCase().includes(needle));
  }, [options, q, canSearch]);

  const pick = (val) => { onChange?.({ target: { value: val } }); setOpen(false); setQ(''); };

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(Math.max(0, options.findIndex((o) => String(o.value) === String(value))));
      if (wrapRef.current) {
        const rect = wrapRef.current.getBoundingClientRect();
        const below = window.innerHeight - rect.bottom;
        setDropUp(below < 300 && rect.top > below);
      }
      if (canSearch) setTimeout(() => searchRef.current?.focus(), 0);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the highlighted row valid as the filter narrows the list.
  useEffect(() => { setActive(filtered.length ? 0 : -1); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyDown = (e) => {
    if (disabled) return;
    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); setOpen(true); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(filtered.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (filtered[active]) pick(filtered[active].value); }
    else if (e.key === 'Tab') setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button" ref={ref} disabled={disabled}
        aria-haspopup="listbox" aria-expanded={open}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        className={cn(base, 'flex h-12 items-center justify-between gap-2 pr-3 text-left', !selected && 'text-muted-foreground/70', className)}
        {...props}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown className={cn('h-4.5 w-4.5 shrink-0 text-muted-foreground transition-transform duration-200', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          className={cn(
            // min-w-full = never narrower than the trigger; w-max = grow to fit the
            // longest option so names are never truncated; capped to the viewport.
            'absolute z-[999] flex max-h-72 min-w-full w-max max-w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-border bg-card p-1.5 shadow-lift',
            dropUp ? 'bottom-full mb-1.5' : 'mt-1.5'
          )}
        >
          {canSearch && (
            <div className="p-1">
              <input
                ref={searchRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Type to search…"
                className="h-9 w-full rounded-lg border border-input bg-white px-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none dark:bg-white/[0.04]"
              />
            </div>
          )}
          <ul role="listbox" className="max-h-60 overflow-y-auto">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-sm text-muted-foreground">No matches</li>
            ) : (
              filtered.map((o, i) => {
                const isSel = String(o.value) === String(value);
                return (
                  <li
                    key={`${o.value}-${i}`} role="option" aria-selected={isSel}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => pick(o.value)}
                    className={cn(
                      'flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-[15px] transition-colors',
                      i === active ? 'bg-primary/10 text-primary' : 'text-foreground',
                      isSel && 'font-semibold'
                    )}
                  >
                    <span className="whitespace-nowrap">{o.label}</span>
                    {isSel && <Check className="h-4 w-4 shrink-0 text-primary" />}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
});
