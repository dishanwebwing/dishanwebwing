'use client';

import Image from 'next/image';
import { AnimatePresence, m, useMotionValue, useSpring } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import type { Service } from '@/data/services';
import { cn } from '@/lib/cn';

/**
 * Minimal accordion list. Desktop: hover expands a row and a small preview card follows the cursor.
 * Touch/keyboard: tap or press to expand.
 */
type Preview = { src: string; name: string } | null;

export function ServiceList({
  services,
  previews = {},
  headingLevel = 'h3',
}: {
  services: Service[];
  /** Per service slug: a client screenshot shown in the cursor card. */
  previews?: Record<string, Preview>;
  headingLevel?: 'h2' | 'h3';
}) {
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const baseId = useId();
  const Heading = headingLevel;

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 30, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 30, mass: 0.6 });

  const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches;

  return (
    <div className="relative">
      <ul
        ref={listRef}
        className="border-t border-line"
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse' || !listRef.current) return;
          const r = listRef.current.getBoundingClientRect();
          // Keep the card in the right half so it never covers the description.
          x.set(Math.min(Math.max(e.clientX - r.left + 32, r.width * 0.58), r.width - 236));
          y.set(e.clientY - r.top - 90);
        }}
        onPointerEnter={(e) => e.pointerType === 'mouse' && canHover() && setHovering(true)}
        onPointerLeave={() => setHovering(false)}
      >
        {services.map((s, i) => {
          const open = active === i;
          const panelId = `${baseId}-panel-${i}`;
          const btnId = `${baseId}-btn-${i}`;
          return (
            <li
              key={s.slug}
              data-reveal
              style={{ '--reveal-delay': `${Math.min(i, 6) * 60}ms` } as React.CSSProperties}
              className="border-b border-line"
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse' && canHover()) setActive(i);
              }}
            >
              <Heading className="m-0">
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setActive(open && !canHover() ? -1 : i)}
                  className="group flex w-full items-center gap-4 py-6 text-left sm:gap-8 sm:py-8"
                >
                  <span className="w-8 shrink-0 text-[13px] tabular-nums text-subtle sm:w-12">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={cn(
                      'flex-1 font-display text-[clamp(1.5rem,4.2vw,3.25rem)] font-medium leading-[1.05] tracking-[-0.03em] transition-[color,transform] duration-500 ease-brand',
                      open ? 'text-ink lg:translate-x-2' : 'text-subtle group-hover:text-ink',
                    )}
                  >
                    {s.name}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid size-11 shrink-0 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-500 ease-brand',
                      open ? 'rotate-45 border-ink bg-ink text-white' : 'border-line text-ink',
                    )}
                  >
                    <Plus className="size-4" />
                  </span>
                </button>
              </Heading>
              <div
                id={panelId}
                role="region"
                aria-labelledby={btnId}
                className={cn(
                  'grid transition-[grid-template-rows,opacity] duration-500 ease-brand',
                  open ? 'grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0',
                )}
              >
                <div className="overflow-hidden">
                  <div className="flex max-w-[680px] flex-col gap-5 pb-8 pl-12 sm:pl-20 lg:h-[164px] lg:pb-0">
                    <p className="max-w-[52ch] text-base leading-relaxed text-muted sm:text-lg">{s.description}</p>
                    <ul className="flex flex-wrap gap-2">
                      {s.tags.map((t) => (
                        <li key={t} className="rounded-full border border-line px-3 py-1.5 text-[13px] text-ink">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Cursor-following preview card (desktop, mouse only) */}
      <AnimatePresence>
        {hovering && active >= 0 && (
          <m.div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-10 hidden w-[220px] lg:block"
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
          >
            <div className="overflow-hidden rounded-card bg-ink p-3 text-white shadow-2xl">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[radial-gradient(120%_100%_at_20%_0%,#374151_0%,#111827_70%)]">
                {(() => {
                  const pv = previews[services[active]?.slug ?? ''];
                  return pv ? (
                    <Image src={pv.src} alt="" fill sizes="220px" className="object-cover object-top" />
                  ) : (
                    <div className="fluted absolute inset-0 opacity-40" />
                  );
                })()}
                <span className="absolute bottom-2 left-2 rounded-full bg-ink/80 px-2 py-0.5 font-display text-[13px] font-medium tracking-[-0.02em] backdrop-blur">
                  {String(active + 1).padStart(2, '0')}
                </span>
              </div>
              <p className="mt-3 text-[13px] text-white/70">{services[active]?.short}</p>
              {previews[services[active]?.slug ?? ''] && (
                <p className="mt-1 truncate text-[12px] text-white/70">e.g. {previews[services[active]!.slug]!.name}</p>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
