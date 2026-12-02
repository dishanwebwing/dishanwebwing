import { cn } from '@/lib/cn';

/** Numbered circle + bordered pill label. Used at the top of every section. */
export function SectionBadge({
  n,
  label,
  tone = 'light',
  className,
}: {
  n: number;
  label: string;
  tone?: 'light' | 'dark';
  className?: string;
}) {
  const dark = tone === 'dark';
  return (
    <div data-reveal className={cn('flex items-center gap-2', className)}>
      <span
        aria-hidden="true"
        className={cn(
          'grid size-7 place-items-center rounded-full text-xs font-medium tabular-nums',
          dark ? 'bg-white text-ink' : 'bg-ink text-white',
        )}
      >
        {n}
      </span>
      <span
        className={cn(
          'rounded-full border px-3.5 py-1 text-[13px] leading-5',
          dark ? 'border-white/20 text-white/80' : 'border-line text-muted',
        )}
      >
        {label}
      </span>
    </div>
  );
}
