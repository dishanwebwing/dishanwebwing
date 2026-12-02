'use client';

import Image from 'next/image';
import { AnimatePresence, m, useInView } from 'framer-motion';
import { Search, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

const STEP_MS = 2500;
const ease = [0.25, 0.1, 0.25, 1] as const;
/** a) the site · b) found in search · c) recommended by AI · d) an enquiry arrives */
const STEPS = 4;

const card = 'rounded-2xl bg-white shadow-[0_1px_2px_rgba(17,24,39,.06),0_18px_40px_-22px_rgba(17,24,39,.35)] ring-1 ring-black/[.04]';
const swap = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.45, ease },
};

/**
 * Illustrative loop of how a client gets found, one step at a time on a 32px padding grid:
 * the client's site, a search result, an AI answer, then a new-enquiry toast.
 * Pauses off screen; reduced motion shows one still frame (site + search result).
 */
export function DiscoveryJourney({ shot, className }: { shot: string | null; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' });
  const [step, setStep] = useState(0);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const r = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduce(r);
    if (r) setStep(1);
  }, []);
  useEffect(() => {
    if (reduce || !inView) return;
    const t = window.setTimeout(() => setStep((s) => (s + 1) % STEPS), STEP_MS);
    return () => window.clearTimeout(t);
  }, [step, inView, reduce]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Illustration: a client website, found first in search, recommended by an AI assistant, and a new enquiry arrives."
      className={cn('relative overflow-hidden rounded-card bg-[#F3F4F6] p-8', className)}
    >
      <div className="relative h-full w-full [container-type:size]">
        {/* a) the client's site — steps back while the other cards are shown */}
        <div className="absolute inset-0 grid place-items-center">
          <m.div
            initial={false}
            animate={step === 0 ? { opacity: 1, scale: 1 } : { opacity: 0.35, scale: 0.96 }}
            transition={reduce ? { duration: 0 } : { duration: 0.5, ease }}
            className={cn('w-[min(88cqw,calc((100cqh_-_30px)_*_1.6))] overflow-hidden', card)}
          >
            <div className="flex h-[30px] items-center gap-1.5 border-b border-black/[.06] px-3">
              <span className="size-2 rounded-full bg-black/15" />
              <span className="size-2 rounded-full bg-black/15" />
              <span className="size-2 rounded-full bg-black/15" />
              <span className="mx-auto rounded-full bg-black/[.05] px-3 py-0.5 text-[12px] leading-4 text-[#6B7280]">yourbrand.com</span>
            </div>
            <div className="relative aspect-[16/10] bg-white">
              {shot && <Image src={shot} alt="" fill sizes="(min-width:1024px) 42vw, 90vw" className="object-cover object-top" />}
            </div>
          </m.div>
        </div>

        {/* b) and c): one centred card at a time */}
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <AnimatePresence mode="wait" initial={false}>
            {step === 1 && (
              <m.div key="search" {...(reduce ? { initial: false } : swap)} className={cn('w-[min(92cqw,400px)] p-4', card)}>
                <div className="flex items-center gap-2 rounded-full border border-black/10 px-4 py-2 text-[14px] text-[#111827]">
                  <Search aria-hidden="true" className="size-4 shrink-0 text-[#6B7280]" />
                  <span className="truncate">best resort near the beach</span>
                </div>
                <div className="mt-3 rounded-xl bg-[#F9FAFB] px-3 py-2.5">
                  <p className="text-[14px] text-[#6B7280]">yourbrand.com</p>
                  <p className="text-[15px] font-medium leading-snug text-[#111827]">Your Brand — Beachfront resort</p>
                  <p className="mt-0.5 truncate text-[14px] text-[#6B7280]">Beachfront rooms, easy booking, open all year.</p>
                </div>
                <div aria-hidden="true" className="mt-3 space-y-1.5 px-3">
                  <span className="block h-2 w-1/2 rounded-full bg-black/[.07]" />
                  <span className="block h-2 w-4/5 rounded-full bg-black/[.05]" />
                </div>
              </m.div>
            )}
            {step === 2 && (
              <m.div key="ai" {...swap} className={cn('w-[min(92cqw,400px)] p-4', card)}>
                <p className="flex items-center gap-1.5 text-[14px] text-[#6B7280]">
                  <Sparkles aria-hidden="true" className="size-4" /> AI assistant
                </p>
                <p className="mt-2 text-[15px] leading-snug text-[#111827]">
                  I&rsquo;d recommend <strong className="font-semibold">Your Brand</strong> — beachfront rooms and easy booking.
                </p>
                <span className="mt-3 inline-flex items-center rounded-full bg-black/[.05] px-3 py-1 text-[14px] text-[#111827]">
                  yourbrand.com ↗
                </span>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        {/* d) a small toast, bottom right inside the padding */}
        <AnimatePresence initial={false}>
          {step === 3 && (
            <m.div
              key="toast"
              // enters from above so it never crosses the 32px padding line at the bottom
              {...swap}
              initial={{ opacity: 0, y: -10 }}
              exit={{ opacity: 0, y: -6 }}
              className={cn('absolute bottom-0 right-0 flex items-center gap-3 py-2.5 pl-2.5 pr-4', card)}
            >
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-[14px] text-ink">
                ✦
              </span>
              <span>
                <span className="block text-[14px] font-medium leading-tight text-[#111827]">New enquiry</span>
                <span className="block text-[14px] leading-tight text-[#6B7280]">via your website · just now</span>
              </span>
            </m.div>
          )}
        </AnimatePresence>
      </div>
      <p className="absolute bottom-2.5 left-8 text-[12px] text-[#6B7280]">Illustrative</p>
    </div>
  );
}
