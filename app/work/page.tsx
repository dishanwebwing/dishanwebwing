import { JsonLd } from '@/components/JsonLd';
import { PageHeader } from '@/components/PageHeader';
import { WorkGrid } from '@/components/WorkGrid';
import { industries, projects } from '@/data/projects';
import { mediaMap } from '@/lib/assets';
import { breadcrumbJsonLd } from '@/lib/jsonld';
import { absoluteUrl, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Our work',
  description: `${projects.length} websites and digital marketing projects for hospitality, adventure & travel, corporate and real-estate brands, by Dishan Web Wing.`,
  path: '/work',
});

export default function WorkPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: 'Work', path: '/work' }]),
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Dishan Web Wing projects',
            itemListElement: projects.map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: absoluteUrl(`/work/${p.slug}`),
              name: p.name,
            })),
          },
        ]}
      />
      <PageHeader
        title="Our work"
        crumbs={[{ href: '/work', label: 'Work' }]}
        lead={`${projects.length} projects across ${industries.length} industries: websites, search, social, business profiles and paid advertising for brands that want to be found and chosen.`}
      />
      <section aria-label="Projects" className="container-site pb-24 sm:pb-32">
        <WorkGrid projects={projects} media={mediaMap(projects.map((p) => p.slug))} />
      </section>
    </>
  );
}
