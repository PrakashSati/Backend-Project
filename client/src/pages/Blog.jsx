import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Calendar } from 'lucide-react';
import { Section, Reveal, Eyebrow, Card } from '@/components/ui/primitives';
import { BLOG_POSTS } from '@/data/blog';
import { formatDate } from '@/lib/format';

export default function Blog() {
  return (
    <>
      <section className="relative overflow-hidden bg-hero-glow pt-28 pb-10 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 bg-grid-faint [background-size:22px_22px] opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
        <div className="container-page relative text-center">
          <Reveal><Eyebrow className="justify-center">Health &amp; Savings</Eyebrow></Reveal>
          <Reveal delay={0.05}>
            <h1 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
              The Arogya Bachat <span className="text-gradient">Blog</span>
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Practical, no-jargon guides on saving money on everyday healthcare — written for Indian families.
            </p>
          </Reveal>
        </div>
      </section>

      <Section className="pt-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {BLOG_POSTS.map((post) => (
            <Reveal key={post.slug}>
              <Link to={`/blog/${post.slug}`} className="group block h-full">
                <Card hover className="flex h-full flex-col overflow-hidden !p-0">
                  <div className="relative h-48 overflow-hidden">
                    <img src={post.image} alt={post.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-accent shadow-sm backdrop-blur dark:bg-card/95">{post.tag}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {formatDate(post.date)}</span>
                      <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {post.readMins} min read</span>
                    </div>
                    <h2 className="mt-2 font-display text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-primary">{post.title}</h2>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                      Read more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Card>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
