import { InfoPage } from '@/components/InfoPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ title: 'Refund Policy', description: `Refund policy for ${siteConfig.name}.`, path: '/refund/' });

export default function Page() {
  return (
    <InfoPage title="Refund Policy">
      <p>
        {siteConfig.name} is free, so there is nothing to refund. If we add paid plans in future, this page will explain
        how refunds work before you are ever charged.
      </p>
      <p>
        Questions? Email <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.
      </p>
    </InfoPage>
  );
}
