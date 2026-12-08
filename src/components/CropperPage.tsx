'use client';

import { platforms, type PlatformId } from '@/config/platforms';
import { CropperTool } from '@/components/tool/CropperTool';
import { Benefits, Faq, Features, Hero, MoreTools, PrinterCompare, WhyUse } from '@/components/sections/Sections';

/** One full tool page. Reuse it for any marketplace: <CropperPage platformId="flipkart" /> */
export function CropperPage({ platformId }: { platformId: PlatformId }) {
  const cfg = platforms[platformId];
  return (
    <>
      <section aria-label="Tool">
        <Hero cfg={cfg} />
        <div className="mx-auto max-w-4xl px-4">
          <CropperTool cfg={cfg} />
        </div>
      </section>
      <WhyUse />
      <Benefits cfg={cfg} />
      <Features />
      <PrinterCompare />
      <Faq cfg={cfg} />
      <MoreTools current={platformId} />
    </>
  );
}
