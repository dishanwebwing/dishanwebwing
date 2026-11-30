import { home, site } from '@/data/site';
import { ogSize, renderOg } from '@/lib/og';

export const alt = `${site.name} — websites and digital growth systems`;
export const size = ogSize;
export const contentType = 'image/png';
export const runtime = 'edge';

export default function Image() {
  return renderOg({ kicker: 'Web design & digital marketing studio', title: home.hero.headingLines.join(' ') });
}
