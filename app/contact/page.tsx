import { ContactCybernetic } from '@/components/ContactCybernetic';
import { JsonLd } from '@/components/JsonLd';
import { site } from '@/data/site';
import { publicAsset } from '@/lib/assets';
import { breadcrumbJsonLd } from '@/lib/jsonld';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Contact — start a project',
  description: `Tell us about your business and goals. Email ${site.email}, WhatsApp ${site.phoneDisplay}, or send an enquiry. We reply within one working day.`,
  path: '/contact',
});

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: 'Contact', path: '/contact' }]),
          {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: `Contact ${site.name}`,
            url: `${site.url}/contact`,
            mainEntity: { '@id': `${site.url}/#organization` },
          },
        ]}
      />
      <div className="pt-16 lg:pt-0">
        <ContactCybernetic video="/assets/contact-figure.mp4" poster={publicAsset('assets/contact-figure.webp')} headingAs="h1" />
      </div>
    </>
  );
}
