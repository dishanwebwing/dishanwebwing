import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { JsonLd } from '@/components/JsonLd';
import { PageHeader } from '@/components/PageHeader';
import { RollButton } from '@/components/RollButton';
import { getAllInsights } from '@/lib/insights';
import { breadcrumbJsonLd } from '@/lib/jsonld';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Insights',
  description:
    'Notes on websites, SEO, AEO, GEO, advertising and social media for hospitality, travel, real-estate and corporate brands.',
  path: '/insights',
});

function formatDate(date: string) {
  const d = new Date(date);
  return Number.isNaN(d.getTime())
    ? date
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function InsightsPage() {
  const posts = getAllInsights();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Insights', path: '/insights' }])} />
      <PageHeader
        title="Insights"
        crumbs={[{ href: '/insights', label: 'Insights' }]}
        lead="Practical notes on websites, search, AI visibility, advertising and social, written from the work."
      />
      <section aria-label="Articles" className="container-site pb-24 sm:pb-32">
        {posts.length === 0 ? (
          <div className="rounded-card border border-line bg-soft p-8 sm:p-12">
            <h2 className="h3 text-ink">First articles are on the way.</h2>
            <p className="body-lg mt-4 max-w-[52ch]">
              We’re writing up what we’ve learned about SEO, AEO and GEO, booking-focused websites and paid campaigns.
              In the meantime, see how we approach each service.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <RollButton href="/services" label="Explore our services" />
              <RollButton href="/contact" label="Ask a question" variant="light" className="border border-line" />
            </div>
          </div>
        ) : (
          <ul className="border-t border-line">
            {posts.map((p) => (
              <li key={p.slug} className="border-b border-line">
                <Link
                  href={`/insights/${p.slug}`}
                  className="group grid gap-3 py-8 sm:grid-cols-[160px_minmax(0,1fr)_auto] sm:items-baseline sm:gap-8"
                >
                  <time dateTime={p.date} className="text-[14px] text-subtle">
                    {formatDate(p.date)}
                  </time>
                  <span>
                    <span className="block text-xl font-medium tracking-tight text-ink sm:text-2xl">{p.title}</span>
                    {p.description && <span className="mt-2 block text-[15px] text-muted">{p.description}</span>}
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden size-5 text-ink transition-transform duration-500 ease-brand group-hover:-rotate-45 sm:block"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
