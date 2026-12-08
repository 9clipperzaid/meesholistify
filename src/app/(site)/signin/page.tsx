import { SignInForm } from '@/components/auth/AuthForms';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ title: 'Sign in', description: 'Sign in to your Listing Desk account.', path: '/signin/', noindex: true });

export default function Page() {
  return <SignInForm />;
}
