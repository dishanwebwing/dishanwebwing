'use client';

import { useEffect, useRef, useState } from 'react';
import { home } from '@/data/site';
import { cn } from '@/lib/cn';

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  // Server HTML carries the real number; the count-up only runs in the browser.
  const [n, setN] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // already on screen: leave as is
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const dur = 1400;
        const step = (t: number) => {
          const p = Math.min(1, (t - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          setN(Math.round(value * eased));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {n}
      {suffix}
    </span>
  );
}

export function ProofNumbers({ className }: { className?: string }) {
  return (
    <section aria-label="Studio in numbers" className={cn('pb-24 sm:pb-32', className)}>
      <div className="container-site">
        <dl className="grid grid-cols-2 border-y border-line lg:grid-cols-4">
          {home.proof.map((item, i) => (
            <div
              key={item.label}
              data-reveal
              style={{ '--reveal-delay': `${i * 90}ms` } as React.CSSProperties}
              className={cn(
                'flex flex-col-reverse gap-2 px-4 py-8 sm:px-8 sm:py-10',
                i % 2 === 1 && 'border-l border-line',
                i >= 2 && 'border-t border-line lg:border-t-0',
                i === 2 && 'lg:border-l',
              )}
            >
              <dt className="label">{item.label}</dt>
              <dd className="font-display text-[clamp(2.25rem,5vw,4rem)] font-medium leading-none tracking-[-0.03em] text-ink">
                <Counter value={item.value} suffix={item.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
