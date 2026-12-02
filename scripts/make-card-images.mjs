/**
 * Pre-build step: for every project screenshot in public/assets/work/<slug>.webp, write a
 * 16:10 crop of the top of the page to public/assets/work/cards/<slug>.webp.
 * Cards and thumbnails use the light crop; the laptop screen keeps the tall original so it can scroll.
 * Never fails the build: if sharp is unavailable, cards fall back to the full screenshot.
 */
import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), 'public', 'assets', 'work');
const out = path.join(dir, 'cards');

try {
  const { default: sharp } = await import('sharp');
  if (!fs.existsSync(dir)) process.exit(0);
  fs.mkdirSync(out, { recursive: true });
  // Phone screenshots (<slug>-mobile.webp) are used as-is.
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.webp') && !f.endsWith('-mobile.webp'));
  let made = 0;
  for (const f of files) {
    const src = path.join(dir, f);
    const dest = path.join(out, f);
    if (fs.existsSync(dest) && fs.statSync(dest).mtimeMs >= fs.statSync(src).mtimeMs) continue;
    const meta = await sharp(src).metadata();
    const width = meta.width ?? 1280;
    const height = Math.min(meta.height ?? 800, Math.round((width * 10) / 16));
    await sharp(src)
      .extract({ left: 0, top: 0, width, height })
      .resize({ width: Math.min(width, 1280) })
      .webp({ quality: 78 })
      .toFile(dest);
    made += 1;
  }
  console.log(`[cards] ${made} card image(s) generated, ${files.length} total`);
} catch (err) {
  console.warn('[cards] skipped:', err instanceof Error ? err.message : err);
}
