/**
 * Global site data: contact details, navigation and page copy.
 * Edit copy here; components read from this file.
 */

export const site = {
  name: 'Dishan Web Wing',
  legalName: 'Dishan Web Wing',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://dishanwebwing.com').replace(/\/$/, ''),
  tagline: 'Websites · SEO · AEO · GEO · Ads · Social',
  description:
    'Dishan Web Wing is a strategy-led web design and digital marketing studio. We build fast, mobile-first websites and run SEO, AEO, GEO, Google Ads, Meta Ads, social media and Business Profile management for hospitality, travel, real-estate and corporate brands.',
  shortDescription:
    'Websites and digital growth systems for hospitality, travel, real-estate and corporate brands.',
  email: 'dishanwebwing@gmail.com',
  phoneDisplay: '+91 86601 17658',
  phoneE164: '+918660117658',
  whatsappNumber: '918660117658',
  instagramHandle: 'dishan_web_wing',
  instagramUrl: 'https://www.instagram.com/dishan_web_wing',
  status: 'Taking on new projects for 2026',
  /** The studio clock in the navbar is shown in this time zone. */
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  logo: '/assets/logo-mark.webp',
  logoPng: '/assets/logo-mark.png',
  foundingYear: 2024,
} as const;

export const nav = [
  { href: '/work', label: 'Work' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'About' },
  { href: '/insights', label: 'Insights' },
  { href: '/contact', label: 'Contact' },
] as const;

export const socials = [
  { label: 'Instagram', href: site.instagramUrl },
  { label: 'WhatsApp', href: `https://wa.me/${site.whatsappNumber}` },
  { label: 'Email', href: `mailto:${site.email}` },
] as const;

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const home = {
  hero: {
    label: 'Dishan Web Wing',
    /** Each entry is one line on desktop. On mobile the text wraps naturally. */
    headingLines: [
      'We build websites and digital growth',
      'systems for brands ready to lead',
      'their category online.',
    ],
    cta: { label: 'Start a project', href: '/contact' },
    badge: { text: 'SEO · AEO · GEO ready', tag: 'AI-search' },
    aside: 'Websites, search and performance marketing for hospitality, travel, real-estate and corporate brands.',
  },
  intro: {
    badge: 'Introducing Dishan Web Wing',
    heading: 'Strategy-led design and marketing, delivering measurable results online.',
    body: 'Through research, design and continuous optimisation we help growing brands turn attention into enquiries and bookings.',
    cta: { label: 'About our studio', href: '/about' },
  },
  proof: [
    { value: 17, suffix: '+', label: 'Projects delivered' },
    { value: 4, suffix: '', label: 'Industries' },
    { value: 10, suffix: '+', label: 'Digital services' },
    { value: 100, suffix: '%', label: 'Mobile-first builds' },
  ],
  services: {
    badge: 'What we do',
    heading: 'Everything your brand needs to be found, chosen and booked.',
    line: 'Websites, search, ads, social and reputation, planned together so each one makes the others work harder.',
  },
  work: { badge: 'Featured client work', heading: 'Selected work', cta: 'View all 17 projects' },
  process: { badge: 'How we work', heading: 'A simple system that compounds.' },
  aiSearch: {
    heading: 'Found on Google. Recommended by AI.',
    intro: 'Search has changed. Customers now ask AI assistants as often as they search. We optimise for both.',
    rows: [
      { key: 'SEO', name: 'Search engine optimisation', line: 'Technical foundations, schema and content that rank on Google and Bing.' },
      { key: 'AEO', name: 'Answer engine optimisation', line: 'Clear, structured answers that win featured snippets and voice results.' },
      { key: 'GEO', name: 'Generative engine optimisation', line: 'Visibility inside ChatGPT, Gemini and Perplexity when customers ask for a recommendation.' },
    ],
  },
  contact: {
    heading: "let's build something\nthat grows.",
    /** The line break is kept on larger screens. */
    body: ['Tell us about your business and goals,', 'and we’ll get back to you within one working day.'],
  },
  marquee: ['Book a free audit', 'Start a project'],
} as const;

export const about = {
  heading: 'A studio for brands that want to lead online.',
  lead: 'Dishan Web Wing is a web design and digital marketing studio. We connect strategy, websites, search, advertising and social into one measurable growth system.',
  paragraphs: [
    'Our design style is minimal and confident, but the work underneath is practical: clearer journeys, stronger landing pages, better search visibility, tighter ad spend and reporting that makes decisions easier.',
    'Most of our work is with hospitality brands — hotels, resorts, guest houses and homestays — alongside adventure and travel operators, real-estate developers and corporate and industrial companies.',
    'We don’t hand over a website and disappear. We stay on as a growth partner, connecting search, social, ads, WhatsApp and analytics so the results compound month after month.',
  ],
  principles: [
    { title: 'Strategy before pixels', body: 'Every build starts with how your customers actually search, compare and decide.' },
    { title: 'Fast and mobile-first', body: 'Every site we ship is designed for the phone first and tuned for speed.' },
    { title: 'Built to be found', body: 'Technical SEO, schema and answer-ready content are part of every build, not an add-on.' },
    { title: 'Honest reporting', body: 'We track enquiries and bookings, not vanity metrics, and report what actually moved.' },
  ],
} as const;
