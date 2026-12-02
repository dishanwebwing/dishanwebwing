import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'dark' | 'accent' | 'light';
type Size = 'md' | 'sm';

type Common = {
  label: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  style?: CSSProperties;
  /** Accessible label when the visible text needs more context. */
  ariaLabel?: string;
};
type LinkProps = Common & { href: string; external?: boolean };
type ButtonProps = Common & {
  href?: undefined;
  type?: 'button' | 'submit';
  onClick?: () => void;
  disabled?: boolean;
};

const variants: Record<Variant, { root: string; circle: string }> = {
  dark: { root: 'bg-ink text-white hover:bg-[#1f2937]', circle: 'bg-white text-ink' },
  // Dark text on the accent keeps WCAG AA contrast (5.6:1).
  accent: { root: 'bg-accent text-ink hover:bg-accent-hover', circle: 'bg-white text-ink' },
  light: { root: 'bg-white text-ink hover:bg-[#f3f4f6]', circle: 'bg-ink text-white' },
};

/**
 * Signature pill button: the label rolls up on hover and the arrow turns -45°.
 */
export function RollButton(props: LinkProps | ButtonProps) {
  const { label, variant = 'dark', size = 'md', className, style, ariaLabel } = props;
  const v = variants[variant];
  const classes = cn(
    'group inline-flex shrink-0 items-center justify-between gap-3 rounded-full font-medium transition-colors duration-500 ease-brand disabled:cursor-not-allowed disabled:opacity-60',
    size === 'md' ? 'h-12 pl-6 pr-1.5 text-[15px]' : 'h-11 pl-5 pr-1 text-[14px]',
    v.root,
    className,
  );
  const inner = (
    <>
      <span className="relative block h-5 overflow-hidden">
        <span className="flex flex-col transition-transform duration-500 ease-brand group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2">
          <span className="block h-5 whitespace-nowrap leading-5">{label}</span>
          <span aria-hidden="true" className="block h-5 whitespace-nowrap leading-5">
            {label}
          </span>
        </span>
      </span>
      <span
        className={cn(
          'grid shrink-0 place-items-center rounded-full',
          size === 'md' ? 'size-9' : 'size-9',
          v.circle,
        )}
      >
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-500 ease-brand group-hover:-rotate-45 group-focus-visible:-rotate-45"
        />
      </span>
    </>
  );

  if (props.href !== undefined) {
    if (props.external) {
      return (
        <a href={props.href} target="_blank" rel="noopener noreferrer" className={classes} style={style} aria-label={ariaLabel}>
          {inner}
        </a>
      );
    }
    return (
      <Link href={props.href} className={classes} style={style} aria-label={ariaLabel}>
        {inner}
      </Link>
    );
  }
  return (
    <button
      type={props.type ?? 'button'}
      onClick={props.onClick}
      disabled={props.disabled}
      className={classes}
      style={style}
      aria-label={ariaLabel}
    >
      {inner}
    </button>
  );
}
