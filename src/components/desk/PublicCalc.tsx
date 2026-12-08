'use client';

import Link from 'next/link';
import { useApp } from '@/components/providers/Providers';
import { ArrowIcon } from '@/components/Icons';
import { DeskProvider } from '@/lib/desk/store';
import { GstEstimate, PriceCalculator } from './Calculators';
import { DeskUIProvider } from './ui';

/** A dashboard calculator as a free public page. Shares saved numbers with the dashboard. */
export function PublicCalc({ kind }: { kind: 'price' | 'gst' }) {
  const { t } = useApp();
  const d = kind === 'price' ? t.desk.price : t.desk.gst;
  return (
    <DeskProvider>
      <DeskUIProvider>
        <div className="mx-auto max-w-3xl px-4 pb-8 pt-12 text-center md:pt-16">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{d.title}</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-neutral-600 dark:text-neutral-400">{d.subtitle}</p>
        </div>
        <div className="mx-auto max-w-5xl px-4">
          {kind === 'price' ? <PriceCalculator showHead={false} /> : <GstEstimate showHead={false} />}
          <div className="mt-6 flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-neutral-500">{t.desk.publicNote}</p>
            <Link href="/dashboard/" className="btn-primary px-6 py-3">
              {t.home.cta} <ArrowIcon width={16} height={16} />
            </Link>
          </div>
        </div>
      </DeskUIProvider>
    </DeskProvider>
  );
}
