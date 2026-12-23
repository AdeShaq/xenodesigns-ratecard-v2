import type { Price, Service, ServiceOption } from './types';

/** The two price lists: naira for clients in Nigeria, dollars for everyone else. */
export type Currency = 'NGN' | 'USD';

export const lo = (p: Price | undefined): number => (p === undefined ? 0 : Array.isArray(p) ? p[0] : p);
export const hi = (p: Price | undefined): number => (p === undefined ? 0 : Array.isArray(p) ? p[1] : p);
export const isRange = (p: Price): p is [number, number] => Array.isArray(p) && p[0] !== p[1];

const fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
export const SYMBOL: Record<Currency, string> = { NGN: '₦', USD: '$' };
export const format = (n: number, c: Currency) => `${SYMBOL[c]}${fmt.format(Math.round(n))}`;

export const priceLabel = (p: Price, money: (n: number) => string) =>
  lo(p) === 0 && hi(p) === 0 ? 'Free' : isRange(p) ? `${money(lo(p))} – ${money(hi(p))}` : money(lo(p));

/** Until a dollar price is set, work one out from naira, rounded up to the nearest 5. */
const convert = (p: Price, rate: number): Price => {
  const one = (n: number) => (rate > 0 ? Math.ceil(n / rate / 5) * 5 : 0);
  return Array.isArray(p) ? [one(p[0]), one(p[1])] : one(p);
};
export const priceIn = (s: Pick<Service, 'priceNGN' | 'priceUSD'>, c: Currency, rate: number): Price =>
  c === 'NGN' ? s.priceNGN : s.priceUSD ?? convert(s.priceNGN, rate);
export const extraIn = (o: ServiceOption, c: Currency, rate: number): Price =>
  c === 'NGN' ? o.priceAdjustmentNGN ?? 0 : o.priceAdjustmentUSD ?? convert(o.priceAdjustmentNGN ?? 0, rate);

/** First guess only; the visitor can switch. */
export const guessCurrency = (): Currency => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Africa/Lagos' ? 'NGN' : 'USD'; } catch { return 'USD'; }
};
