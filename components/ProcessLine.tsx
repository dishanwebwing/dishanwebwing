'use client';

import { useEffect, useRef, useState } from 'react';
import { processSteps } from '@/data/services';
import { cn } from '@/lib/cn';

/**
 * Four steps on a line that draws as you scroll (horizontal on desktop, vertical on mobile).
 * GSAP ScrollTrigger scrubs the line; dots light up as the line reaches them.
 */
export function ProcessLine() {
  const rootRef = useRef<HTMLOListElement>(null);
  const hLine = useRef<HTMLSpanElement>(null);
  const vLine = useRef<HTMLSpanElement>(null);
  const [reached, setReached] = useState<number>(processSteps.length);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled || !rootRef.current) return;
      gsap.registerPlugin(ScrollTrigger);
      setReached(0);
      const n = processSteps.length;
      const st = ScrollTrigger.create({
        trigger: rootRef.current,
        start: 'top 75%',
        end: 'bottom 55%',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (hLine.current) hLine.current.style.transform = `scaleX(${p})`;
          if (vLine.current) vLine.current.style.transform = `scaleY(${p})`;
          // Dot i sits at i/(n-1) along the line on desktop and at the top of each row on mobile.
          setReached(Math.min(n, Math.floor(p * (n - 1) + 1.0001)));
        },
      });
      const p = st.progress;
      if (hLine.current) hLine.current.style.transform = `scaleX(${p})`;
      if (vLine.current) vLine.current.style.transform = `scaleY(${p})`;
      cleanup = () => st.kill();
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <ol ref={rootRef} className="relative mt-14 grid gap-10 pl-10 sm:mt-20 lg:grid-cols-4 lg:gap-8 lg:pl-0 lg:pt-12">
      {/* Track + drawn line */}
      <span aria-hidden="true" className="absolute bottom-2 left-[7px] top-2 w-px bg-line lg:hidden" />
      <span
        ref={vLine}
        aria-hidden="true"
        className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-ink lg:hidden"
        style={{ transform: 'scaleY(1)' }}
      />
      <span aria-hidden="true" className="absolute left-0 right-[calc(25%-16px)] top-[7px] hidden h-px bg-line lg:block" />
      <span
        ref={hLine}
        aria-hidden="true"
        className="absolute left-0 right-[calc(25%-16px)] top-[7px] hidden h-px origin-left bg-ink lg:block"
        style={{ transform: 'scaleX(1)' }}
      />
      {processSteps.map((step, i) => {
        const on = i < reached;
        return (
          <li
            key={step.title}
            data-reveal
            style={{ '--reveal-delay': `${i * 90}ms` } as React.CSSProperties}
            className="relative"
          >
            <span
              aria-hidden="true"
              className={cn(
                'absolute -left-10 top-1 grid size-[15px] place-items-center rounded-full border bg-white transition-colors duration-500 ease-brand lg:-top-12 lg:left-0',
                on ? 'border-ink' : 'border-line',
              )}
            >
              <span className={cn('size-[7px] rounded-full transition-colors duration-500', on ? 'bg-ink' : 'bg-line')} />
            </span>
            <p className="text-[13px] tabular-nums text-subtle">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="h3 mt-2 text-ink">{step.title}</h3>
            <p className="mt-3 max-w-[30ch] text-[15px] leading-relaxed text-muted">{step.body}</p>
          </li>
        );
      })}
    </ol>
  );
}
