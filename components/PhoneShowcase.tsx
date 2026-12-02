'use client';

import Image from 'next/image';
import { AnimatePresence, m, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

type Shot = { slug: string; src: string; name: string };

/**
 * A CSS phone that cycles through real client sites (phone screenshots) every 3s with a vertical slide.
 * Pauses off screen; reduced motion shows the first screen, still.
 */
export function PhoneShowcase({ shots, className }: { shots: Shot[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' });
  const [i, setI] = useState(0);
  const [reduce, setReduce] = useState(false);

  useEffect(() => setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  useEffect(() => {
    if (reduce || !inView || shots.length < 2) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % shots.length), 3000);
    return () => window.clearInterval(t);
  }, [reduce, inView, shots.length]);

  const shot = shots[i];
  return (
    <div
      ref={ref}
      className={cn(
        'relative grid place-items-center overflow-hidden rounded-card bg-[radial-gradient(120%_90%_at_15%_0%,#ffffff_0%,#ececec_45%,#d9dadd_100%)]',
        className,
      )}
    >
      <div aria-hidden="true" className="fluted absolute inset-0 opacity-70 [background-size:22px_100%]" />
      {/* Phone */}
      <div className="relative aspect-[390/844] h-[84%] rounded-[12%/5.6%] bg-[#0c0d10] p-[3.2%] shadow-[0_30px_60px_-24px_rgba(17,24,39,.45),inset_0_0_0_1px_rgba(255,255,255,.08)]">
        <div className="relative h-full w-full overflow-hidden rounded-[9.5%/4.4%] bg-white">
          <AnimatePresence initial={false} mode="popLayout">
            {shot && (
              <m.div
                key={shot.slug}
                className="absolute inset-0"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '-100%' }}
                transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
              >
                <Image src={shot.src} alt={`${shot.name} on a phone`} fill sizes="160px" className="object-cover object-top" />
              </m.div>
            )}
          </AnimatePresence>
          <span aria-hidden="true" className="absolute left-1/2 top-[1.6%] z-10 h-[3.2%] w-[30%] -translate-x-1/2 rounded-full bg-[#0c0d10]" />
        </div>
      </div>
      {shot && (
        <p className="absolute bottom-3 left-4 right-4 truncate text-[12px] text-ink/70" aria-live="off">
          {shot.name}
        </p>
      )}
    </div>
  );
}
