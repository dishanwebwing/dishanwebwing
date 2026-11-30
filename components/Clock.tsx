'use client';

import { useEffect, useState } from 'react';
import { site } from '@/data/site';

/** Studio time, computed in the browser. */
export function Clock({ className }: { className?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: site.timeZone,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 10_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className={className}>
      <span className="sr-only">Studio time </span>
      <time className="tabular-nums" aria-live="off">
        {time ?? '--:--'}
      </time>{' '}
      {site.timeZoneLabel}
    </span>
  );
}
