import { expect, it } from 'vitest';
import { ordersCsv, type Order } from './orders';

it('exports orders safely for spreadsheets', () => {
  const o: Order = {
    id: '1', number: 'XENO-1', status: 'new', is_quote: false, client_name: '=HYPERLINK("x")', company: 'A "B"', email: 'a@b.co', phone: '+234 1',
    lines: [{ name: 'Spark package', quantity: 2, unit_ngn: 1, pending: false, extras: [], note: '' }],
    total_ngn: 60000, max_ngn: 60000, pending_count: 0, admin_note: '', currency: 'USD', country: 'GB', seen_country: 'GB', terms_accepted_at: null, terms: null, created_at: '2026-12-22T10:00:00Z',
  };
  expect(ordersCsv([o]).split('\r\n')[1]).toBe('"2026-12-22","XENO-1","new","\'=HYPERLINK(""x"")","A ""B""","a@b.co","\'+234 1","United Kingdom","2 x Spark package","USD","60000",""');
});
