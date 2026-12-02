import { JsonLd } from '@/components/JsonLd';
import { PageHeader } from '@/components/PageHeader';
import { PhotoPanel } from '@/components/PhotoPanel';
import { ScreensWall } from '@/components/ScreensWall';
import { ProofNumbers } from '@/components/ProofNumbers';
import { RollButton } from '@/components/RollButton';
import { SectionBadge } from '@/components/SectionBadge';
import { industries, projects } from '@/data/projects';
import { about } from '@/data/site';
import { findImage, projectMedia } from '@/lib/assets';
import { breadcrumbJsonLd } from '@/lib/jsonld';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'About the studio',
  description: about.lead,
  path: '/about',
});

export default function AboutPage() {
  const aboutPhoto = findImage('assets/about-2');
  const wall = projects
    .map((p) => ({ slug: p.slug, name: p.name, src: projectMedia(p.slug).card }))
    .filter((s): s is { slug: string; name: string; src: string } => Boolean(s.src));
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'About', path: '/about' }])} />
      <PageHeader title={about.heading} crumbs={[{ href: '/about', label: 'About' }]} lead={about.lead} />

      <section aria-label="Studio" className="container-site pb-24 sm:pb-32">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          {aboutPhoto ? (
            <PhotoPanel src={aboutPhoto} alt="Dishan Web Wing studio" sizes="(min-width:1024px) 58vw, 100vw" effect="kenburns" className="aspect-[3/2]" />
          ) : (
            <ScreensWall shots={wall} className="aspect-[3/2]" />
          )}
          <div className="flex flex-col justify-end gap-5">
            {about.paragraphs.map((p, i) => (
              <p key={i} data-reveal className="body-lg">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      <ProofNumbers />

      <section aria-labelledby="principles-heading" className="bg-soft py-24 sm:py-32">
        <div className="container-site">
          <SectionBadge n={1} label="What we believe" />
          <h2 id="principles-heading" data-reveal style={{ '--reveal-delay': '80ms' } as React.CSSProperties} className="h2 mt-8 max-w-[20ch] text-ink">
            Principles behind every project.
          </h2>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {about.principles.map((p, i) => (
              <li key={p.title} data-reveal style={{ '--reveal-delay': `${i * 70}ms` } as React.CSSProperties} className="bg-white p-6 sm:p-8">
                <p className="text-[13px] tabular-nums text-subtle">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-6 text-xl font-medium tracking-tight text-ink">{p.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="industries-heading" className="py-24 sm:py-32">
        <div className="container-site grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <SectionBadge n={2} label="Who we work with" />
            <h2 id="industries-heading" data-reveal style={{ '--reveal-delay': '80ms' } as React.CSSProperties} className="h2 mt-8 max-w-[16ch] text-ink">
              Four industries, one approach.
            </h2>
          </div>
          <ul className="border-t border-line">
            {industries.map((ind) => {
              const n = projects.filter((p) => p.industry === ind).length;
              return (
                <li key={ind} className="flex items-baseline justify-between gap-6 border-b border-line py-6">
                  <span className="font-display text-[clamp(1.5rem,3vw,2.25rem)] font-medium tracking-[-0.02em] text-ink">
                    {ind}
                  </span>
                  <span className="text-[14px] tabular-nums text-subtle">
                    {n} {n === 1 ? 'project' : 'projects'}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="container-site mt-16 flex flex-wrap gap-3">
          <RollButton href="/work" label="See our work" />
          <RollButton href="/contact" label="Start a project" variant="accent" />
        </div>
      </section>
    </>
  );
}
