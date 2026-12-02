'use client';

import dynamic from 'next/dynamic';
import { home } from '@/data/site';
import type { RibbonCard } from './WorkRibbon';
import { SectionBadge } from './SectionBadge';

// Client-only (three.js); the placeholder keeps the 900vh track's height so nothing below shifts.
const WorkRibbon = dynamic(() => import('./WorkRibbon'), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="h-[900vh] bg-[#0a0a0b]" />,
});

/** Work section wrapper: dark band with the section badge, then the ribbon. The glass nav turns dark over it. */
export function WorkRibbonSection({ items }: { items: RibbonCard[] }) {
  return (
    <section aria-label="Featured client work" data-nav-theme="dark" data-nav-glass="dense" className="on-dark relative bg-[#0a0a0b] text-[#f4f1ea]">
      <div className="container-site pb-6 pt-24 sm:pt-28">
        <SectionBadge n={3} label={home.work.badge} tone="dark" />
      </div>
      <WorkRibbon items={items} />
    </section>
  );
}
