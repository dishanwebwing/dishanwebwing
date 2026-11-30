'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';

/**
 * Soft, slowly animated 3D-looking orb (grey / white / orange), built from gradients only
 * (no blur filters or blend modes, so it stays cheap to paint). Animations pause off screen.
 * `--mx` (-1..1) set on an ancestor tilts it with the mouse.
 */
export function ContactOrb({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      el.dataset.paused = entry?.isIntersecting ? 'false' : 'true';
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-paused="true"
      className={cn('group/orb relative grid place-items-center overflow-hidden', className)}
    >
      <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_50%_45%,#ffffff_0%,#f1f1f1_50%,#e6e6e6_100%)]" />
      <div className="orb-float relative aspect-square w-[min(72%,520px)] group-data-[paused=true]/orb:[animation-play-state:paused]">
        <div
          className="absolute inset-0 transition-transform duration-700 ease-brand"
          style={{ transform: 'rotate(calc(var(--mx, 0) * 40deg)) translate3d(calc(var(--mx, 0) * 12px), 0, 0)' }}
        >
          {/* contact shadow */}
          <div className="absolute inset-x-[6%] -bottom-[16%] h-[22%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(17,24,39,.22),rgba(17,24,39,0))]" />
          {/* body */}
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_34%_30%,#ffffff_0%,#f4f4f5_18%,#d9dadd_48%,#a8abb1_78%,#7d8188_100%)]" />
          {/* orange rim light, slowly rotating */}
          <div className="orb-spin absolute inset-0 rounded-full bg-[conic-gradient(from_200deg,rgba(242,101,34,0)_0deg,rgba(242,101,34,.55)_60deg,rgba(242,101,34,0)_140deg,rgba(242,101,34,0)_360deg)] [mask-image:radial-gradient(circle,transparent_54%,#000_74%)] group-data-[paused=true]/orb:[animation-play-state:paused]" />
          {/* soft inner sheen */}
          <div className="orb-spin-rev absolute inset-[8%] rounded-full bg-[conic-gradient(from_90deg,rgba(255,255,255,0),rgba(255,255,255,.35),rgba(255,255,255,0)_50%)] [mask-image:radial-gradient(circle,#000_30%,transparent_70%)] group-data-[paused=true]/orb:[animation-play-state:paused]" />
          {/* specular highlight */}
          <div className="absolute left-[16%] top-[10%] h-[30%] w-[40%] -rotate-[28deg] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,.95),rgba(255,255,255,0))]" />
        </div>
      </div>
      <div className="fluted absolute inset-0 opacity-40" />
      <div className="grain absolute inset-0 opacity-[0.05]" />
    </div>
  );
}
