import type { Price } from './types';

export const lo = (p: Price | undefined): number => (p === undefined ? 0 : Array.isArray(p) ? p[0] : p);
export const hi = (p: Price | undefined): number => (p === undefined ? 0 : Array.isArray(p) ? p[1] : p);
export const isRange = (p: Price): p is [number, number] => Array.isArray(p) && p[0] !== p[1];

const ngnFmt = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 });
const usdFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 0 });

export const ngn = (n: number) => `₦${ngnFmt.format(Math.round(n))}`;
export const usd = (n: number) => `$${usdFmt.format(n)}`;

export const priceLabel = (p: Price, fmt: (n: number) => string) =>
  lo(p) === 0 && hi(p) === 0 ? 'Free' : isRange(p) ? `${fmt(lo(p))}–${fmt(hi(p))}` : fmt(lo(p));
