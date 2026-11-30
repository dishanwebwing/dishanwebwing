import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * A 36px circle that expands into a pill on hover of the nearest `group` parent.
 * Expanded by default on touch-sized screens.
 */
export function ExpandingChip({
  href,
  label,
  external,
  className,
  ariaLabel,
}: {
  href: string;
  label: string;
  external?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <a
      href={href}
      aria-label={ariaLabel ?? label}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(
        'absolute bottom-4 left-4 z-10 inline-flex h-11 items-center rounded-full bg-white text-ink shadow-[0_6px_20px_-8px_rgba(17,24,39,.35)] md:h-9',
        'transition-[clip-path] duration-500 ease-brand md:[clip-path:inset(0_calc(100%_-_36px)_0_0_round_999px)]',
        'md:group-hover:[clip-path:inset(0_0_0_0_round_999px)] md:focus-visible:[clip-path:none]',
        className,
      )}
    >
      <span className="grid size-11 shrink-0 place-items-center md:size-9">
        <ArrowRight
          aria-hidden="true"
          className="size-4 md:-rotate-45 transition-transform duration-500 ease-brand md:group-hover:rotate-0"
        />
      </span>
      <span className="whitespace-nowrap pr-4 text-[13px] font-medium">{label}</span>
    </a>
  );
}
