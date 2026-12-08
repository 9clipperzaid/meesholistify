import { PublicCalc } from '@/components/desk/PublicCalc';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'GST Calculator for Online Sellers – Monthly GST Estimate',
  description:
    'Estimate the GST you will pay each month: output GST on marketplace sales minus input tax credit on purchases. Free, for Indian online sellers.',
  path: '/tools/gst-calculator/',
});

export default function Page() {
  return <PublicCalc kind="gst" />;
}
