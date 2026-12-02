'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { domainOf, initialsOf, serviceLabels, type Project } from '@/data/projects';
import { home } from '@/data/site';
import type { ProjectMedia } from '@/lib/assets';
import { ExpandingChip } from './ExpandingChip';
import { RollButton } from './RollButton';
import { SectionBadge } from './SectionBadge';

type Item = { project: Project; media: ProjectMedia };
type Layout = { mobile: boolean; step: number; w: number; radius: number; half: number; perCard: number };

const pad = (n: number) => String(n).padStart(2, '0');
const wrap = (d: number, n: number) => ((((d + n / 2) % n) + n) % n) - n / 2;

function measure(): Layout {
  const vw = window.innerWidth;
  const mobile = vw < 768;
  // Flatter arc and three visible cards on phones; 7–9 visible cards on a 15° step on larger screens.
  const step = mobile ? 9 : 15;
  const w = mobile ? Math.min(vw * 0.64, 320) : Math.min(340, Math.max(220, vw * 0.2));
  const gap = mobile ? 14 : 22;
  const radius = (w + gap) / ((step * Math.PI) / 180);
  return { mobile, step, w, radius, half: mobile ? 1.7 : 4.7, perCard: w + gap };
}

/** Card face: recording, screenshot crop, property photo, or a branded placeholder. */
function CardMedia({ item, eager }: { item: Item; eager: boolean }) {
  const { project, media } = item;
  if (media.video) {
    return (
      <video
        src={media.video}
        poster={media.card ?? undefined}
        muted
        loop
        playsInline
        preload="none"
        className="h-full w-full object-cover object-top"
      />
    );
  }
  const still = media.card ?? media.photo;
  if (still) {
    return (
      <Image
        src={still}
        alt={`${project.name} website`}
        fill
        sizes="(max-width: 767px) 64vw, 340px"
        loading={eager ? 'eager' : 'lazy'}
        draggable={false}
        className="object-cover object-top"
      />
    );
  }
  // No desktop screenshot: brand gradient, initials, domain in a mini browser bar (+ the phone shot if we have one).
  return (
    <div className="absolute inset-0 flex flex-col bg-[radial-gradient(120%_90%_at_80%_0%,#2b3444_0%,#111827_55%,#0b0f17_100%)] [container-type:inline-size]">
      <div className="flex h-[9cqw] shrink-0 items-center gap-[1.6cqw] border-b border-white/10 bg-white/[.06] px-[3cqw]">
        <span aria-hidden="true" className="flex gap-[1cqw]">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-[1.8cqw] rounded-full bg-white/30" />
          ))}
        </span>
        <span className="mx-auto truncate rounded-full bg-white/10 px-[2.4cqw] py-[.4cqw] text-[3cqw] text-white/75">
          {domainOf(project.url) ?? 'Marketing engagement'}
        </span>
      </div>
      <div className="relative flex flex-1 items-center gap-[5cqw] px-[7cqw]">
        <div className="absolute -bottom-1/3 -left-1/4 aspect-square w-3/4 rounded-full bg-[radial-gradient(closest-side,rgba(242,101,34,.35),rgba(242,101,34,0))]" />
        <span className="relative font-display text-[15cqw] font-medium leading-none tracking-[-0.04em] text-white">
          {initialsOf(project.name)}
        </span>
        {media.mobile && (
          <div className="relative ml-auto aspect-[390/844] h-[80%] overflow-hidden rounded-[2.4cqw] ring-[.6cqw] ring-white/15">
            <Image src={media.mobile} alt="" fill sizes="80px" loading="lazy" draggable={false} className="object-cover object-top" />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * "Video ribbon": a curved CSS-3D carousel. One rAF loop eases a rotation value and writes transforms
 * straight to the cards (no React render per frame). Auto-advances every 4s (paused on hover), drag/swipe
 * with inertia, horizontal wheel, ←/→ keys, click to centre / open, and a light scroll scrub on larger screens.
 */
export function WorkRibbon({ items, total }: { items: Item[]; total: number }) {
  const n = items.length;
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [layout, setLayout] = useState<Layout | null>(null);
  const s = useRef({
    rot: 0,
    target: 0,
    scrub: 0,
    hover: false,
    dragging: false,
    moved: false,
    inView: false,
    reduce: false,
    lastAuto: 0,
    active: 0,
    layout: null as Layout | null,
    wake: () => {},
  });

  /** Rotate so the visible position (rotation + scroll scrub) lands exactly `by` cards from the nearest one. */
  const go = useCallback((by: number) => {
    const st = s.current;
    st.target = Math.round(st.target + st.scrub) + by - st.scrub;
    st.lastAuto = performance.now();
    st.wake();
  }, []);

  // Layout, render loop, visibility.
  useEffect(() => {
    const st = s.current;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    st.reduce = mq.matches;
    const onMq = () => (st.reduce = mq.matches);
    mq.addEventListener('change', onMq);

    const relayout = () => {
      st.layout = measure();
      setLayout(st.layout);
      paint();
      requestAnimationFrame(paint);
    };

    const paint = () => {
      const L = st.layout;
      if (!L) return;
      const pos = st.rot + st.scrub;
      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const d = wrap(i - pos, n);
        const ad = Math.abs(d);
        if (ad > L.half + 0.5) {
          el.style.visibility = 'hidden';
          continue;
        }
        el.style.visibility = 'visible';
        const centre = Math.max(0, 1 - ad);
        el.style.transform = `rotateY(${d * L.step}deg) translateZ(${L.radius}px) scale(${1 + 0.06 * centre})`;
        el.style.opacity = String(Math.max(0, Math.min(1, 1 - Math.max(0, ad - 0.6) * 0.13, (L.half + 0.5 - ad) * 2)));
        el.style.setProperty('--shade', String(Math.min(0.62, ad * 0.15)));
        el.style.setProperty('--glow', String(centre));
      }
      const idx = (((Math.round(pos) % n) + n) % n) as number;
      if (idx !== st.active) {
        st.active = idx;
        setActive(idx);
        // Recordings play only near the centre.
        cardRefs.current.forEach((el, i) => {
          const v = el?.querySelector('video');
          if (!v) return;
          if (Math.abs(wrap(i - idx, n)) <= 2 && !st.reduce) void v.play().catch(() => {});
          else v.pause();
        });
      }
    };

    let raf = 0;
    const frame = (t: number) => {
      raf = 0;
      if (!st.reduce && st.inView && !st.hover && !st.dragging && t - st.lastAuto > 4000) {
        st.target = Math.round(st.target + st.scrub) + 1 - st.scrub;
        st.lastAuto = t;
      }
      const k = st.reduce || st.dragging ? 1 : 0.085;
      st.rot += (st.target - st.rot) * k;
      if (Math.abs(st.target - st.rot) < 0.0004) st.rot = st.target;
      paint();
      if (st.inView) raf = requestAnimationFrame(frame);
    };
    st.wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    relayout();
    st.lastAuto = performance.now();
    const io = new IntersectionObserver(([e]) => {
      st.inView = Boolean(e?.isIntersecting);
      if (st.inView) {
        st.lastAuto = performance.now();
        st.wake();
      }
    });
    if (sectionRef.current) io.observe(sectionRef.current);
    window.addEventListener('resize', relayout);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', relayout);
      mq.removeEventListener('change', onMq);
    };
  }, [n]);

  // Drag / swipe with inertia, horizontal wheel.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const st = s.current;
    let startX = 0;
    let startTarget = 0;
    let lastX = 0;
    let lastT = 0;
    let vel = 0;
    let snapTimer: number | undefined;

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      st.dragging = true;
      st.moved = false;
      startX = lastX = e.clientX;
      lastT = performance.now();
      startTarget = st.rot;
      vel = 0;
    };
    const move = (e: PointerEvent) => {
      if (!st.dragging || !st.layout) return;
      const dx = e.clientX - startX;
      if (!st.moved && Math.abs(dx) > 6) {
        st.moved = true;
        stage.setPointerCapture(e.pointerId);
      }
      if (!st.moved) return;
      const now = performance.now();
      vel = 0.8 * vel + 0.2 * ((e.clientX - lastX) / Math.max(1, now - lastT));
      lastX = e.clientX;
      lastT = now;
      st.target = startTarget - dx / st.layout.perCard;
      st.wake();
    };
    const up = () => {
      if (!st.dragging) return;
      st.dragging = false;
      if (st.moved && st.layout) {
        // Inertia: carry the release velocity a few cards, then settle on the nearest one.
        const fling = Math.max(-4, Math.min(4, (-vel * 260) / st.layout.perCard));
        st.target = Math.round(st.target + fling + st.scrub) - st.scrub;
      }
      st.lastAuto = performance.now();
      st.wake();
    };
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !st.layout) return;
      e.preventDefault();
      st.target += e.deltaX / st.layout.perCard;
      st.lastAuto = performance.now();
      st.wake();
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => {
        st.target = Math.round(st.target + st.scrub) - st.scrub;
        st.wake();
      }, 140);
    };
    stage.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', wheel, { passive: false });
    return () => {
      stage.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      stage.removeEventListener('wheel', wheel);
      window.clearTimeout(snapTimer);
    };
  }, []);

  // ←/→ while the ribbon is on screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const t = e.target;
      if (t instanceof Element && t.closest('input, textarea, select, [contenteditable="true"]')) return;
      const r = stageRef.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
      e.preventDefault();
      go(e.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  // Scroll scrub (~1.5 cards across the section), larger screens with motion allowed only.
  useEffect(() => {
    let cancelled = false;
    let revert: (() => void) | undefined;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled || !sectionRef.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        let settle: number | undefined;
        const st = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => {
            s.current.scrub = self.progress * 1.5;
            s.current.wake();
            // Once scrolling pauses, settle on the nearest card so one is always centred.
            window.clearTimeout(settle);
            settle = window.setTimeout(() => {
              const c = s.current;
              if (!c.dragging) {
                c.target = Math.round(c.target + c.scrub) - c.scrub;
                c.wake();
              }
            }, 180);
          },
        });
        return () => {
          window.clearTimeout(settle);
          st.kill();
          s.current.scrub = 0;
        };
      });
      revert = () => mm.revert();
    });
    return () => {
      cancelled = true;
      revert?.();
    };
  }, []);

  const onCardClick = (i: number) => {
    const st = s.current;
    if (st.moved) return;
    const d = Math.round(wrap(i - (st.rot + st.scrub), n));
    if (d === 0) router.push(`/work/${items[i]!.project.slug}`);
    else go(d);
  };

  const current = items[active]!.project;
  const cardH = layout ? (layout.w * 10) / 16 : 200;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="work-heading"
      data-nav-tone="dark"
      className="on-dark relative overflow-hidden bg-[linear-gradient(180deg,#0B0B0F_0%,#111827_100%)] py-24 text-white sm:py-32"
    >
      <div className="container-site flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionBadge n={3} label={home.work.badge} tone="dark" />
          <h2 id="work-heading" data-reveal style={{ '--reveal-delay': '80ms' } as React.CSSProperties} className="h2 mt-6">
            {home.work.heading}
          </h2>
        </div>
        <RollButton href="/work" label={`View all ${total} projects`} variant="light" className="self-start sm:self-auto" />
      </div>

      {/* Ribbon */}
      <div
        ref={stageRef}
        aria-hidden="true"
        onPointerEnter={(e) => e.pointerType === 'mouse' && (s.current.hover = true)}
        onPointerLeave={() => (s.current.hover = false)}
        className="relative mt-14 cursor-grab touch-pan-y select-none active:cursor-grabbing sm:mt-20"
        style={{ height: cardH * 1.62 + 24, perspective: layout?.mobile ? '1200px' : '1800px' }}
      >
        <div
          ref={ringRef}
          className="absolute inset-x-0 top-6 h-full will-change-transform [transform-style:preserve-3d]"
          // Hidden until measured; after that each card's visibility is set by the render loop.
          style={{ transform: `translateZ(${-(layout?.radius ?? 0)}px)`, visibility: layout ? 'visible' : 'hidden' }}
        >
          {items.map((item, i) => (
            <div
              key={item.project.slug}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              onClick={() => onCardClick(i)}
              className="ribbon-card absolute left-1/2 top-0 cursor-pointer will-change-transform"
              style={{ width: layout?.w ?? 0, marginLeft: -(layout?.w ?? 0) / 2 }}
            >
              <div className="pointer-events-none absolute -inset-[14%] rounded-[48px] bg-[radial-gradient(closest-side,rgba(255,255,255,.16),rgba(255,255,255,0))] opacity-[var(--glow,0)]" />
              <div className="ribbon-face relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#1a1f2b] ring-1 ring-white/10">
                <CardMedia item={item} eager={i < 3 || i > n - 3} />
                <div className="pointer-events-none absolute inset-0 bg-black opacity-[var(--shade,0)]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active project */}
      <div className="container-site mt-2 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <p className="sr-only" aria-live="polite">{`Project ${active + 1} of ${n}: ${current.name}`}</p>
        <div className="min-h-[164px]">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={current.slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28 }}
            >
              <p className="text-[13px] text-white/70">{current.industry}</p>
              <h3 className="mt-1 font-display text-[clamp(1.6rem,3vw,2.4rem)] font-medium tracking-[-0.03em]">
                {current.name}
              </h3>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Services">
                {current.services.map((sv) => (
                  <li key={sv} className="rounded-full border border-white/20 px-2.5 py-1 text-[12px] text-white/80">
                    {serviceLabels[sv]}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                {/* Shown expanded here (inline, a collapsed chip would leave a gap); the arrow still turns on hover. */}
                <span className="group relative inline-flex">
                  <ExpandingChip
                    href={`/work/${current.slug}`}
                    label="View case study"
                    className="static h-11 md:h-11 md:[clip-path:none] md:group-hover:[clip-path:none]"
                  />
                </span>
                {current.url && (
                  <a
                    href={current.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] text-white/80 underline-offset-4 hover:text-white hover:underline"
                  >
                    Visit site <ArrowUpRight aria-hidden="true" className="size-4" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            </m.div>
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-5">
          <p className="text-[14px] tabular-nums">
            <span>{pad(active + 1)}</span>
            <span className="text-white/60"> / {pad(n)}</span>
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous project"
              className="grid size-12 place-items-center rounded-full border border-white/20 text-white transition-colors duration-300 hover:bg-white hover:text-ink"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next project"
              className="grid size-12 place-items-center rounded-full border border-white/20 text-white transition-colors duration-300 hover:bg-white hover:text-ink"
            >
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
