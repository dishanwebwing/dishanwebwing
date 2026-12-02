import { AiSearchBand } from '@/components/AiSearchBand';
import { ContactCybernetic } from '@/components/ContactCybernetic';
import { Hero } from '@/components/Hero';
import { Intro } from '@/components/Intro';
import { ProcessLine } from '@/components/ProcessLine';
import { ProofNumbers } from '@/components/ProofNumbers';
import { SectionBadge } from '@/components/SectionBadge';
import { ServicesBento } from '@/components/ServicesBento';
import type { RibbonCard } from '@/components/WorkRibbon';
import { WorkRibbonSection } from '@/components/WorkRibbonSection';
import { domainOf, getProject, initialsOf, projects } from '@/data/projects';
import { services } from '@/data/services';
import { home } from '@/data/site';
import { findImage, JOURNEY_SLUG, mobileShots, projectMedia, publicAsset } from '@/lib/assets';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ path: '/' });

/** Work ribbon: the first six land in the 3×2 grid, the last two appear only in the ribbon. */
const RIBBON_SLUGS = [
  'jiana-suites',
  'aarna-coastal-resort',
  'hotel-shiva-inn',
  'gokarna-samudra',
  'srijan-spacia',
  'tajas-controls',
  'hotel-radiant-vista',
  'rudra-adventure',
];

export default function HomePage() {
  const eagleSrc = publicAsset('assets/eagle.mp4');
  const phones = mobileShots(projects.map((p) => p.slug)).map((s) => ({ ...s, name: getProject(s.slug)?.name ?? s.slug }));
  const ribbon: RibbonCard[] = RIBBON_SLUGS.flatMap((slug) => {
    const p = getProject(slug);
    if (!p) return [];
    const m = projectMedia(slug);
    return [
      {
        slug,
        title: p.name,
        video: m.video,
        // Not recordable: its screenshot (or property photo) as the texture; else a branded texture.
        image: m.card ?? m.photo ?? null,
        mobile: m.mobile ?? null,
        initials: initialsOf(p.name),
        domain: domainOf(p.url) ?? p.industry,
        poster: m.card ?? m.photo ?? null,
      },
    ];
  });

  return (
    <>
      <Hero eagle={eagleSrc ? { src: eagleSrc, poster: publicAsset('assets/eagle-poster.webp') } : null} />
      <Intro
        images={{ a: findImage('assets/about-1'), b: findImage('assets/about-2') }}
        phones={phones}
        shot={projectMedia(JOURNEY_SLUG).card}
      />
      <ProofNumbers />
      <ServicesBento services={services} />
      <WorkRibbonSection items={ribbon} />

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

      <AiSearchBand fadeTo="#f3f1fb" />

      <ContactCybernetic video="/assets/contact-figure.mp4" poster={publicAsset('assets/contact-figure.webp')} />
    </>
  );
}
