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

/** `image` is the full (tall) screenshot, `card` a light 16:10 crop generated at build time. */
export type ProjectMedia = { image: string | null; card: string | null; video: string | null };

export function projectMedia(slug: string): ProjectMedia {
  return {
    image: publicAsset(`assets/work/${slug}.webp`),
    card: publicAsset(`assets/work/cards/${slug}.webp`) ?? publicAsset(`assets/work/${slug}.webp`),
    video: publicAsset(`assets/work/${slug}.mp4`),
  };
}

export function mediaMap(slugs: string[]): Record<string, ProjectMedia> {
  return Object.fromEntries(slugs.map((s) => [s, projectMedia(s)]));
}
