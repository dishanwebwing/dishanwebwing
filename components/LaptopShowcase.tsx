'use client';

import Link from 'next/link';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { home } from '@/data/site';
import { serviceLabels, type Project } from '@/data/projects';
import type { ProjectMedia } from '@/lib/assets';
import { Laptop } from './Laptop';
import { ProjectScreen } from './ProjectScreen';
import { RollButton } from './RollButton';
import { SectionBadge } from './SectionBadge';

type Item = { project: Project; media: ProjectMedia };

const pad = (n: number) => String(n).padStart(2, '0');

function Heading({ id }: { id?: string }) {
  return (
    <>
      <SectionBadge n={3} label={home.work.badge} />
      <h2 id={id} data-reveal style={{ '--reveal-delay': '80ms' } as CSSProperties} className="h2 mt-6 text-ink">
        {home.work.heading}
      </h2>
    </>
  );
}

/**
 * Pinned "laptop dive" on desktop: scrolling scales the laptop up until its screen fills the stage,
 * then projects switch in place (buttons or arrow keys). Mobile gets a snap carousel.
 */
export function LaptopShowcase({ items, total }: { items: Item[]; total: number }) {
  const [index, setIndex] = useState(0);
  const [flash, setFlash] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const laptopRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLDivElement>(null);
  const count = items.length;
  const current = items[index]!;
  const { project } = current;

  const go = useCallback(
    (dir: 1 | -1) => {
      setIndex((i) => (i + dir + count) % count);
      setFlash((f) => f + 1);
    },
    [count],
  );

  // Arrow keys while the scene is on screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const target = e.target;
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const el = pinRef.current;
      if (!el || el.offsetParent === null) return;
      const r = el.getBoundingClientRect();
      const mid = window.innerHeight / 2;
      if (r.top > mid || r.bottom < mid) return;
      e.preventDefault();
      go(e.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  // Scroll-scrubbed dive (GSAP + ScrollTrigger), desktop + motion allowed only.
  useEffect(() => {
    let cancelled = false;
    let revert: (() => void) | undefined;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: pinRef.current, start: 'top top', end: 'bottom bottom', scrub: true },
        });
        tl.fromTo(laptopRef.current, { scale: 0.56, xPercent: 22, yPercent: 14 }, { scale: 1, xPercent: 0, yPercent: 0, duration: 0.55 }, 0)
          .fromTo(introRef.current, { opacity: 1, y: 0 }, { opacity: 0, y: -48, duration: 0.3 }, 0.08)
          .fromTo(asideRef.current, { opacity: 0, x: 56 }, { opacity: 1, x: 0, duration: 0.22 }, 0.38)
          .to({}, { duration: 0.3 });
      });
      revert = () => mm.revert();
    });
    return () => {
      cancelled = true;
      revert?.();
    };
  }, []);

  return (
    <section ref={sectionRef} aria-labelledby="work-heading" className="relative bg-soft">
      {/* ---------- Desktop: pinned scene ---------- */}
      <div ref={pinRef} className="hidden lg:block lg:h-[260vh] motion-reduce:lg:h-auto">
        <div className="lg:sticky lg:top-0 lg:h-[100svh] lg:overflow-hidden motion-reduce:lg:static motion-reduce:lg:h-auto">
          <div className="container-site relative flex h-full flex-col pb-8 pt-24 motion-reduce:pt-28">
            <div ref={introRef} className="absolute left-12 top-28 z-10 motion-reduce:static">
              <Heading id="work-heading" />
            </div>

            <div className="grid flex-1 grid-cols-[minmax(0,1fr)_360px] items-center gap-12 xl:grid-cols-[minmax(0,1fr)_400px] motion-reduce:mt-12">
              <div className="flex justify-center">
                <div ref={laptopRef} className="w-[88%] max-w-[calc((100svh-160px)*1.3)] origin-center will-change-transform">
                  <Laptop>
                    <AnimatePresence initial={false}>
                      <m.div
                        key={project.slug}
                        className="absolute inset-0"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45 }}
                      >
                        <ProjectScreen project={project} media={current.media} scroll sizes="(min-width:1280px) 60vw, 62vw" />
                      </m.div>
                    </AnimatePresence>
                    {/* Warm the next screen so switching never shows a blank frame. */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-0">
                      <ProjectScreen
                        project={items[(index + 1) % count]!.project}
                        media={items[(index + 1) % count]!.media}
                        scroll
                        sizes="(min-width:1280px) 60vw, 62vw"
                      />
                    </div>
                    {flash > 0 && (
                      <m.div
                        key={`flash-${flash}`}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-10 bg-white"
                        initial={{ opacity: 0.9 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                      />
                    )}
                  </Laptop>
                </div>
              </div>

              <div ref={asideRef}>
                <p className="sr-only" aria-live="polite">
                  {`Project ${index + 1} of ${count}: ${project.name}`}
                </p>
                <article className="relative rounded-card bg-white p-7 shadow-[0_1px_2px_rgba(17,24,39,.04),0_30px_60px_-30px_rgba(17,24,39,.22)]">
                  <div aria-hidden="true" className="absolute right-7 top-7 flex gap-1.5">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="size-2.5 rounded-full bg-soft shadow-[inset_0_1px_2px_rgba(17,24,39,.22)]" />
                    ))}
                  </div>
                  <p className="label">Client work · {pad(index + 1)}</p>
                  <AnimatePresence mode="wait" initial={false}>
                    <m.div
                      key={project.slug}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                    >
                      <h3 className="mt-4 min-h-[2em] font-display text-[clamp(1.85rem,2.5vw,2.5rem)] font-semibold uppercase leading-[0.92] tracking-[-0.045em] text-ink">
                        {project.name}
                      </h3>
                      <div aria-hidden="true" className="relative my-6 border-t border-dashed border-line">
                        <span className="absolute -left-[38px] -top-2.5 size-5 rounded-full bg-soft" />
                        <span className="absolute -right-[38px] -top-2.5 size-5 rounded-full bg-soft" />
                      </div>
                      <dl className="grid gap-3 text-[14px]">
                        <div className="flex justify-between gap-6">
                          <dt className="text-subtle">Industry</dt>
                          <dd className="text-right text-ink">{project.industry}</dd>
                        </div>
                        <div className="flex justify-between gap-6">
                          <dt className="text-subtle">Services</dt>
                          <dd className="text-right text-ink">{project.services.map((s) => serviceLabels[s]).join(', ')}</dd>
                        </div>
                        <div className="flex justify-between gap-6">
                          <dt className="text-subtle">{project.year ? 'Year' : 'Status'}</dt>
                          <dd className="text-right text-ink">{project.year ?? (project.url ? 'Live' : 'Marketing engagement')}</dd>
                        </div>
                      </dl>
                    </m.div>
                  </AnimatePresence>
                </article>

                <AnimatePresence mode="wait" initial={false}>
                  <m.p
                    key={project.slug}
                    className="mt-6 line-clamp-4 text-[15px] leading-relaxed text-muted"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    {project.summary}
                  </m.p>
                </AnimatePresence>

                <div className="mt-4 flex flex-wrap gap-x-5">
                  <Link href={`/work/${project.slug}`} className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-medium text-ink underline-offset-4 hover:underline">
                    View case study <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                  {project.url && (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] text-muted underline-offset-4 hover:text-ink hover:underline"
                    >
                      Visit site <ArrowUpRight aria-hidden="true" className="size-4" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line pt-5">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label="Previous project"
                      className="grid size-12 place-items-center rounded-full border border-ink/15 bg-white text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
                    >
                      <ArrowLeft aria-hidden="true" className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label="Next project"
                      className="grid size-12 place-items-center rounded-full border border-ink/15 bg-white text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
                    >
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                  <p className="text-[14px] tabular-nums">
                    <span className="text-ink">{pad(index + 1)}</span>
                    <span className="text-subtle"> / {pad(count)}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Mobile & tablet: snap carousel ---------- */}
      <div className="pt-24 sm:pt-32 lg:hidden">
        <div className="container-site">
          <Heading />
        </div>
        <ul aria-label="Featured projects" data-reveal style={{ '--reveal-delay': '160ms' } as CSSProperties} className="no-scrollbar mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:scroll-px-8 sm:px-8">
          {items.map(({ project: p, media }) => (
            <li key={p.slug} className="w-[86%] shrink-0 snap-start sm:w-[62%]">
              <Link href={`/work/${p.slug}`} className="group block">
                <Laptop>
                  <ProjectScreen project={p} media={media} sizes="(min-width:640px) 62vw, 86vw" />
                </Laptop>
                <p className="label mt-6">{p.industry}</p>
                <h3 className="mt-1 text-xl font-medium tracking-tight text-ink">{p.name}</h3>
                <p className="mt-1 text-[14px] text-muted">{p.services.map((s) => serviceLabels[s]).join(' · ')}</p>
              </Link>
            </li>
          ))}
          <li aria-hidden="true" className="w-px shrink-0" />
        </ul>
      </div>

      <div className="container-site flex pb-24 pt-12 sm:pb-32 lg:justify-center lg:pt-4">
        <RollButton href="/work" label={`View all ${total} projects`} variant="dark" />
      </div>
    </section>
  );
}
