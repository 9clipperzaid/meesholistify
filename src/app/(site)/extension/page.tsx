import Link from 'next/link';
import { InfoPage } from '@/components/InfoPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Chrome Extension – Autofill Meesho Listings',
  description: `Save Meesho listing forms as templates in your ${siteConfig.name} account and fill them again in one click with the free Chrome extension.`,
  path: '/extension/',
});

const btn = 'btn-primary inline-flex px-6 py-3 text-base !no-underline';

export default function Page() {
  const store = siteConfig.chromeStoreUrl;
  return (
    <InfoPage title="Listing Desk Chrome extension">
      <p>
        Save a filled Meesho listing form as a template, then fill the next listing in one click. Templates are saved to your{' '}
        {siteConfig.name} account, so they also appear in your <Link href="/dashboard/templates/">dashboard</Link>, and templates
        you make in the dashboard can be filled by the extension.
      </p>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        {store ? (
          <a href={store} target="_blank" rel="noopener noreferrer" className={btn}>
            Add to Chrome
          </a>
        ) : (
          <a href={siteConfig.extensionZip} download className={btn}>
            Download extension (ZIP)
          </a>
        )}
        <span className="text-sm">Free · Chrome, Edge and Brave on a computer</span>
      </div>

      <h2 id="install" className="scroll-mt-24">
        Install
      </h2>
      {store ? (
        <ol className="list-decimal space-y-1 pl-5">
          <li>Click <strong>Add to Chrome</strong>, then <strong>Add extension</strong>.</li>
          <li>Click the puzzle icon in the toolbar and pin <strong>Listing Desk</strong>.</li>
          <li>Open the extension and sign in with the same email and password as this website.</li>
        </ol>
      ) : (
        <>
          <p>Chrome only installs extensions from a website through the Chrome Web Store. Until Listing Desk is listed there, install it like this. It takes about a minute, once.</p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Click <strong>Download extension</strong> above. Open your Downloads, right-click{' '}
              <code>listing-desk-extension.zip</code> and choose <strong>Extract All</strong>.
            </li>
            <li>
              In Chrome, type <code>chrome://extensions</code> in the address bar and press Enter.
            </li>
            <li>Turn on <strong>Developer mode</strong> (top right).</li>
            <li>
              Click <strong>Load unpacked</strong> and choose the <code>listing-desk-extension</code> folder (the one that has{' '}
              <code>manifest.json</code> inside).
            </li>
            <li>Click the puzzle icon in the toolbar and pin <strong>Listing Desk</strong>.</li>
            <li>
              Open the extension and sign in with the same email and password as this website. No account yet?{' '}
              <Link href="/signup/">Create one free</Link>.
            </li>
          </ol>
          <p className="text-sm">Keep the extracted folder: if you delete or move it, Chrome removes the extension.</p>
        </>
      )}

      <h2>Use it on Meesho</h2>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Open the Meesho Supplier Panel and fill one listing form by hand.</li>
        <li>Open the extension, type a template name and click <strong>Save</strong>.</li>
        <li>On the next empty listing form, open the extension and click <strong>Fill</strong> next to the template.</li>
        <li>Check every field, add the photos, then submit on Meesho yourself.</li>
      </ol>

      <h2>Good to know</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>Fields are matched by their label. If Meesho renames a field, it shows under &quot;Not found&quot; and you fill it by hand.</li>
        <li>Photos, category pickers and some searchable drop-downs are not filled.</li>
        <li>The extension never submits a listing for you.</li>
        <li>{siteConfig.name} is not affiliated with Meesho.</li>
      </ul>
    </InfoPage>
  );
}
