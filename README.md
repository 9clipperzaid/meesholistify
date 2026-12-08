# Listing Desk

A free toolkit for Indian marketplace sellers (Meesho, Flipkart, Amazon). Everything runs in the browser:
no server, no signup, and sellers' data stays on their device.

**Stack:** Next.js 15 (App Router, static export) · TypeScript · Tailwind CSS · pdf.js (reads the page text) · pdf-lib (builds the output PDF in a Web Worker).

## Pages

| Path | What it is |
|---|---|
| `/` | Toolkit homepage: hero, problems → fixes, how it works, platforms, tool grid, call to action |
| `/dashboard/` | Seller dashboard: overview with KPIs, profit chart and getting-started checklist |
| `/dashboard/templates/` | Listing templates with one-click copy for every field |
| `/dashboard/products/` | SKUs, cost, price, margin, stock (low-stock warning under 10) |
| `/dashboard/price/` | Price calculator (GST, commission, TCS, TDS, returns) |
| `/dashboard/pnl/` | Monthly P&L with bar chart |
| `/dashboard/gst/` | GST estimate (output GST minus input credit) |
| `/cropper/meesho/` | Meesho shipping label cropper |
| `/cropper/flipkart/`, `/cropper/amazon/` | Same cropper, beta (crop not calibrated yet) |
| `/tools/price-calculator/`, `/tools/gst-calculator/` | The dashboard calculators as free public pages, for Google traffic |
| `/pricing/`, `/about/`, `/contact/`, `/privacy/`, `/terms/`, `/refund/`, `/signin/`, `/tools/thank-you-card/` | Info and placeholder pages |

### Accounts and saved data (Supabase)

Users sign up and sign in with email + password (`/signup`, `/signin`, `/forgot-password`, `/reset-password`).
Each user's dashboard data is stored as one JSON row in the `desk_data` table, protected by row-level security
so a user can only read and write their own row. Every new user gets a `profiles` row with `plan = 'free'`, ready
for paid plans later. Everything is free for now.

- **Signed in:** the dashboard loads and saves the user's own data (saved about 1 second after each change).
- **Signed out:** `/dashboard` sends the visitor to sign in. The public calculators still work and save in the browser.
- **First sign-in:** anything the user had already typed into the public calculators in that browser is copied into their account.
- **Keys not set yet:** the site runs in browser-only mode (no login, data in `localStorage`) and shows a notice.

The sample data and the "low stock" threshold are in `src/lib/desk/store.tsx`. The calculations are in `src/lib/desk/calc.ts`.

#### Set up the backend (about 10 minutes, free)

1. Create a free account at [supabase.com](https://supabase.com) and click **New project**. Choose the **Mumbai (ap-south-1)** region, which is closest to Indian users.
2. Open **SQL Editor → New query**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
3. Open **Project Settings → API**. Copy `.env.example` to `.env.local` and paste in the **Project URL** and the **anon public** key.
   Then stop and restart `npm run dev`.
4. Open **Authentication → URL Configuration**:
   - **Site URL:** your live domain, e.g. `https://www.yourdomain.com`
   - **Redirect URLs:** add `http://localhost:3000/**`, `http://localhost:3001/**` and `https://www.yourdomain.com/**`
5. Open **Authentication → Providers → Email**: keep it enabled and leave **Confirm email** on, so people must confirm their address.
6. **Emails:** Supabase's built-in email sender is for testing only and sends very few emails per hour. Before launch, go to
   **Authentication → Emails → SMTP settings** and connect a real email service (for example Resend, Brevo or Amazon SES).
   You can also edit the confirm and reset email text there, including in Hindi.
7. **Vercel:** add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under **Project → Settings → Environment Variables**, then redeploy.

The anon key is meant to be public, because the row-level security rules protect the data. **Never** put the
`service_role` key in this project or in Vercel's environment variables. It bypasses all security.

To see your users: Supabase → **Authentication → Users**. To delete one, delete them there; their data is deleted with them.

## Label cropper features

- Crop to label only, or keep the invoice (as a separate page or the full original page)
- Output for a 4×6 thermal printer (one label per page, auto-rotated to print as large as possible), A4 (2×2 grid with dashed cut lines), or A4 sticker sheets with 10 labels (2 columns × 5 rows, 99.1 × 57 mm each)
- Sort by original order, SKU (then courier) or courier (then SKU). Pages that can't be read go last under "Unknown"
- Several PDFs at once, merged in the order added
- Live thumbnail preview plus a summary (total, count per SKU, count per courier)
- Manual crop adjuster: drag a box on page 1 and apply it to every page. Saved in `localStorage`
- Picklist (SKU, size, quantity) as CSV or PDF
- Hindi/English toggle and dark mode
- Friendly errors for non-PDF, password-protected, empty and damaged files
- SEO: title/description, Open Graph, canonical URLs, SoftwareApplication + FAQPage JSON-LD, sitemap, robots

## Run it locally

You need Node.js 18.18 or newer.

```bash
npm install      # also copies the pdf.js worker into /public
npm run dev      # http://localhost:3000
```

Production build (static files go to `out/`):

```bash
npm run build
npm start        # serves out/ locally to check the build
```

## Put in your brand details

Edit **`src/config/site.ts`**: name, domain (`url`), accent colour, support email, WhatsApp number, community link and city.
These are currently placeholders (`example.com`, `99999 99999`, `Your City`). Replace them before you go live.

- Copy text (English and Hindi): `src/i18n/en.ts` and `src/i18n/hi.ts`
- Logo: `src/components/layout/Logo.tsx` (inline SVG) and the favicon `src/app/icon.svg`
- Social share image: `public/og.png` (1200×630)
- Legal pages (`src/app/privacy`, `terms`, `refund`) are short templates. Have them checked before launch.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. On [vercel.com](https://vercel.com) choose **Add New → Project** and import the repository.
3. Keep the defaults (Framework: Next.js, build command `npm run build`). Vercel detects the static export by itself.
4. Click **Deploy**. Then add your domain under **Settings → Domains**, and set the same domain as `url` in `src/config/site.ts`.

Because the site is a plain static export (`out/`), it also works on Netlify, Cloudflare Pages or any static host.

## Adjust the crop coordinates

All crop settings live in **`src/config/platforms.ts`**, under `platforms.meesho.crop`.
Values are fractions of the page, measured from the **top-left** corner:

| Setting | Meaning |
|---|---|
| `top` | Top edge of the label (0 = top of the page) |
| `left`, `right` | Left and right edges of the label (0 = left side, 1 = right side) |
| `fallbackBottom` | Bottom edge, used only when no "TAX INVOICE" text is found on a page |
| `markerGapPt` | Space kept above the "TAX INVOICE" text, in PDF points (72 pt = 1 inch) |
| `autoRotate` | Rotate a label 90° when it prints larger that way |

How the bottom edge is found: the tool reads the page text with pdf.js, finds the topmost line matching
`invoiceMarkers` (by default "Tax Invoice" or "Bill of Supply") and puts the label's bottom edge just above it.
After processing, the tool shows how many pages were cropped this way and how many used `fallbackBottom`.

**Easiest way to calibrate:** load a real label PDF, open **Adjust crop**, drag the box until it fits the label exactly,
and read the Top/Left/Width/Height % fields. Then put them in the config:
`top = Top% / 100`, `left = Left% / 100`, `right = (Left% + Width%) / 100`, and `fallbackBottom = (Top% + Height%) / 100`.

Output page sizes are in `outputSizes` in the same file. The 10-per-A4 sticker sheet layout is `outputSizes.grids.a4x10`: if your sticker sheets are a different brand, measure the side margin, top margin and the gap between columns in mm and change `marginX`, `marginY` and `gapX` there. Print a test page on plain paper and hold it against a sticker sheet up to the light to check alignment.

SKU, size and quantity come from the product table: the tool finds the header cells (`table.sku`, `table.size`,
`table.qty`) and reads the rows below them. Courier names are matched with the `couriers` list. Add a courier
by adding `{ name: 'New Courier', match: /new\s*courier/i }`.

## Clone the tool for Flipkart, Amazon or another marketplace

1. Add or edit an entry in `platforms` in `src/config/platforms.ts` (markers, table headers, order-ID pattern, crop ratios).
2. Create a route like `src/app/cropper/flipkart/page.tsx` that renders `<CropperPage platformId="flipkart" />`.

Flipkart and Amazon are already wired up at `/cropper/flipkart` and `/cropper/amazon`. Their crop is **not calibrated yet**,
so the page shows a beta notice. Calibrate with real PDFs, then remove `beta: true`.

## Project structure

```
src/
  app/(site)/              public website pages (header + footer layout)
  app/dashboard/           seller dashboard pages (sidebar layout)
  components/home/         homepage sections
  components/desk/         dashboard screens (overview, templates, products, calculators, P&L)
  lib/desk/                dashboard data store (localStorage) and calculations
  config/site.ts           brand settings
  config/platforms.ts      per-marketplace parsing + crop settings
  lib/pdf/parse.ts         pdf.js text reading: label edge, SKU, courier, order ID
  lib/pdf/sort.ts          sorting and counts
  lib/pdf/build.ts         plans the output and talks to the worker
  lib/pdf/render.ts        thumbnail rendering
  workers/build.worker.ts  pdf-lib: crop, scale, lay out, save (runs off the main thread)
  lib/picklist.ts          picklist CSV/PDF
  components/tool/         the tool card (dropzone, pills, preview, summary, crop adjuster)
  components/sections/     landing-page sections
  i18n/                    English and Hindi text
scripts/
  copy-pdf-worker.mjs      copies the pdf.js worker into public/
  make-sample.mjs          makes a fake label PDF for testing
  engine-test.mts          Node smoke test of the PDF engine
```

## Performance notes

- pdf.js loads only when a file is added, so the first page load stays small.
- Text extraction runs in pdf.js's own Web Worker, and the output PDF is built with pdf-lib in `build.worker.ts`. A progress bar shows both steps.
- Previews render 12 at a time ("Show more" loads the next 12).

## Testing the PDF engine

```bash
node scripts/make-sample.mjs sample.pdf 7
npx tsx --tsconfig tsconfig.json scripts/engine-test.mts sample.pdf test-output
```

The sample uses invented data and a layout modelled loosely on a label + invoice page. **Always test with a few real
Meesho label PDFs** before launch, and tune `platforms.ts` if needed.

## Note on marketplace names

Meesho, Flipkart and Amazon are trademarks of their owners. Using their names to describe what the tools work with is
normal, but do not use their logos or brand colours. The footer carries an "independent, not affiliated" notice (`siteConfig.disclaimer`).

## Chrome extension (Meesho listing autofill)

The `extension/` folder is a Chrome extension that signs in with the same Listing Desk account as the website.

- **Save:** on a filled Meesho listing form, click **Save** in the extension. The whole form is saved, field by field by label, as a template in the user's account (`templates` table).
  The extension also works out the website fields (product name, price, MRP, GST, HSN, weight, colour…), so the template is readable in the dashboard.
- **Fill:** on an empty listing form, click **Fill**. It fills the saved form exactly, then fills the website fields by matching labels (website values win).
  Templates created in the dashboard (with no saved form) are filled this way too.
- **Sync:** the website and the extension read and write the same `templates` rows. The dashboard reloads templates when you switch back to its tab.

Label matching rules are in `extension/fieldmap.js`. If Meesho renames a label, add the new wording there.
Photos, category pickers and custom searchable drop-downs are not filled. The extension never submits the form.

### Set it up

1. Finish the Supabase setup above. If you ran `supabase/schema.sql` before the extension existed, run it again: it adds the `templates` table and is safe to re-run.
2. Run `npm run extension` (or `npm run extension -- --site https://www.yourdomain.com` for the live site).
   This copies your Supabase URL and anon key from `.env.local` into `extension/config.js`.
3. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and choose the `extension` folder.
   After any change to the extension's files, click the reload icon on its card.

To publish on the Chrome Web Store: zip the contents of `extension/`, add a privacy policy URL (`/privacy/`), screenshots and a description,
and pay the one-time developer fee. The store reviews it before it goes live.
