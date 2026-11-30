'use client';

import { createElement, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * Types `text` once it scrolls into view. The heading always contains the full text exactly once
 * (typed part + not-yet-typed part with opacity 0), so screen readers and crawlers read it normally
 * and no layout shift happens while typing.
 */
export function Typewriter({
  text,
  as = 'h2',
  id,
  speed = 38,
  delay = 600,
  className,
}: {
  text: string;
  as?: 'h1' | 'h2';
  id?: string;
  speed?: number;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [count, setCount] = useState(text.length);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // On small screens, a heading that is already on screen at load (e.g. the /contact H1) stays put:
    // blanking it would delay Largest Contentful Paint. Further down the page it types as normal.
    const r = el.getBoundingClientRect();
    if (window.matchMedia('(max-width: 1023px)').matches && r.top < window.innerHeight && r.bottom > 0) return;
    setCount(0);
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => {
          setTyping(true);
          let i = 0;
          const tick = () => {
            i += 1;
            setCount(i);
            if (i < text.length) timer = window.setTimeout(tick, speed);
            else setTyping(false);
          };
          tick();
        }, delay);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [text, speed, delay]);

  return createElement(
    as,
    { ref, id, className: cn('whitespace-pre-line', className) },
    <>
      {text.slice(0, count)}
      {typing && (
        <span
          aria-hidden="true"
          className="caret relative -mr-[2px] inline-block h-[0.85em] w-[2px] translate-y-[0.1em] bg-current"
        />
      )}
      <span className="opacity-0">{text.slice(count)}</span>
    </>,
  );
}
