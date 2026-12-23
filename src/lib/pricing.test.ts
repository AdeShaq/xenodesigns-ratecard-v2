import { describe, expect, it } from 'vitest';
import { computeTotals } from './pricing';
import type { Category, OrderLine } from './types';

// Fixed prices, so editing the real ones never breaks these.
const DEFAULT_CATALOG: Category[] = [{ id: 'c', title: 'C', intro: '', services: [
  { id: 'poster', name: 'Poster', pitch: '', priceNGN: [20000, 50000] },
  { id: 'carousel-design', name: 'Slide', pitch: '', priceNGN: 15000 },
  { id: 'custom-plus', name: 'Custom', pitch: '', priceNGN: [150000, 350000], options: [{ id: 'custom-graphic-option', label: 'Graphic', priceAdjustmentNGN: [25000, 60000] }] },
] }];

const line = (serviceId: string, quantity = 1, extra: Partial<OrderLine> = {}): OrderLine => ({
  serviceId, quantity, optionIds: [], note: '', ...extra,
});

const RATE = 1539.79;

describe('computeTotals', () => {
  it('uses the low end of ranges and multiplies by quantity', () => {
    const t = computeTotals([line('poster', 2), line('carousel-design', 3)], DEFAULT_CATALOG, false, 'NGN', RATE);
    expect(t.total).toBe(20000 * 2 + 15000 * 3);
    expect(t.max).toBe(50000 * 2 + 15000 * 3);
    expect(t.itemCount).toBe(5);
  });

  it('adds option adjustments', () => {
    const t = computeTotals([line('custom-plus', 1, { optionIds: ['custom-graphic-option'] })], DEFAULT_CATALOG, false, 'NGN', RATE);
    expect(t.total).toBe(150000 + 25000);
    expect(t.max).toBe(350000 + 60000);
  });

  it('holds back lines with a client note', () => {
    const t = computeTotals([line('poster', 1, { note: 'vintage 90s' }), line('carousel-design')], DEFAULT_CATALOG, false, 'NGN', RATE);
    expect(t.total).toBe(15000);
    expect(t.pendingCount).toBe(1);
  });

  it('applies agreed prices only in quote mode', () => {
    const order = [line('poster', 2, { agreed: { NGN: 40000 }, note: 'x' })];
    expect(computeTotals(order, DEFAULT_CATALOG, true, 'NGN', RATE).total).toBe(80000);
    expect(computeTotals(order, DEFAULT_CATALOG, false, 'NGN', RATE).total).toBe(0);
  });

  it('ignores unknown services and zero quantities', () => {
    const t = computeTotals([line('gone'), line('poster', 0)], DEFAULT_CATALOG, false, 'NGN', RATE);
    expect(t.lines).toHaveLength(0);
  });
});

describe('price lists', () => {
  const both: Category[] = [{ id: 'c', title: 'C', intro: '', services: [
    { id: 'a', name: 'A', pitch: '', priceNGN: 120000, priceUSD: 220, options: [{ id: 'x', label: 'X', priceAdjustmentNGN: 40000, priceAdjustmentUSD: [70, 140] }] },
    { id: 'b', name: 'B', pitch: '', priceNGN: 14100 },
  ] }];
  it('uses the dollar list on its own terms, never converted', () => {
    const t = computeTotals([line('a', 2, { optionIds: ['x'] })], both, false, 'USD', 1400);
    expect([t.total, t.max]).toEqual([(220 + 70) * 2, (220 + 140) * 2]);
  });
  it('works out a rounded dollar price only when none is set', () => {
    expect(computeTotals([line('b')], both, false, 'USD', 1400).total).toBe(15);
  });
  it('keeps agreed prices separate per currency', () => {
    const order = [line('a', 1, { agreed: { NGN: 100000 } })];
    expect(computeTotals(order, both, true, 'NGN', 1400).total).toBe(100000);
    expect(computeTotals(order, both, true, 'USD', 1400).total).toBe(220);
  });
});
