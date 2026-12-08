import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/',
    '/cropper/meesho/',
    '/cropper/flipkart/',
    '/cropper/amazon/',
    '/tools/price-calculator/',
    '/tools/gst-calculator/',
    '/extension/',
    '/pricing/',
    '/about/',
    '/contact/',
    '/privacy/',
    '/terms/',
    '/refund/',
  ];
  return paths.map((p) => ({
    url: `${siteConfig.url}${p}`,
    changeFrequency: 'weekly',
    priority: p === '/' ? 1 : p.startsWith('/cropper/meesho') || p.startsWith('/tools/') ? 0.9 : 0.6,
  }));
}
