import type { Metadata } from 'next';
import { GstEstimate } from '@/components/desk/Calculators';

export const metadata: Metadata = { title: 'GST estimate' };

export default function Page() {
  return <GstEstimate />;
}
