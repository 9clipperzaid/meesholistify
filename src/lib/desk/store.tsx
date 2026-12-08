'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { backendEnabled } from '@/lib/supabase';
import { fetchTemplates, loadCloud, saveCloud, snapshotOf, type Snapshot } from './cloud';
import type { GstInputs, PnlRow, PriceInputs } from './calc';

export const TEMPLATE_FIELDS = [
  'title',
  'category',
  'price',
  'mrp',
  'gst',
  'hsn',
  'weight',
  'pack',
  'color',
  'sizes',
  'material',
  'origin',
  'mfr',
  'desc',
] as const;
export type TemplateField = (typeof TEMPLATE_FIELDS)[number];
/** Fields that take the full width; `desc` is a multi-line box. */
export const WIDE_FIELDS: TemplateField[] = ['title', 'category', 'mfr', 'desc'];

/** One form field saved by the Chrome extension, matched again by its label. */
export interface CapturedField {
  key: string;
  kind: string;
  value: string | boolean;
}

export interface Template {
  id: string;
  name: string;
  uses: number;
  f: Partial<Record<TemplateField, string>>;
  /** The full listing form as saved from the marketplace by the Chrome extension. */
  captured?: CapturedField[];
  /** Page the form was saved from. */
  url?: string;
  /** Last change, milliseconds since 1970 (set by the database). */
  updatedAt?: number;
}

export interface Product {
  sku: string;
  name: string;
  cost: number;
  price: number;
  stock: number;
}

export interface DeskState {
  /** True while the sample data is still in place. */
  sample: boolean;
  calcUsed?: boolean;
  templates: Template[];
  products: Product[];
  pnl: PnlRow[];
  calc: PriceInputs;
  gstIn: GstInputs;
}

export const LOW_STOCK = 10;
const STORAGE_KEY = 'ld:desk';

/** Sample data shown on first visit, so the dashboard isn't empty. */
export const sampleState: DeskState = {
  sample: true,
  templates: [
    {
      id: 't1',
      name: 'Cotton kurti - pack of 1',
      uses: 11,
      f: {
        title: "Women's Printed Cotton Straight Kurti",
        category: 'Women Ethnic > Kurtis',
        price: '349',
        mrp: '999',
        gst: '5',
        hsn: '6204',
        weight: '250',
        color: 'Blue',
        sizes: 'S, M, L, XL, XXL',
        material: 'Cotton',
        pack: '1',
        origin: 'India',
        mfr: '',
        desc: 'Soft cotton straight kurti with all-over print. Breathable, easy to wash, ideal for daily and office wear.',
      },
    },
    {
      id: 't2',
      name: 'Microfibre mop',
      uses: 7,
      f: {
        title: '360° Spin Microfibre Floor Mop',
        category: 'Home & Kitchen > Cleaning Supplies',
        price: '299',
        mrp: '799',
        gst: '18',
        hsn: '9603',
        weight: '900',
        color: 'Grey',
        sizes: 'Free size',
        material: 'Plastic, microfibre',
        pack: '1',
        origin: 'India',
        mfr: '',
        desc: 'Rotating mop with a reusable microfibre head for wet and dry cleaning.',
      },
    },
  ],
  products: [
    { sku: 'KRT-BL-01', name: 'Blue cotton kurti', cost: 180, price: 349, stock: 42 },
    { sku: 'MOP-360', name: 'Spin mop', cost: 165, price: 299, stock: 6 },
  ],
  pnl: [
    { m: '2026-08', o: 120, s: 34200, c: 21600, p: 1200, a: 1500, r: 1800 },
    { m: '2026-09', o: 150, s: 43100, c: 27000, p: 1500, a: 2200, r: 2400 },
    { m: '2026-10', o: 210, s: 61800, c: 37800, p: 2100, a: 3500, r: 4100 },
    { m: '2026-11', o: 185, s: 53000, c: 33300, p: 1850, a: 2600, r: 3900 },
  ],
  calc: { cost: 180, pack: 12, ship: 0, comm: 0, gst: 5, tcs: 0.5, tds: 0.1, ret: 15, retLoss: 60, profit: 60 },
  gstIn: { sales: 53000, rate: 5, purch: 33300, prate: 5 },
};

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface DeskCtx {
  state: DeskState;
  /** Mutate a copy of the state; it is saved automatically. */
  update: (fn: (draft: DeskState) => void) => void;
  saved: SaveStatus;
  /** 'cloud' = saved to the signed-in user's account, 'local' = this browser only. */
  mode: 'local' | 'cloud';
  /** False while the data is loading. */
  ready: boolean;
  /** True when the user's saved data could not be loaded; saving is paused so nothing is overwritten. */
  loadFailed: boolean;
}

const Ctx = createContext<DeskCtx | null>(null);

function readLocal(): DeskState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...sampleState, ...(JSON.parse(raw) as DeskState) } : null;
  } catch {
    return null;
  }
}

/** Templates as last saved to the account; shared by all DeskProviders so saves never repeat. */
let cloudSnapshot: Snapshot = new Map();

async function writeData(mode: 'local' | 'cloud', owner: string, data: DeskState) {
  if (mode === 'local') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return;
  }
  cloudSnapshot = await saveCloud(owner, data, cloudSnapshot);
}

/**
 * Holds the dashboard data.
 * - Signed in (and Supabase configured): loads and saves the user's own row in `desk_data`.
 * - Signed out, or no backend: uses localStorage in this browser.
 */
export function DeskProvider({ children }: { children: ReactNode }) {
  const { ready: authReady, user } = useAuth();
  const mode: 'local' | 'cloud' = backendEnabled && user ? 'cloud' : 'local';
  const owner = mode === 'cloud' ? user!.id : 'local';

  const [state, setState] = useState<DeskState>(sampleState);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<SaveStatus>('idle');
  const [loadFailed, setLoadFailed] = useState(false);
  const dirty = useRef(false);
  /** Whose data is currently loaded. Saving is blocked until a load succeeds, so a failed load never overwrites real data. */
  const loadedFor = useRef<string | null>(null);
  const pending = useRef<{ mode: 'local' | 'cloud'; owner: string; data: DeskState } | null>(null);

  // Load whenever the signed-in user changes.
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    setReady(false);
    dirty.current = false;
    loadedFor.current = null;

    (async () => {
      const local = readLocal();
      let next: DeskState = local ?? sampleState;
      if (mode === 'cloud') {
        const loaded = await loadCloud(owner, local, sampleState);
        next = loaded.state;
        cloudSnapshot = loaded.saved;
      }
      if (cancelled) return;
      setState(next);
      loadedFor.current = owner;
      setSaved('idle');
      setLoadFailed(false);
      setReady(true);
    })().catch(() => {
      if (cancelled) return;
      setLoadFailed(true);
      setReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, [authReady, mode, owner]);

  // Save shortly after each change.
  useEffect(() => {
    if (!dirty.current || loadedFor.current !== owner) return;
    pending.current = { mode, owner, data: state };
    setSaved('saving');
    const id = setTimeout(
      () => {
        const job = pending.current;
        pending.current = null;
        if (!job) return;
        writeData(job.mode, job.owner, job.data)
          .then(() => setSaved('saved'))
          .catch(() => setSaved('error'));
      },
      mode === 'cloud' ? 800 : 300,
    );
    return () => clearTimeout(id);
  }, [state, mode, owner]);

  // Don't lose the last edit when leaving the dashboard or closing the tab.
  useEffect(() => {
    const flush = () => {
      const job = pending.current;
      pending.current = null;
      if (job) void writeData(job.mode, job.owner, job.data).catch(() => undefined);
    };
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, []);

  // Pick up templates saved by the Chrome extension when the user comes back to this tab.
  useEffect(() => {
    if (mode !== 'cloud') return;
    const refresh = () => {
      if (document.visibilityState !== 'visible' || pending.current || loadedFor.current !== owner) return;
      fetchTemplates(owner)
        .then((remote) => {
          if (pending.current || loadedFor.current !== owner) return;
          cloudSnapshot = snapshotOf(remote);
          setState((s) => ({ ...s, templates: remote }));
        })
        .catch(() => undefined);
    };
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [mode, owner]);

  const update = useCallback((fn: (draft: DeskState) => void) => {
    dirty.current = true;
    setState((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });
  }, []);

  return <Ctx.Provider value={{ state, update, saved, mode, ready, loadFailed }}>{children}</Ctx.Provider>;
}

export function useDesk() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useDesk must be used inside <DeskProvider>');
  return ctx;
}
