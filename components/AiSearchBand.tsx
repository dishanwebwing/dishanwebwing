import { home } from '@/data/site';

/**
 * Dark band: the SEO · AEO · GEO differentiator.
 * `fadeTo` (home): a tighter bottom and a 120px gradient into the next section's colour instead of a hard edge.
 */
export function AiSearchBand({ fadeTo }: { fadeTo?: string }) {
  const { aiSearch } = home;
  return (
    <>
    <section
      aria-labelledby="ai-heading"
      data-nav-theme="dark"
      className={fadeTo ? 'on-dark bg-ink pb-12 pt-24 text-white sm:pb-16 sm:pt-32' : 'on-dark bg-ink py-24 text-white sm:py-32'}
    >
      <div className="container-site grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <h2 id="ai-heading" data-reveal className="h2 max-w-[14ch]">
            {aiSearch.heading}
          </h2>
          <p
            data-reveal
            style={{ '--reveal-delay': '100ms' } as React.CSSProperties}
            className="mt-6 max-w-[40ch] text-base leading-relaxed text-white/70 sm:text-lg"
          >
            {aiSearch.intro}
          </p>
        </div>
        <ul className="border-t border-white/15">
          {aiSearch.rows.map((row, i) => (
            <li
              key={row.key}
              data-reveal
              style={{ '--reveal-delay': `${i * 80}ms` } as React.CSSProperties}
              className="grid gap-2 border-b border-white/15 py-7 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-8 sm:py-9"
            >
              <span className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-none tracking-[-0.03em]">
                {row.key}
              </span>
              <div>
                <h3 className="text-[15px] font-medium text-white">{row.name}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-white/70 sm:text-base">{row.line}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
    {fadeTo && (
      <div aria-hidden="true" className="relative h-[120px]" style={{ background: `linear-gradient(180deg, #111827 0%, ${fadeTo} 100%)` }}>
        {/* the nav stays dark glass over the darker half of the fade */}
        <div data-nav-theme="dark" className="h-1/2" />
      </div>
    )}
    </>
  );
}
