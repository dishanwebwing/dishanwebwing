import type { Metadata } from 'next';
import { site } from '@/data/site';

type PageMeta = {
  title?: string;
  description?: string;
  path?: string;
  type?: 'website' | 'article';
};

/** Per-page metadata with canonical URL, Open Graph and Twitter tags. */
export function pageMetadata({ title, description, path = '/', type = 'website' }: PageMeta): Metadata {
  const fullTitle = title ? `${title} | ${site.name}` : `${site.name} — Websites, SEO, AEO, GEO & Ads`;
  const desc = description ?? site.description;
  return {
    title: title ?? { absolute: fullTitle },
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: site.name,
      title: fullTitle,
      description: desc,
      locale: 'en',
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: desc,
    },
  };
}

export function absoluteUrl(path = '/') {
  return `${site.url}${path.startsWith('/') ? path : `/${path}`}`;
}
