import { CropperPage } from '@/components/CropperPage';
import { JsonLd, pageMetadata, toolJsonLd } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Amazon Label Cropper – Free Shipping Label Crop Tool',
  description: 'Crop Amazon shipping labels for thermal or A4 printers, free and in your browser.',
  path: '/cropper/amazon/',
});

export default function Page() {
  return (
    <>
      <JsonLd data={toolJsonLd('amazon')} />
      <CropperPage platformId="amazon" />
    </>
  );
}
