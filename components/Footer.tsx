import Link from 'next/link';
import { nav, site, socials } from '@/data/site';
import { LogoMark } from './Logo';

const stagger = (i: number) =>
  ({ '--reveal-delay': `${i * 60}ms`, '--reveal-y': '16px', '--reveal-dur': '0.6s' }) as React.CSSProperties;

/** Minimal footer in the contact section's green-grey tones: logo, sitemap, socials, ©, and a faded wordmark. */
export function Footer({ logoSrc }: { logoSrc: string | null }) {
  const sitemap = [{ href: '/', label: 'Home' }, ...nav];
  return (
    <footer className="relative overflow-hidden bg-white text-[#1C2E1E]">
      <div className="container-site flex flex-col gap-10 py-14 sm:py-16 lg:flex-row lg:items-start lg:justify-between">
        <Link
          href="/"
          aria-label={`${site.name} — home`}
          data-reveal
          style={stagger(0)}
          className="inline-flex items-center gap-3 self-start"
        >
          <LogoMark src={logoSrc} className="h-10" />
          <span className="text-[17px] font-semibold tracking-tight">{site.name}</span>
        </Link>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-7 gap-y-1">
            {sitemap.map((item, i) => (
              <li key={item.href} data-reveal style={stagger(1 + i)}>
                <Link href={item.href} className="inline-flex min-h-[44px] items-center text-[15px] hover:text-[#4D6D47]">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="flex flex-wrap gap-2" aria-label="Social">
          {socials.map((s, i) => (
            <li key={s.label} data-reveal style={stagger(3 + i)}>
              <a
                href={s.href}
                {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="inline-flex h-11 items-center rounded-full border border-[#EAECE9] px-4 text-[14px] transition-colors hover:border-[#1C2E1E]"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="container-site border-t border-[#EAECE9] py-6 text-[13px] text-[#5A635A]">
        <p>© 2026 {site.name}</p>
      </div>
      {/* Decorative wordmark */}
      <p
        aria-hidden="true"
        data-reveal
        style={{ '--reveal-y': '18px', '--reveal-dur': '1.1s', '--reveal-delay': '120ms' } as React.CSSProperties}
        className="container-site -mb-[0.12em] select-none font-display text-[clamp(64px,11.5vw,180px)] font-medium leading-[0.9] tracking-[-0.05em] text-[#1C2E1E]/[.06]"
      >
        {site.name}
      </p>
    </footer>
  );
}
