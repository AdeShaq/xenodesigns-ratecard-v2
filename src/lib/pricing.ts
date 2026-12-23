import { extraIn, hi, lo, priceIn, type Currency } from './money';
import type { Category, OrderLine, Service } from './types';

/** Every amount is in the currency the totals were computed for. */
export interface PricedLine {
  line: OrderLine;
  service: Service;
  unit: number;
  unitMax: number;
  /** Has a client note, so the price is confirmed after consultation. */
  pending: boolean;
  total: number;
}

export interface Totals {
  lines: PricedLine[];
  total: number;
  /** Upper bound of the order when ranged services are priced at their max. */
  max: number;
  pendingCount: number;
  itemCount: number;
}

export const indexCatalog = (catalog: Category[]) => {
  const map = new Map<string, Service>();
  for (const c of catalog) for (const s of c.services) map.set(s.id, s);
  return map;
};

export function priceLine(line: OrderLine, service: Service, quoteMode: boolean, currency: Currency, rate: number): PricedLine {
  const base = priceIn(service, currency, rate);
  const extras = (service.options ?? []).filter(o => line.optionIds.includes(o.id)).map(o => extraIn(o, currency, rate));
  const agreed = quoteMode ? line.agreed?.[currency] : undefined;
  const unit = agreed ?? extras.reduce<number>((a, e) => a + lo(e), lo(base));
  // In quote mode the studio sets the price, so notes never hold the line back.
  const pending = !quoteMode && line.note.trim().length > 0;
  return {
    line,
    service,
    unit,
    unitMax: agreed ?? extras.reduce<number>((a, e) => a + hi(e), hi(base)),
    pending,
    total: pending ? 0 : unit * line.quantity,
  };
}

export function computeTotals(order: OrderLine[], catalog: Category[], quoteMode: boolean, currency: Currency, rate: number): Totals {
  const index = indexCatalog(catalog);
  const lines: PricedLine[] = [];
  for (const l of order) {
    const s = index.get(l.serviceId);
    if (s && l.quantity > 0) lines.push(priceLine(l, s, quoteMode, currency, rate));
  }
  return {
    lines,
    total: lines.reduce((a, l) => a + l.total, 0),
    max: lines.reduce((a, l) => a + (l.pending ? 0 : l.unitMax * l.line.quantity), 0),
    pendingCount: lines.filter(l => l.pending).length,
    itemCount: lines.reduce((a, l) => a + l.line.quantity, 0),
  };
}

/** Stable, human-readable invoice reference, generated once per checkout. */
export const makeInvoiceNumber = (d = new Date()) => {
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `XENO-${ymd}-${rand}`;
};
