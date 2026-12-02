import Link from 'next/link';
import { home } from '@/data/site';

/** Infinite marquee directly under the contact section, in its green-grey tones. The whole band links to /contact. */
export function Marquee() {
  const items = Array.from({ length: 4 }, () => home.marquee).flat();
  const row = (
    <span className="flex shrink-0 items-center">
      {items.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className="px-6 sm:px-10">{t}</span>
          <span className="text-[#738273]">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <div className="group relative overflow-hidden border-y border-[#EAECE9] bg-white py-6 sm:py-8">
      <span
        aria-hidden="true"
        className="marquee-track flex w-max font-sans text-[clamp(2rem,6vw,5rem)] font-normal leading-none tracking-[-0.04em] text-[#1C2E1E] transition-opacity duration-500 group-hover:opacity-70"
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
