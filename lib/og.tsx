import { ImageResponse } from 'next/og';
import { site } from '@/data/site';

export const ogSize = { width: 1200, height: 630 };

/** Shared Open Graph card: neutral background, big headline, small accent mark. */
export function renderOg({ kicker, title, footer }: { kicker: string; title: string; footer?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #ffffff 0%, #efefef 55%, #e4e4e4 100%)',
          color: '#111827',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, fontWeight: 600 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 999,
              background: '#111827',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
            }}
          >
            DW
          </div>
          {site.name}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: 26, color: '#4B5563' }}>{kicker}</div>
          <div style={{ fontSize: title.length > 60 ? 58 : 72, fontWeight: 600, lineHeight: 1.05, letterSpacing: '-0.03em', maxWidth: 1000 }}>
            {title}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 22, color: '#4B5563' }}>
          <div>{footer ?? site.tagline}</div>
          <div style={{ width: 96, height: 10, borderRadius: 999, background: '#F26522' }} />
        </div>
      </div>
    ),
    ogSize,
  );
}
