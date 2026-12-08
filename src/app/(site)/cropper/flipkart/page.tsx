import { CropperPage } from '@/components/CropperPage';
import { JsonLd, pageMetadata, toolJsonLd } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Flipkart Label Cropper – Free Shipping Label Crop Tool',
  description: 'Crop Flipkart shipping labels for thermal or A4 printers, free and in your browser.',
  path: '/cropper/flipkart/',
});

export default function Page() {
  return (
    <>
      <JsonLd data={toolJsonLd('flipkart')} />
      <CropperPage platformId="flipkart" />
    </>
  );
}
