import { describe, expect, it } from 'vitest';
import { COUNTRIES, currencyFor, isCountry, priceListMismatch } from './country';

describe('price list by country', () => {
  it('gives naira to Nigeria and dollars to every other country', () => {
    expect(COUNTRIES.filter(c => currencyFor(c.code) === 'NGN').map(c => c.name)).toEqual(['Nigeria']);
    expect(COUNTRIES.length).toBeGreaterThan(200);
  });
  it('flags only orders that cross the two lists', () => {
    expect(priceListMismatch({ country: 'NG', seen_country: 'GB' })).toBe(true);
    expect(priceListMismatch({ country: 'US', seen_country: 'GB' })).toBe(false);
    expect(priceListMismatch({ country: 'NG', seen_country: null })).toBe(false);
  });
  it('rejects anything that is not a country code', () => {
    expect([null, 'ng', 'T1', 'Nigeria'].some(isCountry)).toBe(false);
  });
});
