import { industries, projects, serviceLabels } from '@/data/projects';
import { faqs, services } from '@/data/services';
import { site } from '@/data/site';
import { absoluteUrl } from '@/lib/seo';

export const dynamic = 'force-static';

/** Plain-text summary of the studio for AI crawlers (https://llmstxt.org). */
export function GET() {
  const lines: string[] = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `Contact: ${site.email} · WhatsApp ${site.phoneDisplay} (${`https://wa.me/${site.whatsappNumber}`}) · Instagram @${site.instagramHandle}`,
    '',
    '## Services',
    ...services.map((s) => `- [${s.name}](${absoluteUrl(`/services#${s.slug}`)}): ${s.description} (${s.tags.join(', ')})`),
    '',
    `## Work (${projects.length} projects, ${industries.length} industries)`,
    ...industries.flatMap((ind) => [
      '',
      `### ${ind}`,
      ...projects
        .filter((p) => p.industry === ind)
        .map(
          (p) =>
            `- [${p.name}](${absoluteUrl(`/work/${p.slug}`)}): ${p.services.map((s) => serviceLabels[s]).join(', ')}.${
              p.url ? ` Live site: ${p.url}` : ''
            }`,
        ),
    ]),
    '',
    '## FAQ',
    ...faqs.flatMap((f) => [`- Q: ${f.q}`, `  A: ${f.a}`]),
    '',
    '## Pages',
    `- [Home](${absoluteUrl('/')})`,
    `- [Work](${absoluteUrl('/work')})`,
    `- [Services](${absoluteUrl('/services')})`,
    `- [About](${absoluteUrl('/about')})`,
    `- [Insights](${absoluteUrl('/insights')})`,
    `- [Contact](${absoluteUrl('/contact')})`,
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
