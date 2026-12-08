import { ForgotForm } from '@/components/auth/AuthForms';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ title: 'Reset your password', description: 'Reset your Listing Desk password.', path: '/forgot-password/', noindex: true });

export default function Page() {
  return <ForgotForm />;
}
