import Link from 'next/link';
import { InfoPage } from '@/components/InfoPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Pricing',
  description: `${siteConfig.name} is free for now: every tool, unlimited labels, no watermark.`,
  path: '/pricing/',
});

export default function Page() {
  return (
    <InfoPage title="Pricing">
      <p className="text-5xl font-extrabold text-accent">₹0</p>
      <p>
        <strong>Free for now.</strong> Every tool, unlimited labels and no watermark.
      </p>
      <ul className="list-disc space-y-1 pl-5">
        <li>Label croppers and the price and GST calculators work without an account.</li>
        <li>Create a free account to save your templates, products and P&amp;L and open them on any device.</li>
      </ul>
      <p>If we add paid plans later, we will tell you before anything changes, and you will never be charged without agreeing first.</p>
      <p>
        <Link href="/signup/">Create a free account →</Link>
      </p>
    </InfoPage>
  );
}
