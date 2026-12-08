import { SignUpForm } from '@/components/auth/AuthForms';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Create a free account',
  description: 'Create a free Listing Desk account to save your listing templates, products and P&L.',
  path: '/signup/',
});

export default function Page() {
  return <SignUpForm />;
}
