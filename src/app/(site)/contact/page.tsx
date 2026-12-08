import { InfoPage } from '@/components/InfoPage';
import { siteConfig, whatsappChatUrl } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ title: 'Contact', description: `Get in touch with ${siteConfig.name}.`, path: '/contact/' });

export default function Page() {
  return (
    <InfoPage title="Contact us">
      <p>Found a label that did not crop well, or want a new feature? We read every message.</p>
      <p>
        Email: <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
        <br />
        WhatsApp: <a href={whatsappChatUrl}>{siteConfig.phoneDisplay}</a>
        <br />
        City: {siteConfig.city}
      </p>
      <p>Please never send us customer data. If a label crops badly, describe it or send a screenshot with the address hidden.</p>
    </InfoPage>
  );
}
