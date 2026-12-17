/**
 * Project portfolio. Source of truth: "Dishan_Web_Wing_Completed_Projects_Portfolio".
 *
 * To add a project: add an entry below, then (optionally) drop a screenshot at
 * /public/assets/work/<slug>.webp or a short screen recording at /public/assets/work/<slug>.mp4.
 * Copy is location-neutral on purpose: cards and case studies show the industry, not the town.
 */

export const industries = ['Hospitality', 'Adventure & Travel', 'Corporate', 'Real Estate'] as const;
export type Industry = (typeof industries)[number];

export const serviceLabels = {
  website: 'Website',
  social: 'Social media',
  gbp: 'Business Profile',
  googleAds: 'Google Ads',
  metaAds: 'Meta Ads',
} as const;
export type ProjectService = keyof typeof serviceLabels;

export type Project = {
  slug: string;
  name: string;
  industry: Industry;
  services: ProjectService[];
  url?: string;
  /** Shown in the case-study hero and on the laptop ticket. TODO: confirm with the client before filling in. */
  year?: string;
  featured?: boolean;
  /** One paragraph, location-neutral, outcome-focused. */
  summary: string;
  /** "The brief" on the case-study page. */
  brief: string;
  /** Real, verified results only. Leave empty until you have numbers you can stand behind. */
  results?: { value: string; label: string }[];
};

export const projects: Project[] = [
  {
    slug: 'jiana-suites',
    name: 'Jiana Suites',
    industry: 'Hospitality',
    services: ['website', 'social', 'gbp', 'googleAds', 'metaAds'],
    url: 'https://jianasuites.com',
    featured: true,
    summary:
      'Jiana Suites is a premium serviced-accommodation brand built around its lake-view rooms. We designed and built the website and run the full growth stack around it — social media, Google Business Profile, search visibility and Google and Meta advertising — keeping the premium positioning consistent everywhere and steering travellers who are comparing stays toward direct enquiries.',
    brief:
      'Present a premium, lake-view stay with the polish it deserves, and win travellers who are actively comparing hotels and serviced apartments.',
  },
  {
    slug: 'aarna-coastal-resort',
    name: 'Aarna Coastal Resort',
    industry: 'Hospitality',
    services: ['website', 'social', 'gbp', 'metaAds', 'googleAds'],
    url: 'https://aarnaresortmurudeshwar.com',
    featured: true,
    summary:
      'Aarna Coastal Resort needed a digital presence that matched the experience of staying there. We built the resort’s website and support its marketing with social content, Google Business Profile management and paid campaigns on Google and Meta, all aimed at travellers planning a resort stay and focused on growing booking enquiries.',
    brief:
      'Give the resort a website that sells the stay, and reach travellers who are planning a resort break with content and ads that lead to booking enquiries.',
  },
  {
    slug: 'hotel-shiva-inn',
    name: 'Hotel Shiva Inn',
    industry: 'Hospitality',
    services: ['website', 'social', 'gbp', 'metaAds', 'googleAds'],
    url: 'https://shivainn.com',
    featured: true,
    summary:
      'Hotel Shiva Inn runs on a complete digital marketing system: website development, social media content planning, Google Business Profile optimisation, review monitoring and paid advertising on Google and Meta. The goal is a consistent, trustworthy presence for people searching for hotels, dining and hospitality services, and a steady flow of enquiries from that search.',
    brief:
      'Build one joined-up presence across website, search, maps, social and ads so the hotel is the obvious choice when people search for a place to stay or eat.',
  },
  {
    slug: 'gokarna-samudra',
    name: 'Gokarna Samudra Beach Resort',
    industry: 'Hospitality',
    services: ['website', 'gbp'],
    url: 'https://www.gokarnasamudra.com',
    featured: true,
    summary:
      'For Gokarna Samudra Beach Resort we built the website and manage the Google Business Profile, so travellers can find the resort, explore what it offers and get in touch without friction.',
    brief:
      'Strengthen the resort’s digital presence so travellers can discover it, understand the stay and contact the resort directly.',
  },
  {
    slug: 'hotel-radiant-vista',
    name: 'Hotel Radiant Vista',
    industry: 'Hospitality',
    services: ['website', 'gbp'],
    url: 'https://www.hotelradiantvista.com',
    summary:
      'We built Hotel Radiant Vista’s website and manage its business profile, with a focus on clearer online presentation, stronger discoverability in search and maps, and an easier path from first search to enquiry.',
    brief:
      'Improve how the hotel looks and ranks online, and make it easy for people searching for accommodation to find it and enquire.',
  },
  {
    slug: 'blue-pearl',
    name: 'Blue Pearl Beach Guest House',
    industry: 'Hospitality',
    services: ['website', 'social', 'gbp'],
    url: 'https://bluepearlmurudeshwara.com',
    summary:
      'Blue Pearl Beach Guest House has a dedicated website backed by ongoing social media and Google Business Profile support. The work showcases its beachside stay, makes it easier for travellers to discover online and shortens the path from browsing to enquiring.',
    brief:
      'Present the beachside stay clearly, improve online discoverability and make it simple for travellers to explore the rooms and enquire.',
  },
  {
    slug: 'amani-beach-home-stay',
    name: 'Amani Beach Home Stay',
    industry: 'Hospitality',
    services: ['social', 'gbp', 'metaAds', 'googleAds'],
    summary:
      'Amani Beach Home Stay’s growth runs on marketing rather than a website: property-focused social content, Google Business Profile optimisation and campaigns on Meta and Google that reach travellers looking for a beachside stay and turn them into relevant booking enquiries.',
    brief:
      'Reach travellers searching for a beachside homestay and generate relevant booking enquiries through social, search and paid media.',
  },
  {
    slug: 'prameela-paradise',
    name: 'Prameela Paradise',
    industry: 'Hospitality',
    services: ['website'],
    url: 'https://prameelaparadisehonnavar.com',
    summary:
      'A dedicated website for Prameela Paradise that presents the property clearly, answers the essential questions up front and makes it easy for prospective guests to find and contact the business.',
    brief: 'Give the property a professional home online that communicates the essentials and invites enquiries.',
  },
  {
    slug: 'panduranga-elite',
    name: 'Panduranga Elite',
    industry: 'Hospitality',
    services: ['website'],
    url: 'https://pandurangaelitehonnavar.com',
    summary:
      'A professional website that gives Panduranga Elite its own home online, built around clear presentation, mobile-first accessibility and simple enquiry paths.',
    brief: 'Create a dedicated, mobile-friendly online presence with clear presentation and easy enquiries.',
  },
  {
    slug: 'hotel-pumerai',
    name: 'Hotel Pumerai',
    industry: 'Hospitality',
    services: ['website'],
    url: 'https://www.hotelpumerai.com',
    summary:
      'Hotel Pumerai’s official website: a professional platform that showcases the hotel and gives potential guests quick access to information and a direct way to enquire.',
    brief: 'Build the hotel’s official website so guests can see the property, find information fast and enquire directly.',
  },
  {
    slug: 'parinika-palace',
    name: 'Parinika Palace',
    industry: 'Hospitality',
    services: ['website'],
    url: 'https://parinikapalacemurdeshwar.com',
    summary:
      'A dedicated website that establishes Parinika Palace’s presence online and puts property information in front of visitors while they plan their trip.',
    brief: 'Establish a digital presence and make property information accessible to visitors planning a stay.',
  },
  {
    slug: 'rudra-adventure',
    name: 'The Rudra Adventure Water Sports',
    industry: 'Adventure & Travel',
    services: ['website'],
    url: 'https://www.therudraadventure.com',
    summary:
      'The Rudra Adventure Water Sports needed a home online where adventure seekers can discover the experiences, understand what’s on offer and enquire while they plan their trip. We designed and built that website.',
    brief: 'Help adventure seekers discover the water-sports experiences and enquire while they plan their trip.',
  },
  {
    slug: 'gr-tours',
    name: 'GR Tours & Travels',
    industry: 'Adventure & Travel',
    services: ['website', 'googleAds'],
    url: 'https://www.grtoursandtravelsmurudeshwar.com',
    summary:
      'For GR Tours & Travels we built a dedicated website and run Google Ads that reach people actively searching for travel services, with every part of the setup aimed at relevant visibility and enquiry generation.',
    brief: 'Reach people actively searching for travel services and turn that intent into enquiries.',
  },
  {
    slug: 'joy-and-joy',
    name: 'Joy & Joy Water Park',
    industry: 'Adventure & Travel',
    services: ['website'],
    summary:
      'We built Joy & Joy Water Park’s online presence: a convenient place for visitors to discover the park and find what they need before planning a visit.',
    brief: 'Give visitors a simple digital platform to discover the park and plan their visit.',
  },
  {
    slug: 'tajas-controls',
    name: 'Tajas Controls',
    industry: 'Corporate',
    services: ['website'],
    url: 'https://tajascontrols.in',
    featured: true,
    summary:
      'A professional corporate website for Tajas Controls, built around structured information, responsive design and a credible online identity for a corporate and industrial audience.',
    brief: 'Present the business professionally to a corporate and industrial audience with clear, structured information.',
  },
  {
    slug: 'srijan-orizon',
    name: 'Srijan Orizon',
    industry: 'Real Estate',
    services: ['website'],
    url: 'https://www.kolkataa.in',
    summary:
      'A dedicated website for the Srijan Orizon real-estate project that presents project details on a professional platform and helps interested buyers explore and enquire.',
    brief: 'Present the project on a professional platform where interested buyers can explore details and enquire.',
  },
  {
    slug: 'srijan-spacia',
    name: 'Srijan Spacia',
    industry: 'Real Estate',
    services: ['website'],
    url: 'https://spacia-madhyamgram.in',
    featured: true,
    summary:
      'A dedicated real-estate project website for Srijan Spacia, built around structured project information, responsive presentation and a convenient enquiry experience for prospective buyers.',
    brief: 'Organise the project information clearly and make enquiring effortless for prospective buyers on any device.',
  },
  {
    slug: 'goodearth-kolkata',
    name: 'Good Earth Kolkata',
    industry: 'Real Estate',
    services: ['website', 'googleAds', 'metaAds'],
    url: 'https://www.goodearth-kolkata.in/',
    summary:
      'For Good Earth Kolkata, we built a dedicated project website and ran competitor analysis against neighbouring developments in the same price range to position the offer clearly, alongside Google and Meta ads built to rank and convert genuine home buyers into enquiries.',
    brief:
      'Help the real-estate project stand out against competing developments in the same area and price range, and turn buyer interest into qualified enquiries.',
  },
  {
    slug: 'nirvana-realty',
    name: 'Nirvana Realty',
    industry: 'Real Estate',
    services: ['website', 'googleAds', 'metaAds'],
    url: 'https://www.nirvana-realty.in/',
    summary:
      'A custom website and lead-focused paid campaign system for Nirvana Realty. Grounded in competitor analysis of comparable projects in the same area and price range, the website and Google and Meta ads are built to reach genuine home buyers and generate enquiries.',
    brief:
      'Reach prospective home buyers comparing similar developments in the same price tier and guide them into direct project enquiries.',
  },
  {
    slug: 'majestique-rhythm-county',
    name: 'Majestique Rhythm County',
    industry: 'Real Estate',
    services: ['website', 'googleAds', 'metaAds'],
    url: 'https://www.majestique-rhythmcounty.in/',
    summary:
      'We built the project website for Majestique Rhythm County after analysing competing developments in the same area and price range, pairing clear project presentation with Google and Meta ads built to rank for buyer searches and convert genuine home-buyer leads.',
    brief:
      'Position the project effectively against nearby alternatives in the same price range and build a reliable path from search and social ads to genuine buyer leads.',
  },
];

/** Order of the laptop showcase on the home page. */
export const featuredSlugs = [
  'jiana-suites',
  'aarna-coastal-resort',
  'hotel-shiva-inn',
  'gokarna-samudra',
  'srijan-spacia',
  'tajas-controls',
] as const;

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getFeaturedProjects() {
  return featuredSlugs.map((s) => getProject(s)).filter((p): p is Project => Boolean(p));
}

export function domainOf(url?: string) {
  if (!url) return undefined;
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return undefined;
  }
}

export function initialsOf(name: string) {
  return name
    .replace(/^The\s+/i, '')
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

export function industrySlug(industry: Industry) {
  return industry.toLowerCase().replace(/[^a-z]+/g, '-');
}
