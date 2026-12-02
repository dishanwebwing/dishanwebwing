'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { RibbonItem } from '@/lib/ribbon-engine';

export type RibbonCard = RibbonItem & { poster: string | null };

const BOTTOM_LEFT = 'Hotels, resorts, travel, real estate and industry: websites built to be found and chosen.';

/** Reduced motion or no WebGL: the final 3×2 grid, still. */
function PosterGrid({ items }: { items: RibbonCard[] }) {
  return (
    <div className="vante">
      <div className="container-site pb-24 pt-10 sm:pb-32">
        <h2 aria-label="Built to perform" className="font-display text-[clamp(40px,6.7vw,130px)] font-normal leading-none tracking-[-0.055em]">
          BUILT TO PERFORM
        </h2>
        <p className="mt-4 text-[12.5px] uppercase tracking-[.03em]">Websites, search and ads for brands ready to grow.</p>
        <ul className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {items.slice(0, 6).map((it) => (
            <li key={it.slug}>
              <Link href={`/work/${it.slug}`} className="group block">
                <div className="relative aspect-[2.1/1.32] overflow-hidden rounded-[4px] bg-[#131315]">
                  {it.poster ? (
                    <Image src={it.poster} alt={`${it.title} website`} fill sizes="(min-width:768px) 30vw, 46vw" className="object-cover object-top" />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center font-display text-4xl tracking-[-0.04em] text-[#f4f1ea]">
                      {it.initials}
                    </span>
                  )}
                </div>
                <span className="mt-2 inline-block rounded-full bg-[#f4f1ea] px-[11px] py-[6px] text-[11.5px] font-semibold tracking-[.04em] text-[#0a0a0b]">
                  {it.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-wrap items-end justify-between gap-6 text-[12.5px]">
          <p className="max-w-[21em]">{BOTTOM_LEFT}</p>
          <Link href="/work" className="font-mono text-[11.5px] tracking-[.06em] text-[#f4f1ea] underline-offset-4 hover:underline">
            VIEW ALL WORK
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Work section: the "Video Ribbon". The markup and copy render immediately; three.js and the
 * videos load only when the section approaches the viewport, and the render loop pauses off screen.
 */
export default function WorkRibbon({ items }: { items: RibbonCard[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<'ribbon' | 'static'>(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'static' : 'ribbon',
  );
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const l1 = useRef<HTMLDivElement>(null);
  const l2 = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLAnchorElement>(null);
  const cross = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const rule = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mode !== 'ribbon' || !track.current) return;
    let disposed = false;
    let api: { dispose: () => void } | null = null;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        import('@/lib/ribbon-engine')
          .then(({ createRibbon }) => {
            if (disposed) return;
            const els = {
              track: track.current!,
              stage: stage.current!,
              canvas: canvas.current!,
              l1: l1.current!,
              l2: l2.current!,
              cap: cap.current!,
              hint: hint.current!,
              cross: cross.current!,
              glow: glow.current!,
              rule: rule.current!,
              name: name.current!,
            };
            api = createRibbon(els, items, { onOpen: (slug) => router.push(`/work/${slug}`) });
            if (!api) setMode('static');
          })
          .catch(() => setMode('static'));
      },
      { rootMargin: '150% 0px' },
    );
    io.observe(track.current);
    return () => {
      disposed = true;
      io.disconnect();
      api?.dispose();
    };
  }, [mode, items, router]);

  if (mode === 'static') return <PosterGrid items={items} />;

  return (
    <div className="vante">
      <div ref={track} className="vr-track">
        <div ref={stage} className="vr-stage">
          <h2 aria-label="Built to perform">
            {/* p = 0 pose, so nothing jumps before the engine takes over */}
            <div ref={l1} className="hl vr-l1" aria-hidden="true" style={{ transform: 'translate3d(-50vw,34vh,0)' }}>
              <span>BUILT TO</span>
            </div>
            <div ref={l2} className="hl vr-l2" aria-hidden="true" style={{ transform: 'translate3d(50vw,34vh,0)' }}>
              <span>PERFORM</span>
            </div>
          </h2>
          <div ref={cap} className="vr-cap" style={{ transform: 'translate(-50%,calc(-50% + 34vh))' }}>
            Websites, search and ads for brands ready to grow.
          </div>
          <div ref={glow} className="vr-glow" />
          <div ref={cross} className="vr-cross">
            <i>+</i>
          </div>
          <div ref={rule} className="vr-rule" />
          <canvas ref={canvas} className="vr-gl" aria-hidden="true" />
          <a ref={hint} href="#contact" className="vr-hint">
            START A PROJECT &nbsp;→
          </a>
          <div className="bot">
            <p>{BOTTOM_LEFT}</p>
            <div className="mid">
              WEBSITES<s>/</s>SEO·AEO·GEO<s>/</s>ADS<s>/</s>SOCIAL
            </div>
            <Link href="/work" className="r">
              VIEW ALL WORK
            </Link>
          </div>
          <div ref={name} className="vr-name" />
        </div>
      </div>
    </div>
  );
}
