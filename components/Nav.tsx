'use client';

import Link from 'next/link';
import { m } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { nav, site } from '@/data/site';
import { cn } from '@/lib/cn';
import { Clock } from './Clock';
import { LogoMark } from './Logo';
import { MobileSheet } from './MobileSheet';
import { RollButton } from './RollButton';

/** Distance scrolled before the bar compacts. */
const COMPACT_AT = 80;
/** Downward speed (px/ms) that counts as a fast scroll and tucks the bar away. */
const FAST_DOWN = 0.8;

/**
 * Floating glass pill. Compacts after 80px, slides away on a fast scroll down and returns on any
 * scroll up, and switches to dark glass over sections marked `data-nav-tone="dark"`.
 * Text is full-strength ink (or white on dark glass) so it keeps WCAG AA over any backdrop.
 */
export function Nav({ logoSrc }: { logoSrc: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [dark, setDark] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const darkZones = useRef<Element[]>([]);
  const update = useRef<() => void>(() => {});

  useEffect(() => setOpen(false), [pathname]);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const activeHref = nav.find((item) => isActive(item.href))?.href ?? null;
  const pillHref = hovered ?? activeHref;

  // Scroll: compact, hide on fast scroll down, show on scroll up, and pick the glass tone.
  useEffect(() => {
    let lastY = window.scrollY;
    let lastT = performance.now();
    let raf = 0;

    const tick = () => {
      raf = 0;
      const y = window.scrollY;
      const t = performance.now();
      const dy = y - lastY;
      const speed = dy / Math.max(1, t - lastT);
      lastY = y;
      lastT = t;

      setCompact(y > COMPACT_AT);
      const focusInside = headerRef.current?.contains(document.activeElement) ?? false;
      if (y <= COMPACT_AT || dy < -2 || focusInside) setHidden(false);
      else if (speed > FAST_DOWN) setHidden(true);

      // Dark glass when the bar's centre line sits over a dark section.
      const bar = headerRef.current?.firstElementChild?.getBoundingClientRect();
      const line = bar ? bar.top + bar.height / 2 : 40;
      setDark(
        darkZones.current.some((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= line && r.bottom >= line;
        }),
      );
    };
    update.current = tick;
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Re-read the dark sections whenever the page changes.
  useEffect(() => {
    darkZones.current = Array.from(document.querySelectorAll('[data-nav-tone="dark"]'));
    setHidden(false);
    update.current();
  }, [pathname]);

  return (
    <>
      <header
        ref={headerRef}
        onFocusCapture={() => setHidden(false)}
        className={cn(
          'fixed inset-x-0 top-3 z-[70] transition-transform duration-500 ease-brand will-change-transform',
          hidden && !open && '-translate-y-[calc(100%+24px)]',
        )}
      >
        <div className="container-site">
          <nav
            aria-label="Main"
            data-scrolled={compact}
            data-tone={dark ? 'dark' : 'light'}
            className={cn(
              'glass flex items-center justify-between gap-3 rounded-full',
              compact ? 'p-[3px]' : 'p-[6px]',
              dark ? 'text-white' : 'text-ink',
            )}
          >
            <div className="flex min-w-0 items-center gap-1">
              <Link
                href="/"
                aria-label={`${site.name} — home`}
                className="flex h-11 shrink-0 items-center gap-2.5 rounded-full pl-1.5 pr-3"
              >
                <span
                  className={cn(
                    'grid h-10 place-items-center rounded-full px-1.5 transition-colors duration-500 ease-brand',
                    dark ? 'bg-white/95' : 'bg-transparent',
                  )}
                >
                  <LogoMark src={logoSrc} />
                </span>
                <span className="text-[15px] font-semibold tracking-tight md:hidden 2xl:inline">{site.name}</span>
              </Link>
              <ul className="hidden items-center md:flex" onPointerLeave={() => setHovered(null)}>
                {nav.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        onPointerEnter={() => setHovered(item.href)}
                        onFocus={() => setHovered(item.href)}
                        onBlur={() => setHovered(null)}
                        className={cn(
                          'relative isolate inline-flex h-11 items-center rounded-full px-3.5 text-[14px] transition-opacity duration-300',
                          active ? 'font-medium' : 'opacity-90 hover:opacity-100',
                        )}
                      >
                        {pillHref === item.href && (
                          <m.span
                            layoutId="nav-pill"
                            aria-hidden="true"
                            className={cn(
                              'absolute inset-0 -z-10 rounded-full',
                              dark
                                ? 'bg-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,.18)]'
                                : 'bg-ink/[.07] shadow-[inset_0_1px_0_rgba(255,255,255,.6)]',
                            )}
                            transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.8 }}
                          />
                        )}
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex items-center gap-4">
              <p className="hidden items-center gap-2 text-[13px] opacity-90 xl:flex">
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                {site.status}
              </p>
              <Clock className="hidden text-[13px] opacity-90 lg:inline" />
              <RollButton
                href="/contact"
                label="Book a strategy call"
                size="sm"
                variant={dark ? 'light' : 'dark'}
                className="hidden md:inline-flex"
              />
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                className={cn(
                  'inline-flex h-11 min-w-[88px] items-center justify-center rounded-full px-5 text-[14px] font-medium transition-colors duration-500 ease-brand md:hidden',
                  dark ? 'bg-white text-ink' : 'bg-ink text-white',
                )}
              >
                {open ? 'Close' : 'Menu'}
              </button>
            </div>
          </nav>
        </div>
      </header>
      <MobileSheet open={open} onClose={close} isActive={isActive} />
    </>
  );
}
