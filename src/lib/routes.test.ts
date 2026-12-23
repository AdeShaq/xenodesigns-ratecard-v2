import { describe, expect, it } from 'vitest';
import { DEFAULT_CATALOG } from '../data/catalog';
import { isCatalog } from './content';
import { parseRoute, picksFrom, trackOf } from './routes';

describe('routes', () => {
  it('reads every address', () => {
    expect(parseRoute('')).toEqual({ page: 'home' });
    expect(parseRoute('#/development')).toEqual({ page: 'track', track: 'dev' });
    expect(parseRoute('#/services/brand')).toEqual({ page: 'category', id: 'brand' });
    expect(parseRoute('#/admin/orders?x=1')).toEqual({ page: 'admin', path: 'orders' });
    expect(parseRoute('#/nonsense')).toEqual({ page: 'home' });
  });
});

describe('content saved before doors existed', () => {
  const old = DEFAULT_CATALOG.filter(c => c.id !== 'apps').map(({ track: _, ...c }) => c);
  it('is still accepted and lands behind the right door', () => {
    expect(isCatalog(old)).toBe(true);
    expect(old.map(trackOf)).toEqual(['design', 'design', 'design', 'dev']);
  });
});

describe('picksFrom', () => {
  it('uses badges until something is switched on', () => {
    const plain = DEFAULT_CATALOG.map(c => ({ ...c, services: c.services.map(({ featured: _, ...s }) => s) }));
    expect(picksFrom(plain).map(p => p.service.name)).toContain('Signature');
    const one = plain.map(c => ({ ...c, services: c.services.map(s => (s.id === 'poster' ? { ...s, featured: true } : s)) }));
    expect(picksFrom(one).map(p => p.service.id)).toEqual(['poster']);
  });
});
