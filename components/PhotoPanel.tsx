'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';

/**
 * A real photo in a rounded panel. `effect="parallax"` drifts it a few pixels with scroll,
 * `effect="kenburns"` slowly zooms it. Both are transform-only and off under reduced motion.
 */
export function PhotoPanel({
  src,
  alt,
  sizes,
  effect,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  effect: 'parallax' | 'kenburns';
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (effect !== 'parallax' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = wrap.current?.getBoundingClientRect();
      if (!r || !img.current) return;
      const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight; // -1..1 around centre
      img.current.style.transform = `translate3d(0, ${(-p * 24).toFixed(1)}px, 0) scale(1.08)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [effect]);

  return (
    <div ref={wrap} className={cn('relative overflow-hidden rounded-card bg-soft', className)}>
      <div ref={img} className={cn('absolute inset-0', effect === 'kenburns' ? 'ken-burns' : 'scale-[1.08]')}>
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      </div>
    </div>
  );
}
