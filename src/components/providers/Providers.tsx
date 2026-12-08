'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import en, { type Dict } from '@/i18n/en';
import hi from '@/i18n/hi';

export type Lang = 'en' | 'hi';
const dicts: Record<Lang, Dict> = { en, hi };

interface Ctx {
  lang: Lang;
  t: Dict;
  setLang: (l: Lang) => void;
  dark: boolean;
  toggleDark: () => void;
}

const AppContext = createContext<Ctx | null>(null);

/** Replaces {key} placeholders. */
export function fmt(s: string, vars: Record<string, string | number> = {}): string {
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export function Providers({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('lc:lang');
    if (saved === 'hi' || saved === 'en') setLangState(saved);
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem('lc:lang', l);
    document.documentElement.lang = l;
  }, []);

  const toggleDark = useCallback(() => {
    setDark((d) => {
      const next = !d;
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('lc:theme', next ? 'dark' : 'light');
      return next;
    });
  }, []);

  const value = useMemo(() => ({ lang, t: dicts[lang], setLang, dark, toggleDark }), [lang, setLang, dark, toggleDark]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <Providers>');
  return ctx;
}
