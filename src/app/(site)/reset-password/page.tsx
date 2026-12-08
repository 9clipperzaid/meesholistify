import { ResetForm } from '@/components/auth/AuthForms';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ title: 'Set a new password', description: 'Set a new password for Listing Desk.', path: '/reset-password/', noindex: true });

export default function Page() {
  return <ResetForm />;
}
