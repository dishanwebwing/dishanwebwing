import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** A clean, CSS-drawn silver laptop. Children render inside the 16:10 screen. */
export function Laptop({ children, className, screenClassName }: { children: ReactNode; className?: string; screenClassName?: string }) {
  return (
    <div className={cn('relative w-full', className)}>
      {/* Lid */}
      <div className="relative rounded-[3.2%/5%] bg-[linear-gradient(180deg,#e4e6e9_0%,#c9ccd1_100%)] p-[0.45%] shadow-[0_40px_80px_-40px_rgba(17,24,39,.45)]">
        <div className="relative rounded-[2.8%/4.4%] bg-[#0c0d10] px-[1.9%] pb-[2.4%] pt-[2.2%]">
          <span aria-hidden="true" className="absolute left-1/2 top-[0.9%] aspect-square w-[0.55%] -translate-x-1/2 rounded-full bg-[#2c2f36]" />
          <div
            className={cn(
              'screen-viewport relative aspect-[16/10] overflow-hidden rounded-[0.6%] bg-white',
              screenClassName,
            )}
          >
            {children}
          </div>
        </div>
      </div>
      {/* Base */}
      <div aria-hidden="true" className="relative -mx-[7%] h-0 pb-[3%]">
        <div className="absolute inset-0 rounded-b-[50%_100%] rounded-t-[2px] bg-[linear-gradient(180deg,#f0f1f3_0%,#d4d7db_45%,#a7abb2_100%)]" />
        <div className="absolute left-1/2 top-0 h-[38%] w-[15%] -translate-x-1/2 rounded-b-[12px] bg-[linear-gradient(180deg,#b5b9bf,#cfd2d6)]" />
      </div>
      <div aria-hidden="true" className="mx-auto -mt-[0.5%] h-[10px] w-[90%] rounded-[50%] bg-ink/25 blur-md" />
    </div>
  );
}
