import Link from 'next/link';
import { InfoPage } from '@/components/InfoPage';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Thank-you Card Maker for Sellers',
  description: 'Printable thank-you cards for your parcels. Coming soon.',
  path: '/tools/thank-you-card/',
  noindex: true,
});

export default function Page() {
  return (
    <InfoPage title="Thank-you card maker">
      <p>Coming soon: make printable thank-you cards to put in your parcels.</p>
      <p>
        <Link href="/#tool">Use the label cropper meanwhile →</Link>
      </p>
    </InfoPage>
  );
}
