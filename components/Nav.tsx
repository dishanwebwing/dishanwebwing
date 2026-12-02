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

/** Distance scrolled before the bar compacts slightly. */
const COMPACT_AT = 80;

/**
 * Floating glass pill, always visible (z-index 100, never hides on scroll). Compacts a little after 80px.
 * Over sections marked `data-nav-theme="dark"` it turns to dark glass; over busy, image-heavy areas
 * (`data-nav-glass="dense"`) the glass gets a little more opaque so the text stays readable.
 * Both are detected with an IntersectionObserver whose root is a 1px line through the bar's centre.
 */
export function Nav({ logoSrc }: { logoSrc: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [dark, setDark] = useState(false);
  const [dense, setDense] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const activeHref = nav.find((item) => isActive(item.href))?.href ?? null;
  const pillHref = hovered ?? activeHref;

  // Compact after 80px.
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setCompact(window.scrollY > COMPACT_AT);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Glass tone: which marked sections sit under the bar's centre line.
  useEffect(() => {
    let io: IntersectionObserver | undefined;
    const under = { dark: new Set<Element>(), dense: new Set<Element>() };
    const build = () => {
      io?.disconnect();
      under.dark.clear();
      under.dense.clear();
      const bar = barRef.current?.getBoundingClientRect();
      const line = Math.round(bar ? bar.top + bar.height / 2 : 40);
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const el = e.target as HTMLElement;
            for (const key of ['dark', 'dense'] as const) {
              const match = key === 'dark' ? el.dataset.navTheme === 'dark' : el.dataset.navGlass === 'dense';
              if (!match) continue;
              if (e.isIntersecting) under[key].add(el);
              else under[key].delete(el);
            }
          }
          setDark(under.dark.size > 0);
          setDense(under.dense.size > 0);
        },
        { rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 1)}px 0px`, threshold: 0 },
      );
      document.querySelectorAll('[data-nav-theme="dark"], [data-nav-glass="dense"]').forEach((el) => io!.observe(el));
    };
    build();
    // The bar's padding animates for 0.4s when it compacts: measure its centre again once it settles.
    const settled = window.setTimeout(build, 450);
    let t: number | undefined;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(build, 150);
    };
    window.addEventListener('resize', onResize);
    return () => {
      io?.disconnect();
      window.clearTimeout(settled);
      window.clearTimeout(t);
      window.removeEventListener('resize', onResize);
    };
  }, [pathname, compact]);

  return (
    <>
      <header className="fixed inset-x-0 top-3 z-[100]">
        <div className="container-site">
          <nav
            ref={barRef}
            aria-label="Main"
            data-tone={dark ? 'dark' : 'light'}
            data-glass={dense ? 'dense' : undefined}
            className={cn(
              'glass relative flex items-center justify-between gap-3',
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
                    'grid h-10 place-items-center rounded-full px-1.5 transition-colors duration-300 ease-brand',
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
                        className={cn('relative isolate inline-flex h-11 items-center rounded-full px-3.5 text-[14px]', active && 'font-medium')}
                      >
                        {pillHref === item.href && (
                          <m.span
                            layoutId="nav-pill"
                            aria-hidden="true"
                            className={cn(
                              'absolute inset-0 -z-10 rounded-full transition-colors duration-300',
                              dark ? 'bg-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,.18)]' : 'bg-ink/[.07] shadow-[inset_0_1px_0_rgba(255,255,255,.6)]',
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
              <p className="hidden items-center gap-2 text-[13px] xl:flex">
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                {site.status}
              </p>
              <Clock className="hidden text-[13px] lg:inline" />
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
                  'inline-flex h-11 min-w-[88px] items-center justify-center rounded-full px-5 text-[14px] font-medium transition-colors duration-300 ease-brand md:hidden',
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
