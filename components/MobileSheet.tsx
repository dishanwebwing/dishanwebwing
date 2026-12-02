'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { nav, site, whatsappLink } from '@/data/site';
import { cn } from '@/lib/cn';
import { RollButton } from './RollButton';

/** Bottom sheet menu for small screens. */
export function MobileSheet({
  open,
  onClose,
  isActive,
}: {
  open: boolean;
  onClose: () => void;
  isActive: (href: string) => boolean;
}) {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  // Hide from keyboard/AT when closed; focus the first link when opened.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    el.inert = !open;
    if (open) {
      const t = window.setTimeout(() => firstLinkRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  // Escape to close, lock page scroll while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    window.__lenis?.stop();
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.__lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <div ref={rootRef} className={cn('fixed inset-0 z-[60] md:hidden', !open && 'pointer-events-none')}>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'absolute inset-0 bg-ink/40 transition-opacity duration-500 ease-sheet',
          open ? 'opacity-100' : 'opacity-0',
        )}
      />
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={cn(
          // Glass sheet: a stronger white than the bar so 13–15px text stays AA over the dimmed page.
          'glass glass-sheet absolute inset-x-2 bottom-2 rounded-[28px] px-6 pb-6 pt-3 transition-transform duration-500 ease-sheet will-change-transform',
          open ? 'translate-y-0' : 'translate-y-[calc(100%+1rem)]',
        )}
      >
        <div aria-hidden="true" className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        <nav aria-label="Mobile">
          <ul className="divide-y divide-line">
            <li>
              <Link
                ref={firstLinkRef}
                href="/"
                onClick={onClose}
                aria-current={pathname === '/' ? 'page' : undefined}
                className="flex min-h-[56px] items-center font-display text-[28px] font-medium tracking-tight text-ink"
              >
                Home
              </Link>
            </li>
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={cn(
                    'flex min-h-[56px] items-center font-display text-[28px] font-medium tracking-tight',
                    isActive(item.href) ? 'text-ink' : 'text-ink/70',
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <RollButton href="/contact" label="Book a strategy call" variant="accent" className="mt-6 w-full" />
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-muted">
          <a href={`mailto:${site.email}`} className="inline-flex min-h-[44px] items-center">
            {site.email}
          </a>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center">
            WhatsApp
          </a>
        </div>
        <p className="mt-1 text-[13px] text-subtle">{site.status}</p>
      </div>
    </div>
  );
}
