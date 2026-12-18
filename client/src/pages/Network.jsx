import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, Phone, Building2, ChevronLeft, ChevronRight, SearchX, X, Sparkles, Images, ArrowRight, Clock } from 'lucide-react';
import { Section, Reveal, Eyebrow, Card, Skeleton, chipClass } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/form';
import { apiGet } from '@/lib/api';
import { cn } from '@/lib/utils';
import { partnerImage } from '@/data/media';
import { STATES, districtsOf } from '@/data/indiaLocations';
import { useI18n } from '@/lib/i18n.jsx';

const PER_PAGE = 12;
const tel = (c) => `tel:${String(c).replace(/[^0-9+]/g, '')}`;

const mapUrl = (p) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([p.name, p.address, p.city].filter(Boolean).join(', '))}`;

// Every specialty a partner offers, with its discount (falls back to legacy
// specialty names that have no discount attached yet).
function partnerServices(p) {
  if (p.services?.length) return p.services;
  return (p.specialties || []).filter(Boolean).map((name) => ({ name, discount: '' }));
}

// Full partner card — an explorable pop-up with a photo carousel and every
// specialty + discount listed for full transparency.
function PartnerDetailModal({ p, open, onClose }) {
  const { t } = useI18n();
  const [idx, setIdx] = useState(0);
  const imgs = p.images?.length ? p.images : [];
  const services = partnerServices(p);

  useEffect(() => { if (open) setIdx(0); }, [open, p]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] overflow-y-auto">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-lift">
          {/* Carousel — full image (never cropped) over a blurred fill */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-900">
            {imgs.length ? (
              <>
                <img src={imgs[idx]} alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-2xl" />
                <img src={imgs[idx]} alt={p.name} className="absolute inset-0 h-full w-full object-contain" />
              </>
            ) : (
              <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-primary/25 to-accent/15">
                <Building2 className="h-16 w-16 text-primary/50" />
              </div>
            )}
            <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70">
              <X className="h-5 w-5" />
            </button>
            {imgs.length > 1 && (
              <>
                <button onClick={() => setIdx((i) => (i - 1 + imgs.length) % imgs.length)} aria-label="Previous" className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white hover:bg-black/60">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button onClick={() => setIdx((i) => (i + 1) % imgs.length)} aria-label="Next" className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white hover:bg-black/60">
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                  {imgs.map((_, i) => <span key={i} className={cn('h-1.5 rounded-full transition-all', i === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/50')} />)}
                </div>
              </>
            )}
          </div>

          {/* Body */}
          <div className="max-h-[55vh] overflow-y-auto p-6">
            <h3 className="font-display text-xl font-bold text-foreground">{p.name}</h3>
            {p.owner && <p className="text-sm text-muted-foreground">{p.owner}</p>}
            <p className="mt-1.5 flex items-start gap-1.5 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {[p.address, p.city].filter(Boolean).join(', ')}
            </p>

            {p.comingSoon && (
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-300/60 bg-amber-50/70 p-3.5 text-sm dark:border-amber-900/40 dark:bg-amber-950/30">
                <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-600" />
                <p className="text-muted-foreground"><strong className="text-foreground">Coming soon.</strong> We're finalising a partnership here — member discounts will go live shortly.</p>
              </div>
            )}

            <h4 className="mt-5 text-sm font-bold text-foreground">{p.comingSoon ? 'Expected specialties' : 'Specialties & discounts'}</h4>
            <ul className="mt-2 divide-y divide-border overflow-hidden rounded-2xl border border-border">
              {services.map((s, i) => (
                <li key={i} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span className="text-sm font-medium text-foreground">{s.name}</span>
                  {s.discount
                    ? <span className="shrink-0 rounded-full bg-success/10 px-2.5 py-1 text-xs font-bold text-success">{s.discount}</span>
                    : <span className="shrink-0 text-xs text-muted-foreground">Member rate</span>}
                </li>
              ))}
              {services.length === 0 && <li className="px-4 py-3 text-sm text-muted-foreground">Discounts available — contact the partner.</li>}
            </ul>

            {p.addOns && <p className="mt-4 text-sm text-primary"><span className="font-semibold">{t('network.addOnsLabel')}</span> {p.addOns}</p>}

            <div className="mt-5 flex flex-wrap gap-2">
              {!p.comingSoon && p.contact && (
                <a href={tel(p.contact)} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5">
                  <Phone className="h-4 w-4" /> {p.contact}
                </a>
              )}
              <a href={mapUrl(p)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary">
                <MapPin className="h-4 w-4" /> Directions
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

function PartnerCard({ p }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const specialties = Array.isArray(p.specialties) ? p.specialties.filter(Boolean) : [];
  const shown = specialties.slice(0, 4);
  const extra = specialties.length - shown.length;
  const cover = p.images && p.images[0];
  const badge = p.discountText || partnerServices(p).find((s) => s.discount)?.discount || '';
  const stop = (e) => e.stopPropagation();

  return (
    <>
      <Card hover onClick={() => setOpen(true)} className="flex h-full cursor-pointer flex-col overflow-hidden !p-0">
        <div className="relative h-44 w-full overflow-hidden bg-neutral-900">
          {cover ? (
            <>
              <img src={cover} alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-xl" />
              <img src={cover} alt={`${p.name} — ${t('network.partnerAlt')}`} loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
            </>
          ) : (
            <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-primary/25 to-accent/15">
              <Building2 className="h-14 w-14 text-primary/50" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
          <a href={mapUrl(p)} target="_blank" rel="noreferrer" onClick={stop} aria-label={`Open ${p.name} in Google Maps`} title="Get directions"
            className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-primary shadow-sm backdrop-blur transition-colors hover:bg-white hover:text-primary-dark dark:bg-card/90 dark:hover:bg-card">
            <MapPin className="h-4 w-4" />
          </a>
          {p.images?.length > 1 && (
            <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
              <Images className="h-3 w-3" /> {p.images.length}
            </span>
          )}
          {p.comingSoon ? (
            <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100/95 px-2.5 py-1 text-xs font-bold text-amber-700 shadow-sm backdrop-blur dark:bg-amber-950/70 dark:text-amber-300">
              <Clock className="h-3.5 w-3.5" /> Coming soon
            </span>
          ) : badge ? (
            <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-success shadow-sm backdrop-blur dark:bg-card/95">
              <Sparkles className="h-3.5 w-3.5" /> {badge}
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <h3 className="truncate font-display font-bold text-foreground">{p.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" /> {p.city}
          </p>

          {shown.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {shown.map((s, i) => (
                <span key={i} className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">{s}</span>
              ))}
              {extra > 0 && <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">+{extra} {t('network.more')}</span>}
            </div>
          )}

          {p.address && <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{p.address}</p>}

          <div className="mt-auto flex items-center justify-between gap-2 pt-4">
            {p.comingSoon ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 dark:text-amber-400"><Clock className="h-4 w-4" /> Joining soon</span>
            ) : p.contact ? (
              <a href={tel(p.contact)} onClick={stop} className="flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-dark">
                <Phone className="h-4 w-4" /> {p.contact}
              </a>
            ) : <span />}
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">View <ArrowRight className="h-3.5 w-3.5" /></span>
          </div>
        </div>
      </Card>

      <PartnerDetailModal p={p} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export default function Network() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [debouncedQ, setDebouncedQ] = useState(params.get('q') || '');
  const [city, setCity] = useState(params.get('city') || '');
  const [stateSel, setStateSel] = useState('');
  const [page, setPage] = useState(1);

  const [data, setData] = useState(null);
  const [facets, setFacets] = useState(null);
  const [error, setError] = useState(false);
  const resultsRef = useRef(null);

  // Facets (city chips) — fetched once.
  useEffect(() => {
    apiGet('/partners/facets').then(setFacets).catch(() => setFacets({ total: 0, cities: [] }));
  }, []);

  // Debounce the free-text query; changing the query resets to page 1.
  useEffect(() => {
    const timer = setTimeout(() => { setDebouncedQ(query.trim()); setPage(1); }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  // Keep the URL shareable (homepage links here with ?q= / ?city=).
  useEffect(() => {
    const next = {};
    if (debouncedQ) next.q = debouncedQ;
    if (city) next.city = city;
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ, city]);

  // Fetch partners whenever the query, city or page changes.
  useEffect(() => {
    let alive = true;
    setData(null);
    setError(false);
    const sp = new URLSearchParams();
    if (debouncedQ) sp.set('q', debouncedQ);
    if (city) sp.set('city', city);
    sp.set('page', String(page));
    sp.set('limit', String(PER_PAGE));
    apiGet(`/partners?${sp.toString()}`)
      .then((res) => { if (alive) setData(res); })
      .catch(() => { if (alive) { setError(true); setData({ partners: [], total: 0, page: 1, pages: 1 }); } });
    return () => { alive = false; };
  }, [debouncedQ, city, page]);

  const cities = facets?.cities || [];
  const total = data?.total ?? null;
  const pages = data?.pages || 1;

  const selectCity = (c) => { setCity((prev) => (prev === c ? '' : c)); setPage(1); };
  const clearAll = () => { setQuery(''); setDebouncedQ(''); setCity(''); setStateSel(''); setPage(1); };

  const goToPage = (p) => {
    setPage(p);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeFilters = Boolean(debouncedQ || city);

  const heading = useMemo(() => {
    if (city && debouncedQ) return t('network.headingCityQ').replace('{city}', () => city).replace('{q}', () => debouncedQ);
    if (city) return t('network.headingCity').replace('{city}', () => city);
    if (debouncedQ) return t('network.headingQ').replace('{q}', () => debouncedQ);
    return t('network.headingAll');
  }, [city, debouncedQ, t]);

  return (
    <>
      {/* Hero + search toolbar */}
      <section className="relative bg-hero-glow pt-28 pb-10 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 overflow-hidden bg-grid-faint [background-size:22px_22px] opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
        <div className="container-page relative">
          <div className="max-w-2xl">
            <Reveal><Eyebrow>{t('network.heroEyebrow')}</Eyebrow></Reveal>
            <Reveal delay={0.05}>
              <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
                {t('network.heroA')}<span className="text-gradient">{t('network.heroHi')}</span>
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                {t('network.heroSubA')}{facets?.total ? `${facets.total}+ ` : ''}{t('network.heroSubB')}
              </p>
            </Reveal>
          </div>

          {/* Search box */}
          <Reveal delay={0.12} className="mt-8">
            <div className="flex max-w-2xl items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-card">
              <Search className="ml-2 h-5 w-5 shrink-0 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('network.searchPlaceholder')}
                aria-label={t('network.searchAria')}
                className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              {query && (
                <button onClick={() => setQuery('')} aria-label={t('network.clearSearchAria')} className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </Reveal>

          {/* State → District (pan-India) — relative z-20 so the open dropdown
              layers above the city chips below (the Reveal wrapper otherwise
              traps the menu's z-index inside its own stacking context). */}
          <Reveal delay={0.14} className="relative z-20 mt-3">
            <div className="grid max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
              <Select
                value={stateSel}
                onChange={(e) => { setStateSel(e.target.value); setCity(''); setPage(1); }}
                className="h-11"
                aria-label="State"
                searchable
              >
                <option value="">All states</option>
                {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
              <Select
                value={stateSel && districtsOf(stateSel).includes(city) ? city : ''}
                onChange={(e) => { setCity(e.target.value); setPage(1); }}
                disabled={!stateSel}
                className="h-11"
                aria-label="District"
                searchable
              >
                <option value="">{stateSel ? 'All districts' : 'Select a state first'}</option>
                {districtsOf(stateSel).map((d) => <option key={d} value={d}>{d}</option>)}
              </Select>
            </div>
          </Reveal>

          {/* Quick city picks (cities with partners) */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => { setCity(''); setPage(1); }} className={chipClass(!city)}>
              {t('network.allCities')}
            </button>
            {cities.map((c) => (
              <button key={c.city} onClick={() => selectCity(c.city)} className={chipClass(city === c.city)}>
                <MapPin className="h-3.5 w-3.5" /> {c.city}
                <span className="text-xs opacity-70">{c.count}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      <Section className="pt-10" containerClassName="scroll-mt-24">
        <div ref={resultsRef} className="flex flex-wrap items-end justify-between gap-3 scroll-mt-24">
          <div>
            <h2 className="font-display text-xl font-bold text-foreground">{heading}</h2>
            {total !== null && (
              <p className="mt-1 text-sm text-muted-foreground">
                {total} {total === 1 ? t('network.partner') : t('network.partners')}{pages > 1 ? ` · ${t('network.pageOfLower').replace('{n}', String(data?.page || page)).replace('{m}', String(pages))}` : ''}
              </p>
            )}
          </div>
          {activeFilters && (
            <Button variant="ghost" size="sm" onClick={clearAll}>
              <X className="h-4 w-4" /> {t('network.clearFilters')}
            </Button>
          )}
        </div>

        {/* Grid / skeletons / empty */}
        {data === null ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
          </div>
        ) : data.partners.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <SearchX className="h-7 w-7" />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold text-foreground">{t('network.emptyTitle')}</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {error
                ? t('network.errorMsg')
                : t('network.emptyMsg')}
            </p>
            {activeFilters && <Button variant="soft" size="sm" className="mt-5" onClick={clearAll}>{t('network.resetSearch')}</Button>}
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.partners.map((p) => <PartnerCard key={p.id} p={p} />)}
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-3">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
                  <ChevronLeft className="h-4 w-4" /> {t('network.prev')}
                </Button>
                <span className="text-sm font-medium text-muted-foreground">{t('network.pageOf').replace('{n}', String(data.page)).replace('{m}', String(pages))}</span>
                <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => goToPage(page + 1)}>
                  {t('network.next')} <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}

        {/* Become a partner nudge */}
        <Reveal className="mt-16">
          <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-border bg-card p-6 text-center shadow-card sm:flex-row sm:text-left">
            <div>
              <h3 className="font-display text-lg font-bold text-foreground">{t('network.partnerTitle')}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t('network.partnerSub')}</p>
            </div>
            <Button to="/contact" variant="primary" size="md" className="shrink-0">{t('network.becomePartner')}</Button>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
