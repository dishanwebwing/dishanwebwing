import Image from 'next/image';
import { cn } from '@/lib/cn';

/** The brand mark. Falls back to a dark "DW" circle when no logo file exists. */
export function LogoMark({ src, className }: { src: string | null; className?: string }) {
  if (!src) {
    return (
      <span
        aria-hidden="true"
        className={cn('grid size-10 place-items-center rounded-full bg-ink text-[13px] font-semibold text-white', className)}
      >
        DW
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt=""
      width={480}
      height={267}
      loading="eager"
      sizes="72px"
      className={cn('h-8 w-auto', className)}
    />
  );
}
