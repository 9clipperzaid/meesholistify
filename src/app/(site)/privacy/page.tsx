import { InfoPage } from '@/components/InfoPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ title: 'Privacy Policy', description: `How ${siteConfig.name} handles your data.`, path: '/privacy/' });

export default function Page() {
  return (
    <InfoPage title="Privacy Policy">
      <p>Last updated: {new Date().getFullYear()}. Template text: review it before you publish.</p>
      <h2>Your label files stay on your device</h2>
      <p>
        PDFs you add to {siteConfig.name} are read and cropped inside your web browser. They are not uploaded to our
        servers or to anyone else. Customer names, addresses and order details in your labels never leave your device.
      </p>
      <h2>What we store</h2>
      <p>
        Your browser stores a few settings locally (language, dark mode, output options and your manual crop box) so the
        tool remembers them next time.
      </p>
      <h2>Your account</h2>
      <p>
        When you create an account we store your email address and a securely hashed password. What you enter in the
        dashboard (templates, products, prices, monthly P&amp;L and GST figures) is saved to your account so you can sign
        in from any device. Each account can only read its own data. Our database is hosted by Supabase.
      </p>
      <p>
        If you use the free calculators without signing in, your figures are saved only in this browser on this device.
      </p>
      <p>
        To delete your account and all its data, email <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a> from
        the address you signed up with.
      </p>
      <h2>Analytics</h2>
      <p>If we add privacy-friendly visit statistics, they will never include the contents of your files.</p>
      <h2>Contact</h2>
      <p>
        Questions? Email <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.
      </p>
    </InfoPage>
  );
}
