import { AiSearchBand } from '@/components/AiSearchBand';
import { ContactSection } from '@/components/ContactSection';
import { Hero } from '@/components/Hero';
import { Intro } from '@/components/Intro';
import { ProcessLine } from '@/components/ProcessLine';
import { ProofNumbers } from '@/components/ProofNumbers';
import { SectionBadge } from '@/components/SectionBadge';
import { ServiceList } from '@/components/ServiceList';
import { WorkRibbon } from '@/components/WorkRibbon';
import { getFeaturedProjects, getProject, projects } from '@/data/projects';
import { serviceMatch, services } from '@/data/services';
import { home } from '@/data/site';
import { findImage, JOURNEY_SLUG, mobileShots, projectMedia, publicAsset } from '@/lib/assets';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ path: '/' });

export default function HomePage() {
  const eagleSrc = publicAsset('assets/eagle.mp4');
  // Featured projects first, then the rest, so the ribbon loops through the whole portfolio.
  const featured = getFeaturedProjects();
  const ribbon = [...featured, ...projects.filter((p) => !featured.includes(p))].map((project) => ({
    project,
    media: projectMedia(project.slug),
  }));
  const phones = mobileShots(projects.map((p) => p.slug)).map((s) => ({ ...s, name: getProject(s.slug)?.name ?? s.slug }));
  const journeyShot = projectMedia(JOURNEY_SLUG).card;
  // Hover card on each service row: a real client screenshot from that kind of work.
  const used = new Set<string>();
  const previews = Object.fromEntries(
    services.map((sv) => {
      const match = serviceMatch[sv.slug] ?? serviceMatch['website-design-development']!;
      const pick =
        projects.find((p) => match(p) && projectMedia(p.slug).card && !used.has(p.slug)) ??
        projects.find((p) => match(p) && projectMedia(p.slug).card);
      if (!pick) return [sv.slug, null];
      used.add(pick.slug);
      return [sv.slug, { src: projectMedia(pick.slug).card!, name: pick.name }];
    }),
  );

  return (
    <>
      <Hero eagle={eagleSrc ? { src: eagleSrc, poster: publicAsset('assets/eagle-poster.webp') } : null} />
      <Intro images={{ a: findImage('assets/about-1'), b: findImage('assets/about-2') }} phones={phones} shot={journeyShot} />
      <ProofNumbers />

      <section aria-labelledby="services-heading" className="pb-24 sm:pb-32">
        <div className="container-site">
          <SectionBadge n={2} label={home.services.badge} />
          <h2
            id="services-heading"
            data-reveal
            style={{ '--reveal-delay': '80ms' } as React.CSSProperties}
            className="h2 mt-8 max-w-[22ch] text-ink"
          >
            {home.services.heading}
          </h2>
          <div className="mt-12 sm:mt-16">
            <ServiceList services={services} previews={previews} />
          </div>
        </div>
      </section>

      <WorkRibbon items={ribbon} total={projects.length} />

      <section aria-labelledby="process-heading" className="py-24 sm:py-32">
        <div className="container-site">
          <SectionBadge n={4} label={home.process.badge} />
          <h2
            id="process-heading"
            data-reveal
            style={{ '--reveal-delay': '80ms' } as React.CSSProperties}
            className="h2 mt-8 max-w-[20ch] text-ink"
          >
            {home.process.heading}
          </h2>
          <ProcessLine />
        </div>
      </section>

      <AiSearchBand />

      <ContactSection
        video={publicAsset('assets/contact.mp4')}
        poster={publicAsset('assets/contact-poster.webp')}
        shot={journeyShot}
        badge={{ n: 5, label: 'Start a project' }}
      />
    </>
  );
}
