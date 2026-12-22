import { hi, lo } from './money';
import type { Category, OrderLine, Service } from './types';

/** USD is always derived from naira with one rate, never typed in by hand. */
export const toUSD = (ngnAmount: number, ngnPerUsd: number) => ngnPerUsd > 0 ? Math.round((ngnAmount / ngnPerUsd) * 100) / 100 : 0;

export interface PricedLine {
  line: OrderLine;
  service: Service;
  unitNGN: number;
  unitNGNMax: number;
  unitUSD: number;
  /** Has a client note, so the price is confirmed after consultation. */
  pending: boolean;
  totalNGN: number;
  totalUSD: number;
}

export interface Totals {
  lines: PricedLine[];
  ngn: number;
  /** Upper bound of the order when ranged services are priced at their max. */
  ngnMax: number;
  usd: number;
  pendingCount: number;
  itemCount: number;
}

export const indexCatalog = (catalog: Category[]) => {
  const map = new Map<string, Service>();
  for (const c of catalog) for (const s of c.services) map.set(s.id, s);
  return map;
};

export function priceLine(line: OrderLine, service: Service, quoteMode: boolean, ngnPerUsd: number): PricedLine {
  const opts = (service.options ?? []).filter(o => line.optionIds.includes(o.id));
  let unitNGN = lo(service.priceNGN) + opts.reduce((a, o) => a + lo(o.priceAdjustmentNGN), 0);
  const unitNGNMax = hi(service.priceNGN) + opts.reduce((a, o) => a + hi(o.priceAdjustmentNGN), 0);
  if (quoteMode && line.agreedNGN !== undefined) unitNGN = line.agreedNGN;
  const unitUSD = toUSD(unitNGN, ngnPerUsd);
  // In quote mode the agency sets the price, so notes never hold the line back.
  const pending = !quoteMode && line.note.trim().length > 0;
  return {
    line,
    service,
    unitNGN,
    unitNGNMax: quoteMode && line.agreedNGN !== undefined ? unitNGN : unitNGNMax,
    unitUSD,
    pending,
    totalNGN: pending ? 0 : unitNGN * line.quantity,
    totalUSD: pending ? 0 : unitUSD * line.quantity,
  };
}

export function computeTotals(order: OrderLine[], catalog: Category[], quoteMode: boolean, ngnPerUsd: number): Totals {
  const index = indexCatalog(catalog);
  const lines: PricedLine[] = [];
  for (const l of order) {
    const s = index.get(l.serviceId);
    if (s && l.quantity > 0) lines.push(priceLine(l, s, quoteMode, ngnPerUsd));
  }
  return {
    lines,
    ngn: lines.reduce((a, l) => a + l.totalNGN, 0),
    ngnMax: lines.reduce((a, l) => a + (l.pending ? 0 : l.unitNGNMax * l.line.quantity), 0),
    usd: Math.round(lines.reduce((a, l) => a + l.totalUSD, 0) * 100) / 100,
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
