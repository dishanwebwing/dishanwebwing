import { site } from '@/data/site';
import { services, faqs } from '@/data/services';
import { serviceLabels, type Project, domainOf } from '@/data/projects';
import { absoluteUrl } from './seo';

const ORG_ID = `${site.url}/#organization`;
const WEBSITE_ID = `${site.url}/#website`;

export function organizationJsonLd() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': ORG_ID,
      name: site.name,
      url: site.url,
      logo: absoluteUrl(site.logoPng),
      email: site.email,
      telephone: site.phoneE164,
      sameAs: [site.instagramUrl],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'sales',
        email: site.email,
        telephone: site.phoneE164,
        availableLanguage: ['English'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      '@id': `${site.url}/#service`,
      name: site.name,
      url: site.url,
      image: absoluteUrl(site.logoPng),
      logo: absoluteUrl(site.logoPng),
      email: site.email,
      telephone: site.phoneE164,
      description: site.description,
      sameAs: [site.instagramUrl],
      parentOrganization: { '@id': ORG_ID },
      areaServed: 'Worldwide',
      knowsAbout: ['Web design', 'Web development', 'SEO', 'Answer engine optimisation', 'Generative engine optimisation', 'Google Ads', 'Meta Ads', 'Social media marketing', 'Google Business Profile'],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Digital services',
        itemListElement: services.map((s) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: s.name, description: s.description },
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: site.name,
      url: site.url,
      publisher: { '@id': ORG_ID },
      inLanguage: 'en',
    },
  ];
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function caseStudyJsonLd(project: Project) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: `${project.name} — case study`,
    headline: project.name,
    description: project.summary,
    url: absoluteUrl(`/work/${project.slug}`),
    genre: project.industry,
    keywords: project.services.map((s) => serviceLabels[s]).join(', '),
    creator: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    about: {
      '@type': 'Organization',
      name: project.name,
      ...(project.url ? { url: project.url } : {}),
    },
    ...(project.url ? { sameAs: project.url, alternateName: domainOf(project.url) } : {}),
  };
}

export function faqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}
