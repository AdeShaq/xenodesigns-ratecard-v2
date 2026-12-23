import { DEFAULT_CATALOG } from '../data/catalog';
import { DEFAULT_SITE, type SiteContent } from '../data/site';
import { getSupabase } from './supabase';
import type { Category, Price, Service } from './types';

export interface Content {
  catalog: Category[];
  site: SiteContent;
}
export const DEFAULT_CONTENT: Content = { catalog: DEFAULT_CATALOG, site: DEFAULT_SITE };

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const isPrice = (p: unknown): p is Price => isNum(p) || (Array.isArray(p) && p.length === 2 && p.every(isNum));
const optStr = (v: unknown) => v === undefined || typeof v === 'string';

const isService = (s: any): s is Service =>
  !!s && typeof s.id === 'string' && typeof s.name === 'string' && typeof s.pitch === 'string' && isPrice(s.priceNGN) && (s.priceUSD === undefined || isPrice(s.priceUSD))
  && [s.hidden, s.featured].every(v => v === undefined || typeof v === 'boolean')
  && [s.bestFor, s.timeline, s.badge, s.unit].every(optStr)
  && (s.tier === undefined || ['bronze', 'silver', 'gold', 'diamond'].includes(s.tier))
  && (s.includes === undefined || (Array.isArray(s.includes) && s.includes.every((i: unknown) => typeof i === 'string')))
  && (s.options === undefined || (Array.isArray(s.options) && s.options.every((o: any) =>
    o && typeof o.id === 'string' && typeof o.label === 'string' && [o.priceAdjustmentNGN, o.priceAdjustmentUSD].every(p => p === undefined || isPrice(p)))));

export const isCatalog = (x: unknown): x is Category[] =>
  Array.isArray(x) && x.every((c: any) => c && typeof c.id === 'string' && typeof c.title === 'string' && typeof c.intro === 'string'
    && (c.track === undefined || c.track === 'design' || c.track === 'dev')
    && Array.isArray(c.services) && c.services.every(isService));

/** Takes `value` wherever it has the same shape as `base`; anything missing or malformed falls back. */
export function conform<T>(base: T, value: unknown): T {
  if (Array.isArray(base)) return (Array.isArray(value) ? value.map(v => conform(base[0], v)) : base) as T;
  if (base && typeof base === 'object') {
    const v = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(base).map(([k, b]) => [k, conform(b, v[k])])) as T;
  }
  return typeof value === typeof base ? (value as T) : base;
}

export const parseContent = (raw: { catalog?: unknown; site?: unknown }): Content => ({
  catalog: isCatalog(raw.catalog) ? raw.catalog : DEFAULT_CATALOG,
  site: conform(DEFAULT_SITE, raw.site),
});

const tidyPrice = (p: Price): Price => {
  if (!Array.isArray(p)) return p;
  const [a, b] = p;
  return a === b ? a : [Math.min(a, b), Math.max(a, b)];
};
const text = (s?: string) => s?.trim() || undefined;

/** Cleans up a draft before saving: orders price ranges, drops blank lines and empty optional fields. */
export const tidyCatalog = (catalog: Category[]): Category[] =>
  catalog.map(c => ({
    ...c,
    services: c.services.filter(s => s.name.trim() || s.pitch.trim()).map(s => {
      const includes = s.includes?.map(i => i.trim()).filter(Boolean);
      const options = s.options?.filter(o => o.label.trim()).map(o => ({ ...o, priceAdjustmentNGN: tidyPrice(o.priceAdjustmentNGN ?? 0), priceAdjustmentUSD: o.priceAdjustmentUSD && tidyPrice(o.priceAdjustmentUSD) }));
      const next: Service = {
        ...s,
        priceNGN: tidyPrice(s.priceNGN),
        priceUSD: s.priceUSD === undefined ? undefined : tidyPrice(s.priceUSD),
        bestFor: text(s.bestFor), timeline: text(s.timeline), badge: text(s.badge), unit: text(s.unit),
        hidden: s.hidden || undefined,
        featured: s.featured || undefined,
        includes: includes?.length ? includes : undefined,
        options: options?.length ? options : undefined,
      };
      return JSON.parse(JSON.stringify(next)) as Service; // drops undefined keys
    }),
  }));

export async function fetchContent(): Promise<Content> {
  const db = await getSupabase();
  const { data, error } = await db.from('site_content').select('id, value');
  if (error) throw error;
  return parseContent(Object.fromEntries((data ?? []).map(r => [r.id, r.value])));
}

/** Rejected by the database unless the signed-in user is the owner. */
export async function saveContent<K extends keyof Content>(id: K, value: Content[K], previous: Content[K]) {
  const db = await getSupabase();
  // Before the very first save, store what was showing, so history can bring the original back.
  const first = await db.from('site_content').upsert({ id, value: previous }, { ignoreDuplicates: true });
  if (first.error) throw first.error;
  const { error } = await db.from('site_content').upsert({ id, value });
  if (error) throw error;
}

/** Calls back whenever content changes, and after every (re)connection in case something was missed. */
export async function watchContent(onChange: () => void) {
  const db = await getSupabase();
  const channel = db
    .channel('site-content')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'site_content' }, onChange)
    .subscribe(status => { if (status === 'SUBSCRIBED') onChange(); });
  return () => { void db.removeChannel(channel); };
}
