'use client';

import Image from 'next/image';
import { AnimatePresence, m, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

type Shot = { slug: string; src: string; name: string };

const SCROLL_MS = 6000; // slow scroll down each page
const HOLD_MS = 700; // pause at the bottom before switching
const FADE_MS = 600; // crossfade

/**
 * A phone that slowly scrolls each client's mobile site, then crossfades to the next one.
 * The next screenshot is mounted and loaded before the switch (never a blank screen); any shot that
 * fails to load is dropped from the rotation. Pauses off screen; reduced motion shows one still frame.
 */
export function PhoneShowcase({ shots, className }: { shots: Shot[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' });
  const [failed, setFailed] = useState<string[]>([]);
  const [loaded, setLoaded] = useState<string[]>([]);
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState<string | null>(null);
  const [reduce, setReduce] = useState(false);
  const [near, setNear] = useState(false);

  const list = shots.filter((s) => !failed.includes(s.slug));
  const current = list[cur % Math.max(1, list.length)];
  const next = list.length > 1 ? list[(cur + 1) % list.length] : undefined;
  const ready = (s?: Shot) => Boolean(s && loaded.includes(s.slug));

  useEffect(() => setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  // Start fetching only when the panel gets close to the viewport.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setNear(true), { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Advance after the scroll + hold, but only once the next screenshot is loaded.
  useEffect(() => {
    if (reduce || !inView || !ready(current) || !next) return;
    let t: number;
    const tryAdvance = () => {
      if (ready(next)) {
        setPrev(current!.slug);
        setCur((c) => (c + 1) % list.length);
      } else t = window.setTimeout(tryAdvance, 300);
    };
    t = window.setTimeout(tryAdvance, SCROLL_MS + HOLD_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, inView, reduce, loaded, list.length]);

  useEffect(() => {
    if (!prev) return;
    const t = window.setTimeout(() => setPrev(null), FADE_MS + 50);
    return () => window.clearTimeout(t);
  }, [prev]);

  const onLoad = (slug: string) => setLoaded((l) => (l.includes(slug) ? l : [...l, slug]));
  const onError = (slug: string) => setFailed((f) => (f.includes(slug) ? f : [...f, slug]));

  // Layers: the outgoing shot (under), the current one (fading in on top), and the next one preloading.
  const layers = [
    ...(prev && prev !== current?.slug ? list.filter((s) => s.slug === prev) : []),
    ...(current ? [current] : []),
    ...(next && next.slug !== prev ? [next] : []),
  ];

  return (
    <div ref={ref} className={cn('relative grid place-items-center overflow-hidden rounded-card bg-[#F3F4F6]', className)}>
      <div className="relative aspect-[390/844] h-[88%]">
        {/* soft shadow underneath */}
        <span aria-hidden="true" className="absolute -bottom-3 left-1/2 h-5 w-[86%] -translate-x-1/2 rounded-[50%] bg-ink/25 blur-md" />
        {/* frame: thin bezel, 10px screen radius, notch */}
        <div className="relative h-full w-full rounded-[14px] bg-[#0c0d10] p-[4px] shadow-[0_18px_36px_-18px_rgba(17,24,39,.55),inset_0_0_0_1px_rgba(255,255,255,.08)]">
          <div className="relative h-full w-full overflow-hidden rounded-[10px] bg-[#e5e7eb] [container-type:size]">
            {near &&
              layers.map((s) => {
                const isCurrent = s.slug === current?.slug;
                const isNext = !isCurrent && s.slug === next?.slug && s.slug !== prev;
                return (
                  <div
                    key={s.slug}
                    aria-hidden={!isCurrent}
                    className={cn('absolute inset-0', isCurrent && prev ? 'phone-fade-in' : '', isNext && 'invisible')}
                    style={{ zIndex: isCurrent ? 2 : 1 }}
                  >
                    <Image
                      src={s.src}
                      alt={isCurrent ? `${s.name} website on a phone` : ''}
                      width={390}
                      height={1200}
                      sizes="200px"
                      loading="eager"
                      onLoad={() => onLoad(s.slug)}
                      onError={() => onError(s.slug)}
                      className={cn(
                        'block h-auto min-h-full w-full object-cover object-top',
                        // keep the class on the outgoing shot so it stays scrolled while it fades out
                        (isCurrent || s.slug === prev) && !reduce && ready(s) && 'phone-scroll',
                      )}
                      style={{ animationPlayState: inView ? 'running' : 'paused' }}
                    />
                  </div>
                );
              })}
          </div>
          <span aria-hidden="true" className="absolute left-1/2 top-[7px] z-10 h-[2.4%] w-[30%] -translate-x-1/2 rounded-full bg-[#0c0d10]" />
        </div>
      </div>

      {current && (
        <div className="absolute bottom-3 left-3 z-10 overflow-hidden rounded-full border border-white/70 bg-white/60 shadow-[0_4px_16px_-8px_rgba(17,24,39,.25)] backdrop-blur-md">
          <AnimatePresence mode="wait" initial={false}>
            <m.span
              key={current.slug}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="block px-3 py-1 text-[12px] font-medium text-ink"
            >
              {current.name}
            </m.span>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
