'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { nav, site } from '@/data/site';
import { cn } from '@/lib/cn';
import { Clock } from './Clock';
import { LogoMark } from './Logo';
import { MobileSheet } from './MobileSheet';
import { RollButton } from './RollButton';

export function Nav({ logoSrc }: { logoSrc: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="fixed inset-x-0 top-3 z-[70] sm:top-4">
        <div className="container-site">
          <nav
            aria-label="Main"
            className="flex items-center justify-between gap-3 rounded-full bg-white/95 p-[5px] shadow-[0_1px_2px_rgba(17,24,39,.05),0_10px_30px_-14px_rgba(17,24,39,.18)] ring-1 ring-black/[.04] backdrop-blur-md"
          >
            <div className="flex min-w-0 items-center gap-1">
              <Link
                href="/"
                aria-label={`${site.name} — home`}
                className="flex h-11 shrink-0 items-center gap-2.5 rounded-full pl-2.5 pr-3"
              >
                <LogoMark src={logoSrc} />
                <span className="text-[15px] font-semibold tracking-tight md:hidden 2xl:inline">{site.name}</span>
              </Link>
              <ul className="hidden items-center md:flex">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                      className={cn(
                        'inline-flex h-11 items-center rounded-full px-3.5 text-[14px] transition-colors duration-300 ease-brand hover:bg-soft hover:text-ink',
                        isActive(item.href) ? 'text-ink' : 'text-muted',
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center gap-4">
              <p className="hidden items-center gap-2 text-[13px] text-subtle xl:flex">
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                {site.status}
              </p>
              <Clock className="hidden text-[13px] text-subtle lg:inline" />
              <RollButton href="/contact" label="Book a strategy call" size="sm" className="hidden md:inline-flex" />
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                className="inline-flex h-11 min-w-[88px] items-center justify-center rounded-full bg-ink px-5 text-[14px] font-medium text-white md:hidden"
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
