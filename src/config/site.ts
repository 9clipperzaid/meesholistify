/**
 * BRAND CONFIG — edit this file to change your brand everywhere.
 */
export const siteConfig = {
  name: 'Listing Desk',
  /** Production URL, no trailing slash. Used for canonical URLs, Open Graph and sitemap. */
  url: 'https://meesholistify.onrender.com',
  /** Accent colour. Keep both values in sync (hex for meta tags, "R G B" for Tailwind). */
  accentHex: '#F26B1D',
  accentRgb: '242 107 29',

  email: 'support@example.com',
  /** WhatsApp number with country code, digits only (used in wa.me links). */
  whatsappNumber: '919999999999',
  phoneDisplay: '+91 99999 99999',
  /** WhatsApp community / group invite link for the announcement bar. */
  whatsappCommunity: 'https://chat.whatsapp.com/your-invite-code',
  city: 'Your City',

  /**
   * Chrome Web Store page of the extension. Leave empty until it is published there:
   * the site then offers the extension as a ZIP download with install steps instead.
   */
  chromeStoreUrl: '',
  /** The extension ZIP the build makes from extension/ (scripts/zip-extension.mjs). */
  extensionZip: '/listing-desk-extension.zip',

  /** Shown in the footer. Keeps it clear this is an independent tool. */
  disclaimer:
    'Listing Desk is an independent tool and is not affiliated with, endorsed by or sponsored by Meesho, Flipkart or Amazon. All trademarks belong to their owners.',
} as const;

export const whatsappChatUrl = `https://wa.me/${siteConfig.whatsappNumber}`;
