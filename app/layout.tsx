import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Inter, Inter_Tight } from 'next/font/google';
import Script from 'next/script';
import { FooterLine } from '@/components/FooterLine';
import { JsonLd } from '@/components/JsonLd';
import { Nav } from '@/components/Nav';
import { Providers } from '@/components/Providers';
import { RevealObserver } from '@/components/RevealObserver';
import { SmoothScroll } from '@/components/SmoothScroll';
import { site } from '@/data/site';
import { publicAsset } from '@/lib/assets';
import { organizationJsonLd } from '@/lib/jsonld';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter-tight',
  display: 'swap',
});
// Used only by the work ribbon and the services tiles, so it is not preloaded on every page.
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — Websites, SEO, AEO, GEO & Ads`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: site.name,
    url: '/',
    title: `${site.name} — Websites, SEO, AEO, GEO & Ads`,
    description: site.description,
    locale: 'en',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} — Websites, SEO, AEO, GEO & Ads`,
    description: site.description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#EFEFEF',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const logoSrc = publicAsset('assets/logo.svg') ?? publicAsset('assets/logo-mark.webp');
  return (
    <html lang="en" className={`${inter.variable} ${interTight.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Google tag (gtag.js) */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-MDN18RS4KN"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-MDN18RS4KN');
          `}
        </Script>
        <script
          // Enables scroll-reveal styles only when JS runs, so content is never hidden without it.
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
        <JsonLd data={organizationJsonLd()} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-white"
        >
          Skip to content
        </a>
        <Providers>
          <Nav logoSrc={logoSrc} />
          <main id="main">{children}</main>
          <FooterLine />
        </Providers>
        <RevealObserver />
        <SmoothScroll />
      </body>
    </html>
  );
}
