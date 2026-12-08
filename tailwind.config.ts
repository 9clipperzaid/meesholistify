import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // The accent colour comes from src/config/site.ts (set as a CSS variable in layout.tsx).
        accent: 'rgb(var(--accent) / <alpha-value>)',
        canvas: '#F5F5F3',
      },
      fontFamily: {
        sans: ['var(--font-bricolage)', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: '20px' },
      boxShadow: {
        soft: '0 1px 2px rgba(16,16,16,0.04), 0 8px 24px rgba(16,16,16,0.06)',
      },
    },
  },
  plugins: [],
} satisfies Config;
