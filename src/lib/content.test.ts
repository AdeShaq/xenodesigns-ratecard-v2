import { describe, expect, it } from 'vitest';
import { DEFAULT_CATALOG } from '../data/catalog';
import { DEFAULT_SITE } from '../data/site';
import { isCatalog, parseContent, tidyCatalog } from './content';

describe('parseContent', () => {
  it('falls back to defaults for missing or broken data', () => {
    expect(parseContent({})).toEqual({ catalog: DEFAULT_CATALOG, site: DEFAULT_SITE });
    expect(parseContent({ catalog: [{ id: 1 }], site: 'x' })).toEqual({ catalog: DEFAULT_CATALOG, site: DEFAULT_SITE });
  });
  it('keeps saved text and fills in fields added later', () => {
    const { site } = parseContent({ site: { cta: { heading: 'New' }, faq: [] } });
    expect(site.cta).toEqual({ heading: 'New', text: DEFAULT_SITE.cta.text });
    expect(site.faq).toEqual([]);
    expect(site.contact).toEqual(DEFAULT_SITE.contact);
  });
});

describe('tidyCatalog', () => {
  it('leaves the default catalog valid', () => expect(isCatalog(tidyCatalog(DEFAULT_CATALOG))).toBe(true));
  it('orders ranges, collapses equal ends and drops blanks', () => {
    const [c] = tidyCatalog([{ id: 'c', title: 'C', intro: '', layout: 'grid', services: [
      { id: 'a', name: 'A', pitch: '', priceNGN: [500, 100], includes: ['x', ' '], badge: ' ' },
      { id: 'b', name: 'B', pitch: '', priceNGN: [100, 100], includes: [''] },
    ] }]);
    expect(c.services).toEqual([
      { id: 'a', name: 'A', pitch: '', priceNGN: [100, 500], includes: ['x'] },
      { id: 'b', name: 'B', pitch: '', priceNGN: 100 },
    ]);
  });
});
