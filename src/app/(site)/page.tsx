import { ClosingCta, HomeHero, HowItWorks, Platforms, Problems, ToolGrid } from '@/components/home/HomeSections';
import { siteConfig } from '@/config/site';
import en from '@/i18n/en';
import { JsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Listing Desk – Free Toolkit for Meesho, Flipkart & Amazon Sellers',
  description:
    'Free seller toolkit: Meesho label cropper, listing templates, price calculator with GST and commission, P&L analyser and GST estimate. No signup, data stays on your device.',
  path: '/',
});

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: siteConfig.url,
  },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: siteConfig.name,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any (web browser)',
    url: siteConfig.url,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    description: en.home.subtitle,
  },
];

export default function Home() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <HomeHero />
      <Problems />
      <HowItWorks />
      <Platforms />
      <ToolGrid />
      <ClosingCta />
    </>
  );
}
