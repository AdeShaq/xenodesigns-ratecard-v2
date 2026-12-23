import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import type { SiteContent } from '../data/site';
import { fetchContent, parseContent, saveContent, watchContent, type Content } from './content';
import { currencyFor, fetchCountry, guessCountry, isCountry } from './country';
import { extraIn, format, priceIn, type Currency } from './money';
import { computeTotals, type Totals } from './pricing';
import { KEYS, readJSON, writeJSON } from './storage';
import type { Category, OrderLine, Price, Service, ServiceOption } from './types';

type Action =
  | { type: 'qty'; serviceId: string; quantity: number }
  | { type: 'toggleOption'; serviceId: string; optionId: string }
  | { type: 'note'; serviceId: string; note: string }
  | { type: 'agreed'; serviceId: string; currency: Currency; value: number | undefined }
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
      next = { ...cur, agreed: { ...cur.agreed, [a.currency]: a.value } };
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

/** 'live' = showing what's in the database; 'offline' = last known copy. */
type Sync = 'loading' | 'live' | 'offline';

interface Ctx {
  catalog: Category[];
  /** Including hidden services. For the admin only. */
  fullCatalog: Category[];
  site: SiteContent;
  sync: Sync;
  refresh: () => Promise<void>;
  /** Saves to the database, then shows it here; other open pages update over realtime. */
  save: <K extends keyof Content>(id: K, value: Content[K]) => Promise<void>;
  currency: Currency;
  /** Where the client is based. Decides the price list. */
  country: string | null;
  setCountry: (c: string) => void;
  /** Where they are connecting from, sent along so the studio can spot a mismatch. */
  seenCountry: string | null;
  located: boolean;
  /** Quote mode only. */
  setQuoteCurrency: (c: Currency) => void;
  /** Formats an amount in the visitor's currency. */
  money: (n: number) => string;
  priceOf: (s: Service) => Price;
  extraOf: (o: ServiceOption) => Price;
  order: OrderLine[];
  dispatch: React.Dispatch<Action>;
  totals: Totals;
  quoteMode: boolean;
  setQuoteMode: (v: boolean) => void;
  lineFor: (serviceId: string) => OrderLine | undefined;
}

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  // Start from the last copy this browser saw, so returning visitors never see old prices flash.
  const [content, setContent] = useState<Content>(() => parseContent(readJSON(KEYS.content, {})));
  const [sync, setSync] = useState<Sync>('loading');
  const { site } = content;
  /** What visitors see: hidden services and empty sections removed. */
  const catalog = useMemo(() => content.catalog
    .map(c => ({ ...c, services: c.services.filter(s => !s.hidden) }))
    .filter(c => c.services.length > 0), [content.catalog]);
  const latest = useRef(0);
  const current = useRef(content);
  current.current = content;

  useEffect(() => writeJSON(KEYS.content, content), [content]);

  const refresh = useCallback(async () => {
    const call = ++latest.current;
    try {
      const next = await fetchContent();
      if (call !== latest.current) return; // a newer request is on its way
      setContent(cur => (JSON.stringify(cur) === JSON.stringify(next) ? cur : next));
      setSync('live');
    } catch {
      if (call === latest.current) setSync('offline');
    }
  }, []);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    void refresh();
    watchContent(() => void refresh()).then(s => { if (gone) s(); else stop = s; }).catch(() => {});
    // Phones drop sockets while asleep; catch up when the page comes back.
    const onVisible = () => { if (document.visibilityState === 'visible') void refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { gone = true; stop?.(); document.removeEventListener('visibilitychange', onVisible); };
  }, [refresh]);

  const save = useCallback<Ctx['save']>(async (id, value) => {
    await saveContent(id, value, current.current[id]);
    latest.current++; // ignore any read that started before this save
    setContent(cur => ({ ...cur, [id]: value }));
  }, []);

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

  // What the client told us wins, then where they connect from, then the device's time zone.
  const [chosen, setChosen] = useState<string | null>(() => {
    const saved = readJSON<unknown>(KEYS.country, null);
    return isCountry(saved) ? saved : null;
  });
  const [seenCountry, setSeen] = useState<string | null>(null);
  const [located, setLocated] = useState(false);
  useEffect(() => { void fetchCountry().then(c => { setSeen(c); setLocated(true); }); }, []);
  const setCountry = useCallback((c: string) => { setChosen(c); writeJSON(KEYS.country, c); }, []);
  const country = chosen ?? seenCountry ?? guessCountry();
  // Only the studio, building a quote, picks a list by hand.
  const [quoteCurrency, setQuoteCurrency] = useState<Currency>('NGN');
  const currency = quoteMode ? quoteCurrency : currencyFor(country ?? '');
  const money = useCallback((n: number) => format(n, currency), [currency]);

  const totals = useMemo(() => computeTotals(order, catalog, quoteMode, currency, site.ngnPerUsd), [order, catalog, quoteMode, currency, site.ngnPerUsd]);
  const lineFor = useCallback((id: string) => order.find(l => l.serviceId === id), [order]);

  const value: Ctx = {
    catalog,
    fullCatalog: content.catalog,
    site,
    sync,
    refresh,
    save,
    currency,
    country,
    setCountry,
    seenCountry,
    located,
    setQuoteCurrency,
    money,
    priceOf: s => priceIn(s, currency, site.ngnPerUsd),
    extraOf: o => extraIn(o, currency, site.ngnPerUsd),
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

