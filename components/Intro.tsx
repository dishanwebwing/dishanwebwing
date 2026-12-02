import { home } from '@/data/site';
import { DiscoveryJourney } from './DiscoveryJourney';
import { PhoneShowcase } from './PhoneShowcase';
import { PhotoPanel } from './PhotoPanel';
import { RollButton } from './RollButton';
import { SectionBadge } from './SectionBadge';

type Props = {
  images: { a: string | null; b: string | null };
  /** Phone screenshots of client sites (fallback for the left panel). */
  phones: { slug: string; src: string; name: string }[];
  /** A client screenshot for the "discovery journey" (fallback for the right panel). */
  shot: string | null;
};

const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as React.CSSProperties;

export function Intro({ images, phones, shot }: Props) {
  const { intro } = home;
  return (
    <section aria-labelledby="intro-heading" className="py-24 sm:py-32">
      <div className="container-site">
        <SectionBadge n={1} label={intro.badge} />
        <h2 id="intro-heading" data-reveal style={delay(80)} className="h2 mt-8 max-w-[24ch] text-ink">
          {intro.heading}
        </h2>
        <div data-nav-glass="dense" className="mt-12 grid gap-8 sm:mt-16 lg:grid-cols-[26%_minmax(0,1fr)_48%] lg:items-end lg:gap-8">
          <div data-reveal style={delay(120)} className="hidden lg:block lg:self-start">
            {images.a ? (
              <PhotoPanel src={images.a} alt="Dishan Web Wing studio" sizes="26vw" effect="parallax" className="aspect-[438/346]" />
            ) : (
              <PhoneShowcase shots={phones} className="aspect-[438/346]" />
            )}
          </div>
          <div data-reveal style={delay(160)} className="lg:pb-2">
            <p className="body-lg max-w-[34ch]">{intro.body}</p>
            <RollButton href={intro.cta.href} label={intro.cta.label} variant="accent" className="mt-8" />
          </div>
          <div data-reveal style={delay(240)}>
            {images.b ? (
              <PhotoPanel
                src={images.b}
                alt="Dishan Web Wing work in progress"
                sizes="(min-width:1024px) 48vw, 100vw"
                effect="kenburns"
                className="aspect-[3/2]"
              />
            ) : (
              <DiscoveryJourney shot={shot} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
