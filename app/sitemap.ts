import type { MetadataRoute } from 'next';
import { projects } from '@/data/projects';
import { getAllInsights } from '@/lib/insights';
import { absoluteUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), lastModified: now, changeFrequency: 'monthly', priority: 1 },
    { url: absoluteUrl('/work'), lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: absoluteUrl('/services'), lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: absoluteUrl('/about'), lastModified: now, changeFrequency: 'yearly', priority: 0.7 },
    { url: absoluteUrl('/contact'), lastModified: now, changeFrequency: 'yearly', priority: 0.8 },
    { url: absoluteUrl('/insights'), lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
  ];
  const work = projects.map((p) => ({
    url: absoluteUrl(`/work/${p.slug}`),
    lastModified: now,
    changeFrequency: 'yearly' as const,
    priority: 0.7,
  }));
  const posts = getAllInsights().map((p) => ({
    url: absoluteUrl(`/insights/${p.slug}`),
    lastModified: p.date ? new Date(p.date) : now,
    changeFrequency: 'yearly' as const,
    priority: 0.6,
  }));
  return [...pages, ...work, ...posts];
}
