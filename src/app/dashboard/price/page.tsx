import type { Metadata } from 'next';
import { PriceCalculator } from '@/components/desk/Calculators';

export const metadata: Metadata = { title: 'Price calculator' };

export default function Page() {
  return <PriceCalculator />;
}
