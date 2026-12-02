'use client';

import { usePathname } from 'next/navigation';
import { site, socials } from '@/data/site';

/**
 * The site's only footer: one quiet line (© + Instagram · WhatsApp · Email).
 * Home and /contact end on the full-screen contact scene, which carries this line itself.
 */
export function FooterLine() {
  const pathname = usePathname();
  if (pathname === '/' || pathname === '/contact') return null;
  return (
    <footer className="border-t border-[#EAECE9] bg-white">
      <div className="container-site flex flex-col items-center gap-1 py-6 text-[13px] text-[#5A635A] sm:flex-row sm:justify-between">
        <p>© 2026 {site.name}</p>
        <p className="flex items-center gap-2">
          {socials.map((s, i) => (
            <span key={s.label} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">·</span>}
              <a
                href={s.href}
                {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="inline-flex min-h-[44px] items-center hover:text-[#1C2E1E]"
              >
                {s.label}
              </a>
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
