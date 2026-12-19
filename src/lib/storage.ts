/** JSON helpers that never throw: a corrupt value falls back instead of white-screening the app. */
export function readJSON<T>(key: string, fallback: T, store: Storage = localStorage): T {
  try {
    const raw = store.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown, store: Storage = localStorage) {
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    /* quota or private mode: not fatal */
  }
}

export const KEYS = {
  catalog: 'xeno.v2.catalog.b',
  order: 'xeno.v2.order',
  introSeen: 'xeno.v2.intro-seen',
  admin: 'xeno.v2.admin',
  quote: 'xeno.v2.quote-mode',
} as const;
