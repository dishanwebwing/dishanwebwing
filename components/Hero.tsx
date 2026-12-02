import { Fragment, type CSSProperties } from 'react';
import { Sparkle } from 'lucide-react';
import { home } from '@/data/site';
import { EagleVideo } from './EagleVideo';
import { HeroShader } from './HeroShader';
import { RollButton } from './RollButton';

type Props = { eagle: { src: string; poster: string | null } | null };

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

export function Hero({ eagle }: Props) {
  const { hero } = home;
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-hero">
      <HeroShader />
      {eagle && <EagleVideo src={eagle.src} poster={eagle.poster} label={hero.label} />}

      <div className="container-site relative mt-auto pb-10 pt-36 sm:pb-14 lg:pb-16">
        <p className="fade-up mb-5 text-[14px] font-medium text-ink/70" style={delay(0)}>
          {hero.label}
        </p>
        {/* Line-by-line mask reveal: every word of a line rises together, lines 100ms apart.
            On small screens the text wraps freely, so the per-word masks still read as lines. */}
        <h1 className="h1 max-w-[20ch] text-ink lg:max-w-none lg:whitespace-nowrap">
          {hero.headingLines.map((line, li) => (
            <Fragment key={li}>
              {line.split(' ').map((word, wi) => (
                <Fragment key={wi}>
                  <span className="mask-word">
                    <span style={delay(120 + li * 100 + wi * 8)}>{word}</span>
                  </span>{' '}
                </Fragment>
              ))}
              {li < hero.headingLines.length - 1 && <br className="hidden lg:block" />}
            </Fragment>
          ))}
        </h1>
        <div className="mt-8 flex flex-col gap-8 sm:mt-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <RollButton href={hero.cta.href} label={hero.cta.label} variant="accent" className="fade-up" style={delay(620)} />
            <p
              className="fade-up inline-flex h-12 items-center gap-2 rounded-full bg-white pl-4 pr-1.5 text-[14px] text-ink shadow-[0_1px_2px_rgba(17,24,39,.05)]"
              style={delay(720)}
            >
              <Sparkle aria-hidden="true" className="size-4 fill-ink" />
              {hero.badge.text}
              <span className="rounded-full bg-ink px-3 py-2 text-[12px] font-medium leading-none text-white">
                {hero.badge.tag}
              </span>
            </p>
          </div>
          <p className="fade-up hidden max-w-[34ch] text-[15px] leading-relaxed text-muted lg:block" style={delay(820)}>
            {hero.aside}
          </p>
        </div>
      </div>
    </section>
  );
}
