'use client';

/**
 * Supabase persistence for the dashboard.
 * - `desk_data`: one JSON row per user (products, P&L, calculator inputs).
 * - `templates`: one row per listing template, shared with the Chrome extension.
 *   Saving per row means the website and the extension never overwrite each other's templates.
 */
import { getSupabase } from '@/lib/supabase';
import type { CapturedField, DeskState, Template } from './store';

interface TemplateRow {
  id: string;
  user_id: string;
  name: string;
  uses: number;
  fields: Template['f'];
  captured: CapturedField[];
  source_url: string | null;
  updated_at: number;
}

/** What each template looked like when last saved (id → JSON), to save only what changed. */
export type Snapshot = Map<string, string>;

export const snapshotOf = (templates: Template[]): Snapshot =>
  new Map(templates.map((t) => [t.id, JSON.stringify({ ...t, updatedAt: undefined })]));

const toTemplate = (r: TemplateRow): Template => ({
  id: r.id,
  name: r.name,
  uses: r.uses ?? 0,
  f: r.fields ?? {},
  captured: r.captured?.length ? r.captured : undefined,
  url: r.source_url ?? undefined,
  updatedAt: Number(r.updated_at) || 0,
});

const toRow = (owner: string, t: Template, now: number): TemplateRow => ({
  id: t.id,
  user_id: owner,
  name: t.name,
  uses: t.uses || 0,
  fields: t.f,
  captured: t.captured ?? [],
  source_url: t.url ?? null,
  updated_at: now,
});

async function sb() {
  const p = getSupabase();
  if (!p) throw new Error('Supabase is not configured');
  return p;
}

export async function fetchTemplates(owner: string): Promise<Template[]> {
  const { data, error } = await (await sb()).from('templates').select('*').eq('user_id', owner).order('updated_at', { ascending: false });
  if (error) throw error;
  return (data as TemplateRow[]).map(toTemplate);
}

/** Saves the dashboard. Returns the new snapshot of saved templates. */
export async function saveCloud(owner: string, state: DeskState, last: Snapshot): Promise<Snapshot> {
  const client = await sb();
  const { templates, ...rest } = state;
  const next = snapshotOf(templates);
  const changed = templates.filter((t) => last.get(t.id) !== next.get(t.id));
  const removed = [...last.keys()].filter((id) => !next.has(id));
  const now = Date.now();

  const results = await Promise.all([
    client.from('desk_data').upsert({ user_id: owner, data: { ...rest, templates: [] }, updated_at: new Date().toISOString() }),
    changed.length ? client.from('templates').upsert(changed.map((t) => toRow(owner, t, now)), { onConflict: 'user_id,id' }) : null,
    removed.length ? client.from('templates').delete().eq('user_id', owner).in('id', removed) : null,
  ]);
  for (const r of results) if (r?.error) throw r.error;
  return next;
}

/** Loads a user's dashboard; creates it on first sign-in. */
export async function loadCloud(owner: string, local: DeskState | null, sample: DeskState): Promise<{ state: DeskState; saved: Snapshot }> {
  const client = await sb();
  const [desk, templates] = await Promise.all([
    client.from('desk_data').select('data').eq('user_id', owner).maybeSingle(),
    fetchTemplates(owner),
  ]);
  if (desk.error) throw desk.error;

  if (!desk.data?.data) {
    // First sign-in: bring over anything the user already entered in this browser.
    const start: DeskState = local && !local.sample ? local : sample;
    const merged = { ...start, templates: [...templates, ...start.templates.filter((t) => !templates.some((x) => x.id === t.id))] };
    const saved = await saveCloud(owner, merged, snapshotOf(templates));
    return { state: merged, saved };
  }

  const stored = desk.data.data as DeskState;
  let saved = snapshotOf(templates);
  let list = templates;
  // Older accounts kept templates inside desk_data: move them to the templates table once.
  if (!templates.length && stored.templates?.length) {
    list = stored.templates;
    saved = await saveCloud(owner, { ...sample, ...stored, templates: list }, new Map());
  }
  return { state: { ...sample, ...stored, templates: list }, saved };
}
