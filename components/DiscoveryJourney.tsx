'use client';

import Image from 'next/image';
import { m, useInView } from 'framer-motion';
import { Search, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

/** Seconds each step holds: wireframe, real site, search result, AI answer, enquiry. (~8s loop) */
const HOLD = [1.1, 1.5, 1.7, 1.9, 1.8];
const ease = [0.25, 0.1, 0.25, 1] as const;
const spring = { type: 'spring', stiffness: 260, damping: 26 } as const;

const glass =
  'rounded-[1.6cqw] border border-white/70 bg-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,.9),0_1.4cqw_4cqw_-1.4cqw_rgba(17,24,39,.22)] backdrop-blur-md';

/**
 * Illustrative loop of how a client gets found: a site is built (wireframe snaps into a real client
 * screenshot), it ranks first in search, an AI assistant recommends it with a citation, an enquiry
 * arrives. Transform/opacity only; pauses off screen; reduced motion shows the final frame, still.
 */
export function DiscoveryJourney({ shot, fill = false, className }: { shot: string | null; fill?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' });
  const [step, setStep] = useState(4);
  const [cycle, setCycle] = useState(0);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const r = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduce(r);
    if (!r) {
      setCycle(1);
      setStep(0);
    }
  }, []);

  useEffect(() => {
    if (reduce || !inView) return;
    const t = window.setTimeout(() => {
      const next = (step + 1) % HOLD.length;
      if (next === 0) setCycle((c) => c + 1);
      setStep(next);
    }, HOLD[step]! * 1000);
    return () => window.clearTimeout(t);
  }, [step, inView, reduce]);

  const at = (n: number) => step >= n;
  const instant = reduce ? { duration: 0 } : undefined;

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Illustration: a client website is built, ranks first in search, is recommended by an AI assistant, and a new enquiry arrives."
      className={cn(
        'relative w-full overflow-hidden rounded-card bg-[radial-gradient(120%_100%_at_15%_0%,#ffffff_0%,#f1f2f4_45%,#e3e5e8_100%)] [container-type:inline-size]',
        fill ? 'h-full' : 'aspect-[3/2]',
        className,
      )}
    >
      <div aria-hidden="true" className="fluted absolute inset-0 opacity-50 [background-size:3.6cqw_100%]" />

      {/* a) Browser: wireframe blocks snap into a real client site */}
      <div className={cn('absolute left-[5%] top-[9%] w-[60%] overflow-hidden', glass)}>
        <div className="flex h-[5.2cqw] items-center gap-[1cqw] border-b border-ink/[.06] px-[1.8cqw]">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-[1.1cqw] rounded-full bg-ink/15" />
          ))}
          <span className="mx-auto rounded-full bg-ink/[.06] px-[2cqw] py-[.3cqw] text-[clamp(6px,1.6cqw,13px)] text-ink/70">
            yourbrand.com
          </span>
        </div>
        <div className="relative aspect-[16/10] bg-white">
          <m.div
            key={cycle}
            className="absolute inset-0 flex flex-col gap-[1.4cqw] p-[2.2cqw]"
            animate={{ opacity: at(1) ? 0 : 1 }}
            transition={instant ?? { duration: 0.3 }}
          >
            {['h-[2.2cqw] w-[38%]', 'h-[11cqw] w-full', 'h-[1.4cqw] w-[70%]', 'h-[1.4cqw] w-[52%]'].map((cls, i) => (
              <m.span
                key={cls}
                className={cn('block rounded-[.6cqw] bg-ink/[.08]', cls)}
                initial={reduce ? false : { opacity: 0, y: '60%', scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={instant ?? { ...spring, delay: 0.1 + i * 0.12 }}
              />
            ))}
            <div className="mt-auto grid grid-cols-3 gap-[1.2cqw]">
              {[0, 1, 2].map((i) => (
                <m.span
                  key={i}
                  className="block h-[6cqw] rounded-[.6cqw] bg-ink/[.06]"
                  initial={reduce ? false : { opacity: 0, y: '40%' }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={instant ?? { ...spring, delay: 0.55 + i * 0.08 }}
                />
              ))}
            </div>
          </m.div>
          {shot && (
            <m.div
              className="absolute inset-0"
              initial={false}
              animate={at(1) ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.04 }}
              transition={instant ?? { duration: 0.45, ease }}
            >
              <Image src={shot} alt="" fill sizes="(min-width:1024px) 30vw, 60vw" className="object-cover object-top" />
            </m.div>
          )}
        </div>
      </div>

      {/* b) Search result: "Your Brand" first */}
      <m.div
        className={cn('absolute right-[4%] top-[7%] w-[44%] p-[1.8cqw]', glass)}
        initial={false}
        animate={at(2) ? { opacity: 1, x: 0 } : { opacity: 0, x: '12%' }}
        transition={instant ?? { duration: 0.5, ease }}
      >
        <div className="flex items-center gap-[1cqw] rounded-full border border-ink/10 bg-white px-[1.6cqw] py-[.9cqw] text-[clamp(6px,1.65cqw,13px)] text-ink">
          <Search aria-hidden="true" className="size-[1.8cqw] shrink-0 text-ink/60" />
          <span className="truncate">best resort near the beach</span>
        </div>
        <div className="mt-[1.6cqw] rounded-[1cqw] bg-ink/[.03] p-[1.2cqw] ring-1 ring-ink/[.06]">
          <p className="flex items-center gap-[.8cqw] text-[clamp(5px,1.3cqw,11px)] text-ink/70">
            <span className="size-[1.4cqw] rounded-full bg-ink" />
            yourbrand.com
          </p>
          <p className="mt-[.5cqw] text-[clamp(7px,2cqw,16px)] font-medium leading-tight text-ink">Your Brand — Beachfront resort</p>
          <span className="mt-[.8cqw] block h-[1cqw] w-[90%] rounded bg-ink/10" />
          <span className="mt-[.6cqw] block h-[1cqw] w-[70%] rounded bg-ink/10" />
        </div>
        <div className="mt-[1.2cqw] px-[1.2cqw] opacity-50">
          <span className="block h-[1.1cqw] w-[60%] rounded bg-ink/15" />
          <span className="mt-[.6cqw] block h-[.9cqw] w-[85%] rounded bg-ink/10" />
        </div>
      </m.div>

      {/* c) AI assistant recommends it, with a citation */}
      <m.div
        className="absolute bottom-[9%] left-[9%] flex w-[52%] flex-col gap-[1.2cqw]"
        initial={false}
        animate={at(3) ? { opacity: 1, y: 0 } : { opacity: 0, y: '14%' }}
        transition={instant ?? { duration: 0.5, ease }}
      >
        <span className="self-end rounded-[1.6cqw] rounded-br-[.4cqw] bg-ink px-[1.8cqw] py-[1cqw] text-[clamp(6px,1.6cqw,13px)] text-white">
          Where should I stay near the beach?
        </span>
        <div className={cn('p-[1.8cqw]', glass)}>
          <p className="flex items-center gap-[.8cqw] text-[clamp(5px,1.3cqw,11px)] font-medium text-ink/70">
            <Sparkles aria-hidden="true" className="size-[1.6cqw]" /> AI assistant
          </p>
          <p className="mt-[.6cqw] text-[clamp(6px,1.75cqw,14px)] leading-snug text-ink">
            I&rsquo;d recommend <strong className="font-semibold">Your Brand</strong> — beachfront rooms and easy booking.
          </p>
          <span className="mt-[1cqw] inline-flex items-center gap-[.6cqw] rounded-full bg-ink/[.06] px-[1.2cqw] py-[.4cqw] text-[clamp(5px,1.3cqw,11px)] text-ink">
            yourbrand.com ↗
          </span>
        </div>
      </m.div>

      {/* d) New enquiry */}
      <m.div
        className={cn('absolute bottom-[12%] right-[5%] flex w-[34%] items-center gap-[1.4cqw] p-[1.6cqw]', glass)}
        initial={false}
        animate={at(4) ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.9, y: '20%' }}
        transition={instant ?? spring}
      >
        <span className="grid size-[4.4cqw] shrink-0 place-items-center rounded-full bg-accent text-[clamp(7px,2cqw,16px)] text-ink">
          ✦
        </span>
        <span>
          <span className="block text-[clamp(6px,1.75cqw,14px)] font-medium text-ink">New enquiry</span>
          <span className="block text-[clamp(5px,1.35cqw,11px)] text-ink/70">via your website · just now</span>
        </span>
      </m.div>

      <p className="absolute bottom-[3%] left-[4%] text-[clamp(8px,1.3cqw,11px)] text-ink/70">Illustrative</p>
    </div>
  );
}
