/**
 * Services, process steps, contact options and FAQs.
 */
import type { Project, ProjectService } from './projects';

export type Service = {
  slug: string;
  name: string;
  short: string;
  description: string;
  tags: string[];
};

/** Which project-level services count towards each service on the services page. */
export const serviceMatch: Record<string, (p: Project) => boolean> = {
  'website-design-development': (p) => p.services.includes('website'),
  'performance-advertising': (p) => p.services.includes('googleAds') || p.services.includes('metaAds'),
  'social-media-management': (p) => p.services.includes('social'),
  'business-profile-reputation': (p) => p.services.includes('gbp'),
};

export const services: Service[] = [
  {
    slug: 'website-design-development',
    name: 'Website design & development',
    short: 'Websites',
    description:
      'Fast, mobile-first websites designed around how your customers decide, with clear booking and enquiry flows built in.',
    tags: ['UI/UX', 'Custom builds', 'Booking & enquiry flows', 'Landing pages', 'Speed & hosting'],
  },
  {
    slug: 'seo-aeo-geo',
    name: 'Search: SEO · AEO · GEO',
    short: 'Search',
    description:
      'Get found on Google and recommended by AI assistants, with technical foundations, structured data and answer-ready content.',
    tags: ['Technical SEO', 'Schema', 'Answer-engine optimisation', 'AI-search visibility', 'Content'],
  },
  {
    slug: 'performance-advertising',
    name: 'Performance advertising',
    short: 'Ads',
    description:
      'Google and Meta campaigns with proper conversion tracking, built to lower your cost per qualified enquiry.',
    tags: ['Google Ads', 'Meta Ads', 'Retargeting', 'Conversion tracking'],
  },
  {
    slug: 'social-media-management',
    name: 'Social media management',
    short: 'Social',
    description:
      'Strategy and content that keep your brand visible and turn followers into enquiries, not vanity metrics.',
    tags: ['Strategy', 'Creatives', 'Reels', 'Community'],
  },
  {
    slug: 'business-profile-reputation',
    name: 'Business profile & reputation',
    short: 'Reputation',
    description:
      'Win the map pack and the trust that comes with it: an optimised Google Business Profile, monitored reviews and consistent listings.',
    tags: ['Google Business Profile', 'Review monitoring', 'Review management', 'Listings'],
  },
];

/** How each project service maps to what we did, for case-study pages. */
export const projectServiceDetail: Record<ProjectService, { title: string; body: string }> = {
  website: {
    title: 'Website design & development',
    body: 'A fast, mobile-first website with clear structure, strong calls to action and an easy path to enquire.',
  },
  social: {
    title: 'Social media management',
    body: 'Content planning and creatives that keep the brand visible and bring new audiences to the website.',
  },
  gbp: {
    title: 'Business profile & reputation',
    body: 'Google Business Profile optimisation and review monitoring to win visibility in search and maps.',
  },
  googleAds: {
    title: 'Google Ads',
    body: 'Search campaigns aimed at people with clear intent, with conversion tracking on enquiries.',
  },
  metaAds: {
    title: 'Meta Ads',
    body: 'Facebook and Instagram campaigns that reach the right audience and retarget interested visitors.',
  },
};

export const processSteps = [
  { title: 'Audit', body: 'We review your site, search visibility, profiles and ads.' },
  { title: 'Build', body: 'A fast, mobile-first site designed around how customers decide.' },
  { title: 'Rank', body: 'SEO, AEO and profile optimisation so the right people find you.' },
  { title: 'Grow', body: 'Ads, content and reviews that turn visibility into enquiries.' },
] as const;

export const contactOptions = [
  'Website',
  'SEO / AEO / GEO',
  'Google Ads',
  'Meta Ads',
  'Social Media',
  'Business Profile',
  'Other',
] as const;
export type ContactOption = (typeof contactOptions)[number];

export const faqs = [
  {
    q: 'What services does Dishan Web Wing offer?',
    a: 'We design and build websites, and we run search (SEO, AEO and GEO), Google Ads, Meta Ads, social media management and Google Business Profile and reputation management. You can start with one service or combine them into a single growth system.',
  },
  {
    q: 'What is the difference between SEO, AEO and GEO?',
    a: 'SEO helps your website rank in search results on Google and Bing. AEO (answer engine optimisation) structures your content so search engines and voice assistants can lift it as a direct answer. GEO (generative engine optimisation) improves how often AI assistants such as ChatGPT, Gemini and Perplexity mention and recommend your brand.',
  },
  {
    q: 'Which industries do you work with?',
    a: 'Most of our portfolio is in hospitality — hotels, resorts, guest houses and homestays — alongside adventure and travel operators, real-estate developers and corporate and industrial companies. The same approach works for any business that wins customers online.',
  },
  {
    q: 'Will my website be fast and mobile-friendly?',
    a: 'Yes. Every website we build is mobile-first and tuned for speed, with technical SEO and structured data included from day one, so it is ready for both search engines and AI assistants.',
  },
  {
    q: 'Can you manage our Google Ads and Meta Ads?',
    a: 'Yes. We plan and run Google and Meta campaigns, including audience targeting, retargeting and conversion tracking, and we optimise for cost per qualified enquiry rather than clicks or impressions.',
  },
  {
    q: 'How do we get started?',
    a: 'Tell us about your business through the contact form, WhatsApp or email. We start with an audit of your website, search visibility, profiles and ads, then recommend a plan and scope. We reply within one working day.',
  },
] as const;
