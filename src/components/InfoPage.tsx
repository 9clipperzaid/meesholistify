import Link from 'next/link';
import type { ReactNode } from 'react';

/** Simple text page used for legal, contact and placeholder pages. */
export function InfoPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-extrabold tracking-tight">{title}</h1>
      <div className="card mt-8 space-y-4 p-6 leading-relaxed text-neutral-700 dark:text-neutral-300 md:p-8 [&_h2]:pt-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-neutral-900 dark:[&_h2]:text-white [&_a]:underline">
        {children}
      </div>
      <p className="mt-6 text-sm">
        <Link href="/" className="rounded underline focus-ring">
          ← Back to home
        </Link>
      </p>
    </div>
  );
}
