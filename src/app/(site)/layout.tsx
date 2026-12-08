import type { ReactNode } from 'react';
import { AnnouncementBar, Header } from '@/components/layout/Header';
import { Footer, WhatsAppFab } from '@/components/layout/Footer';

/** Layout for the public website (everything except the dashboard). */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}
