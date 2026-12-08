import type { Metadata } from 'next';
import { Pnl } from '@/components/desk/Pnl';

export const metadata: Metadata = { title: 'P&L analyser' };

export default function Page() {
  return <Pnl />;
}
