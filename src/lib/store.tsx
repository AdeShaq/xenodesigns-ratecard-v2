import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { CATALOG_VERSION, DEFAULT_CATALOG } from '../data/catalog';
import { computeTotals, type Totals } from './pricing';
import { KEYS, readJSON, writeJSON } from './storage';
import type { Category, OrderLine } from './types';

type Action =
  | { type: 'qty'; serviceId: string; quantity: number }
  | { type: 'toggleOption'; serviceId: string; optionId: string }
  | { type: 'note'; serviceId: string; note: string }
  | { type: 'agreed'; serviceId: string; value: number | undefined }
  | { type: 'contents'; serviceId: string; value: string }
  | { type: 'clear' };

const blank = (serviceId: string): OrderLine => ({ serviceId, quantity: 0, optionIds: [], note: '' });

function reducer(state: OrderLine[], a: Action): OrderLine[] {
  if (a.type === 'clear') return [];
  const i = state.findIndex(l => l.serviceId === a.serviceId);
  const cur = i >= 0 ? state[i] : blank(a.serviceId);
  let next: OrderLine;
  switch (a.type) {
    case 'qty':
      if (a.quantity <= 0) return state.filter(l => l.serviceId !== a.serviceId);
      next = { ...cur, quantity: Math.min(99, a.quantity) };
      break;
    case 'toggleOption':
      next = {
        ...cur,
        optionIds: cur.optionIds.includes(a.optionId)
          ? cur.optionIds.filter(o => o !== a.optionId)
          : [...cur.optionIds, a.optionId],
      };
      break;
    case 'note':
      next = { ...cur, note: a.note };
      break;
    case 'agreed':
      next = { ...cur, agreedNGN: a.value };
      break;
    case 'contents':
      next = { ...cur, contents: a.value };
      break;
  }
  if (i < 0) return next.quantity > 0 ? [...state, next] : state;
  const copy = state.slice();
  copy[i] = next;
  return copy;
}

interface StoredCatalog {
  version: string;
  data: Category[];
}

interface Ctx {
  catalog: Category[];
  catalogIsCustom: boolean;
  catalogOutdated: boolean;
  saveCatalog: (c: Category[]) => void;
  resetCatalog: () => void;
  order: OrderLine[];
  dispatch: React.Dispatch<Action>;
  totals: Totals;
  quoteMode: boolean;
  setQuoteMode: (v: boolean) => void;
  lineFor: (serviceId: string) => OrderLine | undefined;
}

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<StoredCatalog | null>(() => {
    const s = readJSON<StoredCatalog | null>(KEYS.catalog, null);
    // Only accept saved catalogs in the current shape (each category has an id and layout).
    return s && Array.isArray(s.data) && s.data.every(c => c && typeof c.id === 'string' && Array.isArray(c.services)) ? s : null;
  });
  const catalog = stored?.data ?? DEFAULT_CATALOG;

  const [order, dispatch] = useReducer(reducer, undefined, () => {
    const o = readJSON<OrderLine[]>(KEYS.order, []);
    return Array.isArray(o) ? o.filter(l => l && typeof l.serviceId === 'string' && l.quantity > 0) : [];
  });
  const [quoteMode, setQuote] = useState(() => readJSON(KEYS.quote, false, sessionStorage));

  useEffect(() => writeJSON(KEYS.order, order), [order]);

  const setQuoteMode = useCallback((v: boolean) => {
    setQuote(v);
    writeJSON(KEYS.quote, v, sessionStorage);
  }, []);

  const saveCatalog = useCallback((data: Category[]) => {
    const next = { version: CATALOG_VERSION, data };
    writeJSON(KEYS.catalog, next);
    setStored(next);
  }, []);

  const resetCatalog = useCallback(() => {
    localStorage.removeItem(KEYS.catalog);
    setStored(null);
  }, []);

  const totals = useMemo(() => computeTotals(order, catalog, quoteMode), [order, catalog, quoteMode]);
  const lineFor = useCallback((id: string) => order.find(l => l.serviceId === id), [order]);

  const value: Ctx = {
    catalog,
    catalogIsCustom: stored !== null,
    catalogOutdated: stored !== null && stored.version !== CATALOG_VERSION,
    saveCatalog,
    resetCatalog,
    order,
    dispatch,
    totals,
    quoteMode,
    setQuoteMode,
    lineFor,
  };
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
