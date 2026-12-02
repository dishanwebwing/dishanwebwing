import { AiSearchBand } from '@/components/AiSearchBand';
import { ContactScrub } from '@/components/ContactScrub';
import { Hero } from '@/components/Hero';
import { Intro } from '@/components/Intro';
import { LaptopShowcase } from '@/components/LaptopShowcase';
import { ProcessLine } from '@/components/ProcessLine';
import { ProofNumbers } from '@/components/ProofNumbers';
import { SectionBadge } from '@/components/SectionBadge';
import { ServiceList } from '@/components/ServiceList';
import { getFeaturedProjects, projects } from '@/data/projects';
import { services } from '@/data/services';
import { home } from '@/data/site';
import { projectMedia, publicAsset } from '@/lib/assets';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ path: '/' });

export default function HomePage() {
  const eagleSrc = publicAsset('assets/eagle.mp4');
  const featured = getFeaturedProjects().map((project) => ({ project, media: projectMedia(project.slug) }));

  return (
    <>
      <Hero eagle={eagleSrc ? { src: eagleSrc, poster: publicAsset('assets/eagle-poster.webp') } : null} />
      <Intro images={{ a: publicAsset('assets/about-1.webp'), b: publicAsset('assets/about-2.webp') }} />
      <ProofNumbers />

      <section aria-labelledby="services-heading" className="pb-24 sm:pb-32">
        <div className="container-site">
          <SectionBadge n={2} label={home.services.badge} />
          <h2 id="services-heading" data-reveal style={{ '--reveal-delay': '80ms' } as React.CSSProperties} className="h2 mt-8 max-w-[22ch] text-ink">
            {home.services.heading}
          </h2>
          <div className="mt-12 sm:mt-16">
            <ServiceList services={services} />
          </div>
        </div>
      </section>

      <LaptopShowcase items={featured} total={projects.length} />

      <section aria-labelledby="process-heading" className="py-24 sm:py-32">
        <div className="container-site">
          <SectionBadge n={4} label={home.process.badge} />
          <h2 id="process-heading" data-reveal style={{ '--reveal-delay': '80ms' } as React.CSSProperties} className="h2 mt-8 max-w-[20ch] text-ink">
            {home.process.heading}
          </h2>
          <ProcessLine />
        </div>
      </section>

      <AiSearchBand />

      <ContactScrub video={publicAsset('assets/contact.mp4')} badge={{ n: 5, label: 'Start a project' }} />
    </>
  );
}
