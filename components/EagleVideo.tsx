'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * Optional hero video (only rendered when /public/assets/eagle.mp4 exists).
 * Plays muted on desktop under a fluted-glass overlay. The label fades in once the eagle lands.
 */
export function EagleVideo({ src, poster, label }: { src: string; poster: string | null; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [landed, setLanded] = useState(false);

  useEffect(() => {
    setEnabled(
      window.matchMedia('(min-width: 1024px)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const onTime = () => {
      if (v.duration && v.currentTime / v.duration > 0.8) setLanded(true);
    };
    v.addEventListener('timeupdate', onTime);
    return () => v.removeEventListener('timeupdate', onTime);
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-[5] w-1/2">
      <video
        ref={ref}
        src={src}
        poster={poster ?? undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="fade-in h-full w-full object-cover opacity-90 mix-blend-multiply [mask-image:radial-gradient(70%_70%_at_60%_50%,#000_40%,transparent_100%)]"
      />
      <div className="fluted absolute inset-0 opacity-60" />
      <p
        className={cn(
          'absolute bottom-[18%] right-[12%] text-[13px] font-medium uppercase tracking-[0.2em] text-ink/70 transition-opacity duration-1000 ease-brand',
          landed ? 'opacity-100' : 'opacity-0',
        )}
      >
        {label}
      </p>
    </div>
  );
}
