import { getProject, serviceLabels } from '@/data/projects';
import { site } from '@/data/site';
import { ogSize, renderOg } from '@/lib/og';

export const alt = `${site.name} case study`;
export const size = ogSize;
export const contentType = 'image/png';
export const runtime = 'edge';

export default function Image({ params }: { params: { slug: string } }) {
  const p = getProject(params.slug);
  return renderOg({
    kicker: p ? `${p.industry} · Case study` : 'Case study',
    title: p?.name ?? site.name,
    footer: p ? p.services.map((s) => serviceLabels[s]).join(' · ') : undefined,
  });
}
