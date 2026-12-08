import type { Metadata } from 'next';
import { platforms, type PlatformId } from '@/config/platforms';
import { siteConfig } from '@/config/site';
import en from '@/i18n/en';

const fill = (s: string, p: string) => s.replace(/\{p\}/g, p);

export function pageMetadata(opts: { title: string; description: string; path: string; noindex?: boolean }): Metadata {
  const url = `${siteConfig.url}${opts.path}`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      siteName: siteConfig.name,
      locale: 'en_IN',
      type: 'website',
      images: [{ url: `${siteConfig.url}/og.png`, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: { card: 'summary_large_image', title: opts.title, description: opts.description },
  };
}

/** SoftwareApplication + FAQPage structured data for a tool page. */
export function toolJsonLd(id: PlatformId) {
  const cfg = platforms[id];
  const url = `${siteConfig.url}${cfg.route}`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: `${cfg.name} Shipping Label Cropper`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any (web browser)',
      url,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      description: fill(en.hero.subtitle, cfg.name),
      publisher: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: en.faq.items.map((f) => ({
        '@type': 'Question',
        name: fill(f.q, cfg.name),
        acceptedAnswer: { '@type': 'Answer', text: fill(f.a, cfg.name) },
      })),
    },
  ];
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
