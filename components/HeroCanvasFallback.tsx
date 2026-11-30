'use client';

import { useEffect, useRef } from 'react';

/**
 * 2D-canvas fallback for browsers without WebGPU: a soft orange trail that follows the cursor.
 * Sleeps when the pointer is idle or the hero is off screen.
 */
export default function HeroCanvasFallback() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    type P = { x: number; y: number; life: number };
    const points: P[] = [];
    const head = { x: w * 0.7, y: h * 0.4 };
    const target = { x: head.x, y: head.y };
    let raf = 0;
    let running = false;
    let visible = true;
    let lastMove = 0;

    const draw = () => {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';

      head.x += (target.x - head.x) * 0.12;
      head.y += (target.y - head.y) * 0.12;
      points.push({ x: head.x, y: head.y, life: 1 });
      if (points.length > 26) points.shift();

      for (const p of points) {
        p.life *= 0.94;
        const radius = Math.max(w, h) * 0.09 * (0.6 + p.life * 0.6);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
        g.addColorStop(0, `rgba(242,101,34,${0.1 * p.life})`);
        g.addColorStop(1, 'rgba(242,101,34,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      const idle = performance.now() - lastMove > 2500;
      if (!visible || (idle && points.every((p) => p.life < 0.02))) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(draw);
    };
    const wake = () => {
      if (!running && visible) {
        running = true;
        raf = requestAnimationFrame(draw);
      }
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      target.x = e.clientX - r.left;
      target.y = e.clientY - r.top;
      lastMove = performance.now();
      wake();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) wake();
    });
    io.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
