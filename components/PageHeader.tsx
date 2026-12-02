import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Top of inner pages: breadcrumb, H1 and an optional lead. */
export function PageHeader({
  title,
  lead,
  crumbs,
  children,
  className,
}: {
  title: ReactNode;
  lead?: ReactNode;
  crumbs?: { href: string; label: string }[];
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn('container-site pb-12 pt-32 sm:pb-16 sm:pt-40', className)}>
      {crumbs && (
        <nav aria-label="Breadcrumb" className="fade-up mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-[13px] text-subtle">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            {crumbs.map((c, i) => (
              <li key={c.href} className="flex items-center gap-2">
                <span aria-hidden="true">/</span>
                {i === crumbs.length - 1 ? (
                  <span aria-current="page" className="text-ink">
                    {c.label}
                  </span>
                ) : (
                  <Link href={c.href} className="hover:text-ink">
                    {c.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      {/* The H1 and lead are LCP candidates: they slide in but stay fully opaque from the first frame. */}
      <h1 className="rise-in h1 max-w-[22ch] text-ink" style={{ '--d': '60ms' } as React.CSSProperties}>
        {title}
      </h1>
      {lead && (
        <div className="rise-in body-lg mt-6 max-w-[56ch]" style={{ '--d': '160ms' } as React.CSSProperties}>
          {lead}
        </div>
      )}
      {children}
    </header>
  );
}
