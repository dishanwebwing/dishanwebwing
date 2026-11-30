import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { JsonLd } from '@/components/JsonLd';
import { PageHeader } from '@/components/PageHeader';
import { RollButton } from '@/components/RollButton';
import { site } from '@/data/site';
import { getAllInsights, getInsight } from '@/lib/insights';
import { breadcrumbJsonLd } from '@/lib/jsonld';
import { absoluteUrl, pageMetadata } from '@/lib/seo';

type Params = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllInsights().map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Params) {
  const post = getInsight(params.slug);
  if (!post) return {};
  return pageMetadata({
    title: post.meta.title,
    description: post.meta.description,
    path: `/insights/${params.slug}`,
    type: 'article',
  });
}

export default function InsightPage({ params }: Params) {
  const post = getInsight(params.slug);
  if (!post) notFound();
  const { meta, body } = post;
  return (
    <article>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Insights', path: '/insights' },
            { name: meta.title, path: `/insights/${meta.slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: meta.title,
            description: meta.description,
            datePublished: meta.date,
            url: absoluteUrl(`/insights/${meta.slug}`),
            author: { '@type': 'Organization', name: site.name, url: site.url },
            publisher: { '@id': `${site.url}/#organization` },
            keywords: meta.tags.join(', '),
          },
        ]}
      />
      <PageHeader
        title={meta.title}
        lead={meta.description}
        crumbs={[
          { href: '/insights', label: 'Insights' },
          { href: `/insights/${meta.slug}`, label: meta.title },
        ]}
      >
        {meta.date && (
          <p className="mt-6 text-[14px] text-subtle">
            <time dateTime={meta.date}>{meta.date}</time>
          </p>
        )}
      </PageHeader>
      <div className="container-site pb-24 sm:pb-32">
        <div className="prose-dw max-w-[68ch]">
          {/* v6 security defaults, kept explicit: posts are plain Markdown, so JS expressions stay blocked (CVE-2026-0969). */}
          <MDXRemote source={body} options={{ blockJS: true, blockDangerousJS: true }} />
        </div>
        <div className="mt-16">
          <RollButton href="/contact" label="Start a project" variant="accent" />
        </div>
      </div>
    </article>
  );
}
