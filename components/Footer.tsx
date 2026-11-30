import Link from 'next/link';
import { nav, site, socials } from '@/data/site';
import { LogoMark } from './Logo';

export function Footer({ logoSrc }: { logoSrc: string | null }) {
  return (
    <footer className="bg-white">
      <div className="container-site grid gap-12 py-14 sm:py-16 lg:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label={`${site.name} — home`} className="inline-flex items-center gap-3">
            <LogoMark src={logoSrc} className="h-10" />
            <span className="text-[17px] font-semibold tracking-tight">{site.name}</span>
          </Link>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-muted">{site.shortDescription}</p>
          <p className="mt-4 text-[13px] text-subtle">{site.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <h2 className="label mb-4">Sitemap</h2>
          <ul className="grid grid-cols-2 gap-x-6">
            {[{ href: '/', label: 'Home' }, ...nav].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-[44px] items-center text-[15px] text-ink hover:text-muted">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="label mb-4">Contact</h2>
          <ul>
            <li>
              <a href={`mailto:${site.email}`} className="inline-flex min-h-[44px] items-center text-[15px] hover:text-muted">
                {site.email}
              </a>
            </li>
            <li>
              <a href={`tel:${site.phoneE164}`} className="inline-flex min-h-[44px] items-center text-[15px] hover:text-muted">
                {site.phoneDisplay}
              </a>
            </li>
          </ul>
          <ul className="mt-2 flex flex-wrap gap-2">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="inline-flex h-11 items-center rounded-full border border-line px-4 text-[14px] transition-colors hover:border-ink"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container-site flex flex-col gap-2 border-t border-line py-6 text-[13px] text-subtle sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 {site.name}. All rights reserved.</p>
        <p>{site.tagline}</p>
      </div>
    </footer>
  );
}
