import Link from 'next/link';
import { home } from '@/data/site';

/** Infinite marquee CTA directly above the footer (the contact section flows into it). The whole band links to /contact. */
export function Marquee() {
  const items = Array.from({ length: 4 }, () => home.marquee).flat();
  const row = (
    <span className="flex shrink-0 items-center">
      {items.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className="px-6 sm:px-10">{t}</span>
          <span className="text-accent">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <div className="group relative overflow-hidden border-b border-line bg-white py-6 sm:py-8">
      <span
        aria-hidden="true"
        className="marquee-track flex w-max font-display text-[clamp(2rem,6vw,5rem)] font-medium leading-none tracking-[-0.03em] text-ink transition-opacity duration-500 group-hover:opacity-70"
      >
        {row}
        {row}
      </span>
      {/* Stretched link: no visible text of its own, so its name comes from the sr-only label. */}
      <Link href="/contact" className="absolute inset-0 focus-visible:outline-offset-[-4px]">
        <span className="sr-only">{home.marquee.join(' or ')}</span>
      </Link>
    </div>
  );
}
