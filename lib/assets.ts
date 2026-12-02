/**
 * Build-time asset detection. Missing files never break the build: every caller gets
 * `null` and renders its documented fallback instead.
 * Server-only (uses the file system). Pages that use it are statically generated.
 */
import fs from 'node:fs';
import path from 'node:path';

const PUBLIC_DIR = path.join(process.cwd(), 'public');

export function publicAsset(relPath: string): string | null {
  const clean = relPath.replace(/^\/+/, '');
  try {
    return fs.existsSync(path.join(PUBLIC_DIR, clean)) ? `/${clean}` : null;
  } catch {
    return null;
  }
}

/** First existing file among `<base>.webp|.jpg|.png` (e.g. `assets/about-1`). */
export function findImage(base: string): string | null {
  for (const ext of ['webp', 'jpg', 'jpeg', 'png']) {
    const hit = publicAsset(`${base}.${ext}`);
    if (hit) return hit;
  }
  return null;
}

/** Real property photos supplied with the old site, used only when a project has no screenshot. */
const PROPERTY_PHOTOS: Record<string, string> = {
  'aarna-coastal-resort': 'assets/images/aarna.webp',
  'amani-beach-home-stay': 'assets/images/amani.webp',
  'blue-pearl': 'assets/images/blue.webp',
  'jiana-suites': 'assets/images/jiana.webp',
  'hotel-shiva-inn': 'assets/images/shiva.webp',
};

/**
 * `image` is the full (tall) desktop screenshot, `card` a light 16:10 crop generated at build time,
 * `mobile` a 390×844 phone screenshot, `photo` a real property photo (fallback only).
 */
export type ProjectMedia = {
  image: string | null;
  card: string | null;
  video: string | null;
  mobile?: string | null;
  photo?: string | null;
};

export function projectMedia(slug: string): ProjectMedia {
  const photoPath = PROPERTY_PHOTOS[slug];
  return {
    image: publicAsset(`assets/work/${slug}.webp`),
    card: publicAsset(`assets/work/cards/${slug}.webp`) ?? publicAsset(`assets/work/${slug}.webp`),
    video: publicAsset(`assets/work/${slug}.mp4`),
    mobile: publicAsset(`assets/work/${slug}-mobile.webp`),
    photo: photoPath ? publicAsset(photoPath) : null,
  };
}

export function mediaMap(slugs: string[]): Record<string, ProjectMedia> {
  return Object.fromEntries(slugs.map((s) => [s, projectMedia(s)]));
}

/** Client screenshot used inside the "discovery journey" illustration (a light one, so the glass nav stays readable over it). */
export const JOURNEY_SLUG = 'jiana-suites';

/** Phone screenshots of client sites, for the phone showcase. */
export function mobileShots(slugs: string[]) {
  return slugs
    .map((slug) => ({ slug, src: publicAsset(`assets/work/${slug}-mobile.webp`) }))
    .filter((s): s is { slug: string; src: string } => Boolean(s.src));
}
