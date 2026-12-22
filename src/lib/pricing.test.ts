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
    const t = computeTotals([line('poster', 2), line('carousel-design', 3)], DEFAULT_CATALOG, false, RATE);
    expect(t.ngn).toBe(20000 * 2 + 15000 * 3);
    expect(t.ngnMax).toBe(50000 * 2 + 15000 * 3);
    expect(t.itemCount).toBe(5);
  });

  it('adds option adjustments', () => {
    const t = computeTotals([line('custom-plus', 1, { optionIds: ['custom-graphic-option'] })], DEFAULT_CATALOG, false, RATE);
    expect(t.ngn).toBe(150000 + 25000);
    expect(t.ngnMax).toBe(350000 + 60000);
  });

  it('holds back lines with a client note', () => {
    const t = computeTotals([line('poster', 1, { note: 'vintage 90s' }), line('carousel-design')], DEFAULT_CATALOG, false, RATE);
    expect(t.ngn).toBe(15000);
    expect(t.pendingCount).toBe(1);
  });

  it('applies agreed prices only in quote mode', () => {
    const order = [line('poster', 2, { agreedNGN: 40000, note: 'x' })];
    expect(computeTotals(order, DEFAULT_CATALOG, true, RATE).ngn).toBe(80000);
    expect(computeTotals(order, DEFAULT_CATALOG, false, RATE).ngn).toBe(0);
  });

  it('ignores unknown services and zero quantities', () => {
    const t = computeTotals([line('gone'), line('poster', 0)], DEFAULT_CATALOG, false, RATE);
    expect(t.lines).toHaveLength(0);
  });
});

describe('toUSD', () => {
  it('derives dollars from naira with the shared rate', async () => {
    const { toUSD } = await import('./pricing');
    expect(toUSD(0, RATE)).toBe(0);
    expect(toUSD(153979, RATE)).toBe(100);
  });
});
