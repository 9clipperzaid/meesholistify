import { CropperPage } from '@/components/CropperPage';
import { JsonLd, pageMetadata, toolJsonLd } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Meesho Label Crop Tool – Free Meesho Shipping Label Cropper',
  description:
    'Free Meesho label crop tool. Crop Meesho shipping labels for 4x6 thermal or A4 printers, sort by SKU or courier, and get a picklist. No signup, files never leave your device.',
  path: '/cropper/meesho/',
});

export default function Home() {
  return (
    <>
      <JsonLd data={toolJsonLd('meesho')} />
      <CropperPage platformId="meesho" />
    </>
  );
}
