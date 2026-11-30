# Dishan Web Wing — agency website

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Lenis · GSAP ScrollTrigger · `shaders` (WebGPU).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (type-check + lint included)
npm run start      # serve the production build
npm run lint
```

## Where things live

| Path | What |
|---|---|
| `data/site.ts` | Contact details, nav, status line, **all page copy** (hero, intro, proof numbers, AI band, contact, about) |
| `data/projects.ts` | The 17 projects: name, industry, services, URL, summary, brief, optional `year` and `results` |
| `data/services.ts` | Services, process steps, contact-form options, FAQs (also used for the FAQPage schema) |
| `components/` | UI. Signature pieces: `RollButton`, `SectionBadge`, `ExpandingChip`, `HeroShader`, `LaptopShowcase`, `ServiceList`, `ProcessLine`, `ContactScrub`, `Typewriter`, `Marquee` |
| `content/insights/*.mdx` | Blog posts (see below) |
| `public/assets/` | Logo, optional videos, project screenshots |
| `lib/` | SEO helpers, JSON-LD, asset detection, MDX loader, OG image renderer |

## Add a project

1. Add an entry to `projects` in `data/projects.ts`. `slug` becomes the URL (`/work/<slug>`). Keep copy location-neutral: cards show the industry, not the town.
2. Drop a screenshot at `public/assets/work/<slug>.webp` (see below). Without one, a branded placeholder with the initials and domain is shown.
3. To feature it in the home-page laptop scene, add the slug to `featuredSlugs`.
4. Optional: fill in `year`, and `results` **only with verified numbers**. The Results section stays hidden in production until `results` has entries (in development you'll see a `TODO: add real numbers` callout).

Counts ("17 projects", filter counts, "View all 17 projects") update automatically.

## Swap screenshots and videos

Every asset is optional. Missing files fall back gracefully and never break the build. Files are detected at build time, so **rebuild/redeploy after adding them**.

| File | Used for | Fallback |
|---|---|---|
| `public/assets/logo.svg` | Navbar + footer logo (preferred) | `logo-mark.webp` (cropped from the old site), then a dark "DW" circle |
| `public/assets/work/<slug>.webp` | Laptop screen, work cards, case-study hero | Brand-gradient placeholder |
| `public/assets/work/<slug>.mp4` | Short screen recording (replaces the screenshot) | Screenshot |
| `public/assets/eagle.mp4` (+ `eagle-poster.webp`) | Hero video, desktop only, under the glass | No video |
| `public/assets/contact.mp4` | Contact section; scrubs with horizontal mouse movement | Animated CSS orb |
| `public/assets/about-1.webp`, `about-2.webp` | Intro section images, About page | Neutral abstract panels |

**Screenshots:** 1280px wide WebP, any height. Tall full-page captures look best because the laptop screen slowly auto-scrolls them top to bottom. Aim for under 300 KB each.
Before every `dev`/`build`, `scripts/make-card-images.mjs` crops the top 16:10 of each screenshot into `public/assets/work/cards/` (git-ignored). Cards and the mobile carousel use those light crops; the laptop and case-study screens use the full tall image.
**Videos:** H.264 MP4, muted, under 3 MB (hero) — keep them short.

The current screenshots in `public/assets/work/` were captured automatically from the live client sites. Replace any of them whenever you like.

## Write an insight (blog post)

Copy `content/insights/_template.mdx` to `content/insights/<your-slug>.mdx`, edit the front matter (`title`, `description`, `date`, `tags`) and write Markdown. It appears on `/insights`, in the sitemap and gets `BlogPosting` schema automatically. Files starting with `_` are ignored.

## Contact form

`app/api/contact/route.ts` sends enquiries through [Resend](https://resend.com).

1. Copy `.env.example` to `.env.local` (locally) or add the variables in Vercel → Project → Settings → Environment Variables:
   - `RESEND_API_KEY` — your Resend API key
   - `CONTACT_TO_EMAIL` — where enquiries go (defaults to dishanwebwing@gmail.com)
   - `CONTACT_FROM_EMAIL` — a sender on a domain verified in Resend, e.g. `Dishan Web Wing <hello@dishanwebwing.com>`. Without it, Resend's test sender `onboarding@resend.dev` is used, which can only deliver to the email you signed up to Resend with.
2. Redeploy.

Without `RESEND_API_KEY` the form shows a friendly message and points people to WhatsApp and email. The WhatsApp link is always prefilled with the selected services.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel: **Add New → Project → Import** the repository. The framework is detected as Next.js; keep the defaults.
3. Add the environment variables above, plus `NEXT_PUBLIC_SITE_URL=https://dishanwebwing.com`.
4. Deploy, then add the domain under **Settings → Domains** and point DNS as instructed.
5. Submit `https://dishanwebwing.com/sitemap.xml` in Google Search Console.

Old URLs (`/about.html`, `/projects.html`, `/articles.html`, …) are permanently redirected to the new pages in `next.config.mjs`.

## SEO / AEO / GEO

- Per-page metadata with canonical, Open Graph and Twitter tags (`lib/seo.ts`); OG images generated with `next/og` (`app/opengraph-image.tsx`, `app/work/[slug]/opengraph-image.tsx`).
- JSON-LD: `Organization`, `ProfessionalService`, `WebSite` (every page), `BreadcrumbList` (inner pages), `CreativeWork` (case studies), `FAQPage` + `Service` (`/services`), `BlogPosting` (insights).
- `/sitemap.xml`, `/robots.txt` (AI crawlers explicitly allowed) and `/llms.txt` (generated from `data/`).

## Motion and accessibility

- One easing everywhere: `cubic-bezier(.25,.1,.25,1)`. Scroll reveals use `data-reveal` (content stays visible without JS).
- `prefers-reduced-motion`: shader, smooth scroll, scrubbing, typewriter, marquee and parallax are all off; content is static.
- The hero shader needs WebGPU. Browsers without it get a 2D-canvas cursor trail; touch devices and reduced-motion users get a static CSS version. It loads after the page has finished loading.
- Lenis smooth scrolling is disabled on touch devices.
