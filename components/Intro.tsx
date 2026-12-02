import { home } from '@/data/site';
import { AbstractPanel } from './AbstractPanel';
import { RollButton } from './RollButton';
import { SectionBadge } from './SectionBadge';

export function Intro({ images }: { images: { a: string | null; b: string | null } }) {
  const { intro } = home;
  return (
    <section aria-labelledby="intro-heading" className="py-24 sm:py-32">
      <div className="container-site">
        <SectionBadge n={1} label={intro.badge} />
        <h2 id="intro-heading" data-reveal style={{ '--reveal-delay': '80ms' } as React.CSSProperties} className="h2 mt-8 max-w-[24ch] text-ink">
          {intro.heading}
        </h2>
        <div className="mt-12 grid gap-8 sm:mt-16 lg:grid-cols-[26%_minmax(0,1fr)_48%] lg:items-end lg:gap-8">
          <AbstractPanel
            variant="fluted"
            src={images.a}
            alt="Dishan Web Wing studio"
            sizes="26vw"
            revealDelay={120}
            className="hidden aspect-[4/5] lg:block lg:self-start"
          />
          <div data-reveal style={{ '--reveal-delay': '160ms' } as React.CSSProperties} className="lg:pb-2">
            <p className="body-lg max-w-[34ch]">{intro.body}</p>
            <RollButton href={intro.cta.href} label={intro.cta.label} variant="accent" className="mt-8" />
          </div>
          <AbstractPanel
            variant="sphere"
            src={images.b}
            alt="Dishan Web Wing work in progress"
            sizes="(min-width:1024px) 48vw, 100vw"
            revealDelay={240}
            className="aspect-[3/2]"
          />
        </div>
      </div>
    </section>
  );
}
