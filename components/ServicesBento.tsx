import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Service } from '@/data/services';
import { home } from '@/data/site';
import { cn } from '@/lib/cn';
import { SectionBadge } from './SectionBadge';

const d = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties;

/** Line-art icons (1.5px stroke). Every stroke has pathLength=1 so it can draw itself on reveal. */
const icons: Record<string, ReactNode> = {
  // a browser window builds
  'website-design-development': (
    <>
      <rect pathLength={1} x="4" y="8" width="40" height="32" rx="3" style={d(0)} />
      <path pathLength={1} d="M4 15h40" style={d(150)} />
      <path pathLength={1} d="M8 11.5h.01M11 11.5h.01M14 11.5h.01" style={d(250)} />
      <rect pathLength={1} className="ico-lift" x="9" y="19" width="30" height="8" rx="1.5" style={d(350)} />
      <path pathLength={1} className="ico-lift-2" d="M9 31.5h18" style={d(500)} />
      <path pathLength={1} className="ico-lift-2" d="M9 35.5h11" style={d(600)} />
    </>
  ),
  // a magnifier with rank bars
  'seo-aeo-geo': (
    <>
      <circle pathLength={1} cx="17" cy="17" r="10" style={d(0)} />
      <path pathLength={1} d="M24.5 24.5 31 31" style={d(200)} />
      <path pathLength={1} className="ico-bar" d="M34 42v-6" style={d(350)} />
      <path pathLength={1} className="ico-bar" d="M39 42v-11" style={d(450)} />
      <path pathLength={1} className="ico-bar" d="M44 42V24" style={d(550)} />
      <path pathLength={1} d="M12 17h10M17 12v10" style={d(300)} />
    </>
  ),
  // a cursor clicking a target
  'performance-advertising': (
    <>
      <circle pathLength={1} cx="20" cy="20" r="15" style={d(0)} />
      <circle pathLength={1} className="ico-pulse" cx="20" cy="20" r="9" style={d(150)} />
      <circle pathLength={1} cx="20" cy="20" r="3" style={d(300)} />
      <path pathLength={1} className="ico-click" d="m27 27 14 5-6 2.5-2.5 6z" style={d(450)} />
    </>
  ),
  // chat bubbles
  'social-media-management': (
    <>
      <path pathLength={1} className="ico-bob" d="M7 8h22a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H16l-6 5v-5H7a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3Z" style={d(0)} />
      <path pathLength={1} className="ico-bob" d="M11 15h14M11 19.5h9" style={d(250)} />
      <path pathLength={1} className="ico-bob-2" d="M36 19h5a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-2v5l-6-5h-8a3 3 0 0 1-3-3v-3" style={d(400)} />
    </>
  ),
  // a map pin with stars
  'business-profile-reputation': (
    <>
      <path pathLength={1} className="ico-pin" d="M17 44S6 33.5 6 22a11 11 0 0 1 22 0c0 11.5-11 22-11 22Z" style={d(0)} />
      <circle pathLength={1} className="ico-pin" cx="17" cy="22" r="4" style={d(200)} />
      <path pathLength={1} className="ico-star" d="m37 6 1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5Z" style={d(350)} />
      <path pathLength={1} className="ico-star-2" d="m40 23 1.1 2.2 2.4.4-1.7 1.7.4 2.4-2.2-1.1-2.2 1.1.4-2.4-1.7-1.7 2.4-.4Z" style={d(500)} />
    </>
  ),
};

/** Tile titles as they appear on the home page. */
const titles: Record<string, ReactNode> = {
  'performance-advertising': (
    <>
      Performance advertising <span className="text-subtle">(Google Ads, Meta Ads)</span>
    </>
  ),
};

/**
 * "What we do": calm, editorial bento. Sticky intro on the left; five tiles on the right whose
 * line icons draw in as they appear and move a little on hover. No images, no numbers beyond the index.
 */
export function ServicesBento({ services }: { services: Service[] }) {
  return (
    <section aria-labelledby="services-heading" className="bg-white py-24 sm:py-32">
      <div className="container-site grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionBadge n={2} label={home.services.badge} />
          <h2
            id="services-heading"
            data-reveal
            style={{ '--reveal-delay': '80ms' } as React.CSSProperties}
            className="h2 mt-8 max-w-[16ch] text-ink"
          >
            {home.services.heading}
          </h2>
          <p data-reveal style={{ '--reveal-delay': '160ms' } as React.CSSProperties} className="body-lg mt-6 max-w-[34ch]">
            {home.services.line}
          </p>
        </div>

        <ul className="grid gap-4 md:grid-cols-2">
          {services.map((s, i) => (
            <li
              key={s.slug}
              data-reveal
              style={{ '--reveal-delay': `${i * 90}ms` } as React.CSSProperties}
              className={cn(i === 0 && 'md:col-span-2')}
            >
              <Link
                href={`/services#${s.slug}`}
                className="group relative flex h-full flex-col rounded-2xl border border-line bg-white p-7 transition-[transform,border-color] duration-500 ease-brand hover:-translate-y-0.5 hover:border-ink/35 sm:p-8"
              >
                <div className="flex items-start justify-between gap-6">
                  <span className="font-mono text-[12px] tracking-[.06em] text-subtle">{String(i + 1).padStart(2, '0')}</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 48 48"
                    className="draw size-12 shrink-0 text-ink"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {icons[s.slug]}
                  </svg>
                </div>
                <h3 className="mt-6 text-[24px] font-medium leading-[1.15] tracking-[-0.02em] text-ink sm:text-[28px]">
                  {titles[s.slug] ?? s.name}
                </h3>
                <p className={cn('mt-3 text-[15px] leading-relaxed text-muted', i === 0 ? 'max-w-[60ch]' : 'max-w-[40ch]')}>
                  {s.description}
                </p>
                <ul className="mt-6 flex flex-wrap gap-1.5 pr-10">
                  {s.tags.slice(0, 4).map((t) => (
                    <li key={t} className="rounded-full border border-line px-2.5 py-1 text-[12px] text-ink">
                      {t}
                    </li>
                  ))}
                </ul>
                <ArrowUpRight
                  aria-hidden="true"
                  className="absolute bottom-7 right-7 size-5 -translate-x-1 translate-y-1 text-ink opacity-0 transition-[opacity,transform] duration-500 ease-brand group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
