import Link from 'next/link';
import { nav, site, socials } from '@/data/site';
import { LogoMark } from './Logo';

const stagger = (i: number) =>
  ({ '--reveal-delay': `${i * 60}ms`, '--reveal-y': '16px', '--reveal-dur': '0.6s' }) as React.CSSProperties;

/** Footer: links stagger up as it enters, with a large faded wordmark sliding up underneath. */
export function Footer({ logoSrc }: { logoSrc: string | null }) {
  const sitemap = [{ href: '/', label: 'Home' }, ...nav];
  return (
    <footer className="relative overflow-hidden bg-white">
      <div className="container-site grid gap-12 py-14 sm:py-16 lg:grid-cols-[1.2fr_1fr_1fr]">
        <div data-reveal style={stagger(0)}>
          <Link href="/" aria-label={`${site.name} — home`} className="inline-flex items-center gap-3">
            <LogoMark src={logoSrc} className="h-10" />
            <span className="text-[17px] font-semibold tracking-tight">{site.name}</span>
          </Link>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-muted">{site.shortDescription}</p>
          <p className="mt-4 text-[13px] text-subtle">{site.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <h2 data-reveal style={stagger(1)} className="label mb-4">
            Sitemap
          </h2>
          <ul className="grid grid-cols-2 gap-x-6">
            {sitemap.map((item, i) => (
              <li key={item.href} data-reveal style={stagger(2 + i)}>
                <Link href={item.href} className="inline-flex min-h-[44px] items-center text-[15px] text-ink hover:text-muted">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 data-reveal style={stagger(2)} className="label mb-4">
            Contact
          </h2>
          <ul>
            <li data-reveal style={stagger(3)}>
              <a href={`mailto:${site.email}`} className="inline-flex min-h-[44px] items-center text-[15px] hover:text-muted">
                {site.email}
              </a>
            </li>
            <li data-reveal style={stagger(4)}>
              <a href={`tel:${site.phoneE164}`} className="inline-flex min-h-[44px] items-center text-[15px] hover:text-muted">
                {site.phoneDisplay}
              </a>
            </li>
          </ul>
          <ul className="mt-2 flex flex-wrap gap-2">
            {socials.map((s, i) => (
              <li key={s.label} data-reveal style={stagger(5 + i)}>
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
      {/* Decorative wordmark */}
      <p
        aria-hidden="true"
        data-reveal
        style={{ '--reveal-y': '18px', '--reveal-dur': '1.1s', '--reveal-delay': '120ms' } as React.CSSProperties}
        className="container-site -mb-[0.12em] select-none font-display text-[clamp(64px,11.5vw,180px)] font-medium leading-[0.9] tracking-[-0.05em] text-ink/[.06]"
      >
        {site.name}
      </p>
    </footer>
  );
}
