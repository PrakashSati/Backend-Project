import { useState } from 'react';
import { Select, DateField } from '@/components/ui/form';
import { cn } from '@/lib/utils';

const iso = (d) => d.toISOString().slice(0, 10);
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - (n - 1)); return d; };

// Resolves a preset key to { from, to } ISO dates ('' = open-ended / all time).
function presetRange(key) {
  const now = new Date();
  const today = iso(now);
  switch (key) {
    case 'today': return { from: today, to: today };
    case '7d': return { from: iso(daysAgo(7)), to: today };
    case '30d': return { from: iso(daysAgo(30)), to: today };
    case '90d': return { from: iso(daysAgo(90)), to: today };
    case 'month': return { from: iso(new Date(now.getFullYear(), now.getMonth(), 1)), to: today };
    case 'year': return { from: iso(new Date(now.getFullYear(), 0, 1)), to: today };
    default: return { from: '', to: '' };
  }
}

const PRESETS = [
  ['all', 'All time'],
  ['today', 'Today'],
  ['7d', 'Last 7 days'],
  ['30d', 'Last 30 days'],
  ['90d', 'Last 90 days'],
  ['month', 'This month'],
  ['year', 'This year'],
  ['custom', 'Custom range'],
];

// Reusable date-range filter for admin tables. Emits onChange({ from, to })
// with ISO 'YYYY-MM-DD' strings (empty when open-ended).
export function DateRangeFilter({ onChange, className }) {
  const [preset, setPreset] = useState('all');
  const [custom, setCustom] = useState({ from: '', to: '' });

  const applyPreset = (key) => {
    setPreset(key);
    onChange?.(key === 'custom' ? custom : presetRange(key));
  };

  const setField = (k) => (e) => {
    const next = { ...custom, [k]: e.target.value };
    setCustom(next);
    setPreset('custom');
    onChange?.(next);
  };

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <Select value={preset} onChange={(e) => applyPreset(e.target.value)} className="w-40" aria-label="Date range">
        {PRESETS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
      </Select>
      {preset === 'custom' && (
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <DateField value={custom.from} onChange={setField('from')} max={custom.to || undefined} placeholder="From" className="w-36 flex-1 sm:flex-none" />
          <span className="hidden text-sm text-muted-foreground sm:inline">→</span>
          <DateField value={custom.to} onChange={setField('to')} min={custom.from || undefined} placeholder="To" className="w-36 flex-1 sm:flex-none" />
        </div>
      )}
    </div>
  );
}

export default DateRangeFilter;
