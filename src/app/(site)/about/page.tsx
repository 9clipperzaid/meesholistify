import { InfoPage } from '@/components/InfoPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ title: 'About', description: `About ${siteConfig.name}.`, path: '/about/' });

export default function Page() {
  return (
    <InfoPage title={`About ${siteConfig.name}`}>
      <p>
        We build small, free tools for Indian online sellers. Our label cropper started with one problem: printing a full
        A4 page for every parcel wastes paper, ink and time.
      </p>
      <p>Everything runs in your browser, so the tool is fast and your customers&apos; details stay private.</p>
      <p>Made in {siteConfig.city}.</p>
    </InfoPage>
  );
}
