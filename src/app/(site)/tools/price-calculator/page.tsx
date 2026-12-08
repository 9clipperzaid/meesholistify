import { PublicCalc } from '@/components/desk/PublicCalc';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Meesho Price Calculator – Selling Price after GST, Commission & Returns',
  description:
    'Free selling-price calculator for Meesho, Flipkart and Amazon sellers. Includes GST, commission, TCS, TDS, packing and return losses, and shows your break-even price.',
  path: '/tools/price-calculator/',
});

export default function Page() {
  return <PublicCalc kind="price" />;
}
