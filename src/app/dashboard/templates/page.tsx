import type { Metadata } from 'next';
import { Templates } from '@/components/desk/Templates';

export const metadata: Metadata = { title: 'Listing templates' };

export default function Page() {
  return <Templates />;
}
