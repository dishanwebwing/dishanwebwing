import Image from 'next/image';
import { cn } from '@/lib/cn';

type Shot = { slug: string; src: string; name: string };

/**
 * A tilted wall of real client screenshots drifting in three columns (CSS, transform-only).
 * Each column is duplicated so the loop is seamless; reduced motion holds it still.
 */
export function ScreensWall({ shots, className }: { shots: Shot[]; className?: string }) {
  const cols = [0, 1, 2].map((c) => shots.filter((_, i) => i % 3 === c));
  return (
    <div
      role="img"
      data-nav-glass="dense"
      aria-label={`Websites we have built: ${shots.map((s) => s.name).join(', ')}`}
      className={cn('relative overflow-hidden rounded-card bg-[#ececee]', className)}
    >
      <div aria-hidden="true" className="absolute -inset-x-[12%] -inset-y-[30%] grid rotate-[-8deg] grid-cols-3 gap-3 sm:gap-4">
        {cols.map((col, c) => (
          <div key={c} className={cn('wall-col flex flex-col', c % 2 === 1 && 'wall-col-rev')}>
            {[...col, ...col].map((s, i) => (
              <div key={`${s.slug}-${i}`} className="relative mb-3 aspect-[16/10] shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-black/5 sm:mb-4">
                <Image src={s.src} alt="" fill sizes="(min-width:1024px) 20vw, 34vw" className="object-cover object-top" />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#ececee_0%,rgba(236,236,238,0)_18%,rgba(236,236,238,0)_82%,#ececee_100%)]" />
    </div>
  );
}
