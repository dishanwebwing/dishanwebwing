import { home } from '@/data/site';
import { DiscoveryJourney } from './DiscoveryJourney';
import { PhoneShowcase } from './PhoneShowcase';
import { PhotoPanel } from './PhotoPanel';
import { RollButton } from './RollButton';
import { SectionBadge } from './SectionBadge';

type Props = {
  images: { a: string | null; b: string | null };
  /** Tall phone screenshots of client sites (fallback for the left panel). */
  phones: { slug: string; src: string; name: string }[];
  /** A client screenshot for the "discovery journey" (fallback for the right panel). */
  shot: string | null;
};

const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as React.CSSProperties;

/**
 * Intro. Phones: text → phone → discovery. Tablets: text, then the two panels side by side.
 * Desktop: 26% / 1fr / 48%, both panels exactly the same height.
 */
export function Intro({ images, phones, shot }: Props) {
  const { intro } = home;
  return (
    <section aria-labelledby="intro-heading" className="pb-24 pt-28 sm:pb-32 sm:pt-36">
      <div className="container-site">
        <SectionBadge n={1} label={intro.badge} />
        <h2 id="intro-heading" data-reveal style={delay(80)} className="h2 mt-8 max-w-[24ch] text-ink">
          {intro.heading}
        </h2>
        <div
          data-nav-glass="dense"
          className="mt-12 grid gap-6 sm:mt-16 md:grid-cols-2 lg:grid-cols-[26%_minmax(0,1fr)_48%] lg:items-stretch lg:gap-8"
        >
          <div data-intro-copy data-reveal style={delay(120)} className="md:col-span-2 lg:order-2 lg:col-span-1 lg:self-end lg:pb-2">
            <p className="body-lg max-w-[34ch]">{intro.body}</p>
            <RollButton href={intro.cta.href} label={intro.cta.label} variant="accent" className="mt-8" />
          </div>
          <div data-reveal style={delay(160)} className="aspect-square md:aspect-[4/5] lg:order-1 lg:aspect-auto">
            {images.a ? (
              <PhotoPanel src={images.a} alt="Dishan Web Wing studio" sizes="(min-width:1024px) 26vw, (min-width:768px) 50vw, 100vw" effect="parallax" className="h-full" />
            ) : (
              <PhoneShowcase shots={phones} className="h-full" />
            )}
          </div>
          <div data-reveal style={delay(220)} className="aspect-[4/3] md:aspect-[4/5] lg:order-3 lg:aspect-[3/2]">
            {images.b ? (
              <PhotoPanel src={images.b} alt="Dishan Web Wing work in progress" sizes="(min-width:1024px) 48vw, 100vw" effect="kenburns" className="h-full" />
            ) : (
              <DiscoveryJourney shot={shot} className="h-full" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
