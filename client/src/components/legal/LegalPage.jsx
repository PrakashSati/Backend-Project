import { Link } from 'react-router-dom';
import { ChevronRight, Clock, ScrollText, Info } from 'lucide-react';
import { Reveal } from '@/components/ui/primitives';

// ─── Manual prose styling (no @tailwindcss/typography plugin) ─────────────────
// Descendant utilities keep the legal pages authoring clean semantic HTML
// (<h2>, <p>, <ul>, <blockquote>) while we control the reading experience here.
const prose = [
  // Section headings
  '[&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-foreground [&_h2]:mt-10 [&_h2]:mb-3',
  '[&_h3]:font-display [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-foreground [&_h3]:mt-6 [&_h3]:mb-2',
  // Paragraphs
  '[&_p]:text-[15px] [&_p]:leading-relaxed [&_p]:text-muted-foreground [&_p]:mb-4',
  // Lists
  '[&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:text-[15px] [&_ul]:leading-relaxed [&_ul]:text-muted-foreground',
  '[&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_ol]:text-[15px] [&_ol]:leading-relaxed [&_ol]:text-muted-foreground',
  '[&_li]:pl-1 [&_li]:marker:text-primary/50',
  // Inline
  '[&_strong]:font-semibold [&_strong]:text-foreground',
  '[&_a]:font-medium [&_a]:text-primary [&_a]:underline-offset-2 [&_a:hover]:underline',
  // Emphasis callout (used for the "not insurance" statements)
  '[&_blockquote]:my-6 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:bg-primary/[0.05] [&_blockquote]:px-5 [&_blockquote]:py-4',
  '[&_blockquote_p]:mb-0 [&_blockquote_p]:font-medium [&_blockquote_p]:text-foreground',
  // Anchored sections clear the fixed navbar when jumped to
  '[&_section]:scroll-mt-32',
].join(' ');

export default function LegalPage({ title, lastUpdated, intro, sections = [], children }) {
  return (
    <div className="pt-28 pb-20 sm:pt-32">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <Reveal>
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Link to="/" className="transition-colors hover:text-primary">Home</Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-foreground">{title}</span>
            </nav>

            {/* Eyebrow */}
            <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-primary">
              <ScrollText className="h-3.5 w-3.5" aria-hidden="true" /> Legal
            </span>

            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{title}</h1>

            <p className="mt-3 inline-flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" aria-hidden="true" /> Last updated:{' '}
              <span className="font-medium text-foreground">{lastUpdated}</span>
            </p>

            {intro && <p className="mt-6 text-base leading-relaxed text-muted-foreground">{intro}</p>}
          </Reveal>

          {/* Table of contents */}
          {sections.length > 0 && (
            <nav aria-label="On this page" className="mt-8 rounded-2xl border border-border bg-muted/40 p-5 sm:p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">On this page</p>
              <ol className="mt-4 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="group flex items-baseline gap-3 text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      <span className="w-5 shrink-0 text-xs font-bold tabular-nums text-primary/50">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="underline-offset-2 group-hover:underline">{s.label}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {/* Document body */}
          <article className={`mt-10 ${prose}`}>{children}</article>

          {/* Legal-counsel review note — appears on every legal page by design */}
          <div className="mt-14 flex items-start gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3.5 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
            <p>
              This document is a preliminary draft provided for members' convenience and does not
              constitute legal advice. It must be reviewed, adapted and approved by qualified legal
              counsel before it is relied upon or published.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
