import Link from 'next/link';
import { AiSearchBand } from '@/components/AiSearchBand';
import { JsonLd } from '@/components/JsonLd';
import { PageHeader } from '@/components/PageHeader';
import { ProcessLine } from '@/components/ProcessLine';
import { RollButton } from '@/components/RollButton';
import { SectionBadge } from '@/components/SectionBadge';
import { projects } from '@/data/projects';
import { faqs, services } from '@/data/services';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/jsonld';
import { absoluteUrl, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Services — websites, SEO, AEO, GEO, ads & social',
  description:
    'Website design and development, SEO, AEO and GEO, Google Ads and Meta Ads, social media management and Google Business Profile and reputation management.',
  path: '/services',
});

/** Which project-level services count towards each service on this page. */
const serviceMatch: Record<string, (p: (typeof projects)[number]) => boolean> = {
  'website-design-development': (p) => p.services.includes('website'),
  'performance-advertising': (p) => p.services.includes('googleAds') || p.services.includes('metaAds'),
  'social-media-management': (p) => p.services.includes('social'),
  'business-profile-reputation': (p) => p.services.includes('gbp'),
};

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: 'Services', path: '/services' }]),
          faqJsonLd(),
          ...services.map((s) => ({
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: s.name,
            description: s.description,
            serviceType: s.name,
            provider: { '@id': `${absoluteUrl('/')}#organization` },
            areaServed: 'Worldwide',
            url: absoluteUrl(`/services#${s.slug}`),
          })),
        ]}
      />
      <PageHeader
        title="Services built to be found, chosen and booked."
        crumbs={[{ href: '/services', label: 'Services' }]}
        lead="Five disciplines, one system. Start with the one you need most, or combine them so your website, search, ads and social all work together."
      />

      <section aria-label="Our services" className="container-site pb-24 sm:pb-32">
        <ol className="border-t border-line">
          {services.map((s, i) => {
            const match = serviceMatch[s.slug];
            const related = match ? projects.filter(match) : [];
            return (
              <li
                key={s.slug}
                id={s.slug}
                className="grid scroll-mt-28 gap-6 border-b border-line py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,5fr)_minmax(0,6fr)] lg:gap-10"
              >
                <span className="text-[13px] tabular-nums text-subtle">{String(i + 1).padStart(2, '0')}</span>
                <h2 data-reveal className="h2 text-ink">{s.name}</h2>
                <div data-reveal style={{ '--reveal-delay': '100ms' } as React.CSSProperties}>
                  <p className="body-lg">{s.description}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {s.tags.map((t) => (
                      <li key={t} className="rounded-full border border-line px-3 py-1.5 text-[13px] text-ink">
                        {t}
                      </li>
                    ))}
                  </ul>
                  {related.length > 0 && (
                    <p className="mt-6 text-[14px] text-muted">
                      Used in {related.length} of our {projects.length} projects —{' '}
                      <Link href="/work" className="text-ink underline underline-offset-4 hover:no-underline">
                        see the work
                      </Link>
                      .
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="process-heading" className="bg-soft py-24 sm:py-32">
        <div className="container-site">
          <SectionBadge n={1} label="How we work" />
          <h2 id="process-heading" data-reveal style={{ '--reveal-delay': '80ms' } as React.CSSProperties} className="h2 mt-8 max-w-[20ch] text-ink">
            A simple system that compounds.
          </h2>
          <ProcessLine />
        </div>
      </section>

      <AiSearchBand />

      <section aria-labelledby="faq-heading" className="py-24 sm:py-32">
        <div className="container-site grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <SectionBadge n={2} label="FAQ" />
            <h2 id="faq-heading" data-reveal style={{ '--reveal-delay': '80ms' } as React.CSSProperties} className="h2 mt-8 max-w-[14ch] text-ink">
              Questions we hear most.
            </h2>
            <RollButton href="/contact" label="Ask us anything" variant="accent" className="mt-8" />
          </div>
          <div className="border-t border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-lg font-medium text-ink [&::-webkit-details-marker]:hidden">
                  <h3 className="font-medium">{f.q}</h3>
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-xl leading-none transition-transform duration-500 ease-brand group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-[62ch] pb-6 text-[15px] leading-relaxed text-muted sm:text-base">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
