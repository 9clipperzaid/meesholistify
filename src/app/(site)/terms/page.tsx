import { InfoPage } from '@/components/InfoPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ title: 'Terms of Use', description: `Terms for using ${siteConfig.name}.`, path: '/terms/' });

export default function Page() {
  return (
    <InfoPage title="Terms of Use">
      <p>Template text: review it before you publish.</p>
      <h2>Free tool, provided as is</h2>
      <p>
        {siteConfig.name} is free to use. We work to keep the crop accurate, but please check the preview before printing.
        We are not responsible for misprinted labels, courier rejections or shipping delays.
      </p>
      <h2>Independent service</h2>
      <p>{siteConfig.disclaimer}</p>
      <h2>Fair use</h2>
      <p>Do not try to disrupt the website or use it for anything unlawful.</p>
    </InfoPage>
  );
}
