import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Calendar, User, Check } from 'lucide-react';
import { Section } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { getPost, BLOG_POSTS } from '@/data/blog';
import { formatDate } from '@/lib/format';

export default function BlogPost() {
  const { slug } = useParams();
  const post = getPost(slug);

  if (!post) {
    return (
      <div className="mx-auto max-w-md px-4 py-32 text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">Article not found</h1>
        <p className="mt-2 text-muted-foreground">The post you’re looking for may have moved.</p>
        <Button to="/blog" className="mt-6">Back to the blog</Button>
      </div>
    );
  }

  const related = BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <>
      <article className="pt-28 sm:pt-32">
        <div className="container-page max-w-3xl">
          <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> All articles
          </Link>

          <span className="mt-6 inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">{post.tag}</span>
          <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-4xl">{post.title}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><User className="h-4 w-4" /> {post.author}</span>
            <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {formatDate(post.date)}</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> {post.readMins} min read</span>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-border">
            <img src={post.image} alt={post.title} className="aspect-[16/9] w-full object-cover" />
          </div>

          <div className="mt-8 space-y-5">
            {post.content.map((b, i) =>
              b.type === 'h2' ? (
                <h2 key={i} className="pt-2 font-display text-xl font-bold text-foreground sm:text-2xl">{b.text}</h2>
              ) : b.type === 'ul' ? (
                <ul key={i} className="space-y-2.5 rounded-2xl border border-border bg-muted/30 p-5">
                  {b.items.map((it, j) => (
                    <li key={j} className="flex gap-2.5 text-[15px] text-foreground">
                      <Check className="mt-0.5 h-4.5 w-4.5 shrink-0 text-success" strokeWidth={2.5} /> <span>{it}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p key={i} className="text-[15px] leading-relaxed text-muted-foreground">{b.text}</p>
              )
            )}
          </div>

          {/* CTA */}
          <div className="mt-12 rounded-2xl border border-border bg-gradient-to-br from-primary/[0.06] to-accent/[0.06] p-6 text-center sm:p-8">
            <h3 className="font-display text-xl font-bold text-foreground">Start saving on everyday healthcare</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              One card — up to 50% off at partner hospitals, labs &amp; pharmacies, plus OPD at any MBBS doctor. From ₹999 a year.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button to="/plans">See plans <ArrowRight className="h-4 w-4" /></Button>
              <Button to="/network" variant="outline">Explore the network</Button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Arogya Bachat is a discount membership programme, not an insurance product. This article is general information, not medical advice.
          </p>
        </div>
      </article>

      {/* Related */}
      <Section>
        <h2 className="font-display text-xl font-bold text-foreground">More from the blog</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          {related.map((p) => (
            <Link key={p.slug} to={`/blog/${p.slug}`} className="group block">
              <div className="overflow-hidden rounded-xl border border-border">
                <img src={p.image} alt={p.title} loading="lazy" className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <span className="mt-3 block text-xs font-bold text-accent">{p.tag}</span>
              <h3 className="mt-1 line-clamp-2 font-display font-bold text-foreground transition-colors group-hover:text-primary">{p.title}</h3>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
