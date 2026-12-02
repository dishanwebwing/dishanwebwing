import Image from 'next/image';
import { cn } from '@/lib/cn';

/**
 * Neutral abstract panel used when no photography is supplied.
 * Pass `src` to show a real image instead.
 */
export function AbstractPanel({
  variant,
  src,
  alt = '',
  sizes,
  className,
  revealDelay,
}: {
  variant: 'fluted' | 'sphere';
  src?: string | null;
  alt?: string;
  sizes?: string;
  className?: string;
  /** Fade the panel up on scroll, after this many ms. */
  revealDelay?: number;
}) {
  const reveal =
    revealDelay === undefined
      ? {}
      : { 'data-reveal': true, style: { '--reveal-delay': `${revealDelay}ms` } as React.CSSProperties };
  if (src) {
    return (
      <div {...reveal} className={cn('relative overflow-hidden rounded-card bg-soft', className)}>
        <Image src={src} alt={alt} fill sizes={sizes ?? '50vw'} className="object-cover" />
      </div>
    );
  }
  if (variant === 'fluted') {
    return (
      <div {...reveal} aria-hidden="true" className={cn('relative overflow-hidden rounded-card bg-[#e6e6e6]', className)}>
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_15%_0%,#ffffff_0%,#ececec_45%,#d4d4d6_100%)]" />
        <div className="absolute -right-1/4 top-1/3 aspect-square w-[90%] rounded-full bg-[radial-gradient(closest-side,rgba(17,24,39,.6)_0%,rgba(17,24,39,.25)_45%,rgba(17,24,39,0)_100%)] opacity-[0.18]" />
        <div className="fluted absolute inset-0 opacity-90 [background-size:22px_100%]" />
        <div className="grain absolute inset-0 opacity-[0.06] mix-blend-multiply" />
      </div>
    );
  }
  return (
    <div {...reveal} aria-hidden="true" className={cn('relative overflow-hidden rounded-card bg-[#ededed]', className)}>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#f7f7f7_0%,#e9e9ea_60%,#dcdcde_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(180deg,rgba(0,0,0,0),rgba(17,24,39,.06))]" />
      <div className="absolute left-1/2 top-[48%] aspect-square w-[42%] -translate-x-1/2 -translate-y-1/2">
        <div className="absolute inset-x-0 -bottom-[16%] h-[26%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(17,24,39,.22),rgba(17,24,39,0))]" />
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_32%_28%,#ffffff_0%,#f1f1f2_22%,#d2d3d6_55%,#9ea1a7_85%,#868a91_100%)] shadow-[inset_-18px_-24px_48px_rgba(17,24,39,.12)]" />
        <div className="absolute left-[14%] top-[10%] h-[30%] w-[40%] rotate-[-25deg] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,.9),rgba(255,255,255,0))]" />
      </div>
      <div className="fluted absolute inset-y-0 right-0 w-2/5 opacity-80 [background-size:18px_100%]" />
      <div className="grain absolute inset-0 opacity-[0.06] mix-blend-multiply" />
    </div>
  );
}
