import Link from 'next/link';
import { siteConfig } from '@/config/site';

/** Original logo: a shipping tag with a dashed crop corner. Replace with your own SVG/PNG if you have one. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" className="fill-neutral-900 dark:fill-white" />
      <path d="M9 9h10l5 5v9H9z" className="fill-white dark:fill-neutral-900" />
      <circle cx="13" cy="13" r="1.6" className="fill-accent" />
      <path d="M12 18h8M12 21h5" strokeWidth="1.6" strokeLinecap="round" className="stroke-neutral-400" />
      <path d="M6 15V6h9" fill="none" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 2.4" className="stroke-accent" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-lg font-bold tracking-tight focus-ring">
      <LogoMark />
      <span className="text-[17px] leading-none">{siteConfig.name}</span>
    </Link>
  );
}
