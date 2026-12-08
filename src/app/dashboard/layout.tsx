import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DeskShell } from '@/components/desk/DeskShell';

export const metadata: Metadata = {
  title: 'Seller dashboard',
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DeskShell>{children}</DeskShell>;
}
