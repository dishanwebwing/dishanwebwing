'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const GpuLayer = dynamic(() => import('./HeroShaderGpu'), { ssr: false });
const CanvasLayer = dynamic(() => import('./HeroCanvasFallback'), { ssr: false });

type Mode = 'static' | 'gpu' | 'canvas';

/**
 * Hero background. A CSS backdrop paints immediately; after the page has loaded and the
 * browser is idle, the WebGPU shader (or a 2D canvas fallback) fades in on top.
 * Touch devices and reduced-motion users keep the lightweight CSS version.
 */
export function HeroShader() {
  const [mode, setMode] = useState<Mode>('static');

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduce || !fine) return;

    let cancelled = false;
    let idleId: number | undefined;
    const start = () => {
      if (cancelled) return;
      setMode('gpu' in navigator ? 'gpu' : 'canvas');
    };
    const schedule = () => {
      const w = window as Window;
      if (typeof w.requestIdleCallback === 'function') idleId = w.requestIdleCallback(start, { timeout: 2500 });
      else idleId = w.setTimeout(start, 1200);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', schedule);
      if (idleId !== undefined) {
        const w = window as Window;
        if (typeof w.cancelIdleCallback === 'function') w.cancelIdleCallback(idleId);
        else w.clearTimeout(idleId);
      }
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* CSS backdrop (all devices; the shader fades in over it on desktop): soft light pools and
          a faint warm glow drifting slowly, then fluted glass and grain. Transform-only animations on
          modest layers, so they stay on the compositor and stay cheap to rasterise on phones. */}
      <div className="absolute inset-0 bg-hero" />
      <div className="hero-float-a absolute -left-[12%] -top-[6%] h-[60%] w-[72%] bg-[radial-gradient(closest-side,rgba(255,255,255,.98),rgba(255,255,255,0))]" />
      <div className="hero-float-b absolute -right-[16%] bottom-[2%] h-[55%] w-[66%] bg-[radial-gradient(closest-side,rgba(255,255,255,.9),rgba(255,255,255,0))]" />
      <div className="hero-float-c absolute left-[26%] top-[28%] h-[44%] w-[50%] bg-[radial-gradient(closest-side,rgba(17,24,39,.06),rgba(17,24,39,0))]" />
      <div className="hero-breathe absolute right-[-10%] top-[8%] h-[70%] w-[60%] bg-[radial-gradient(closest-side,rgba(242,101,34,.14),rgba(242,101,34,0))]" />
      {mode === 'gpu' && <GpuLayer onUnavailable={() => setMode('canvas')} />}
      {mode === 'canvas' && <CanvasLayer />}
      {mode !== 'gpu' && (
        <>
          <div className="fluted absolute -inset-[20%] rotate-[31deg] opacity-70" />
          <div className="grain absolute inset-0 opacity-[0.05] mix-blend-multiply" />
        </>
      )}
    </div>
  );
}
