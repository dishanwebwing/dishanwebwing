'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Adds `.is-visible` to every `[data-reveal]` element as it scrolls into view (fade up 24px).
 * Content is visible without JS; the hidden start state only applies under `html.js`, and a CSS
 * failsafe reveals everything if this script has not started within 2.5s (see globals.css).
 * Stagger with `style={{ '--reveal-delay': '80ms' }}`.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const show = (el: Element) => el.classList.add('is-visible');

    // Anything already on screen (or scrolled past) when the script starts is shown right away,
    // so a late start never hides content the reader is already looking at.
    const vh = window.innerHeight;
    document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => {
      if (el.getBoundingClientRect().top < vh * 0.92) show(el);
    });
    root.classList.add('reveal-ready');

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Reveal on entry, and also when an element was jumped past (fast scroll, anchor link).
          if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
            show(entry.target);
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    const scan = () =>
      document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => io.observe(el));
    scan();
    let raf = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return null;
}
