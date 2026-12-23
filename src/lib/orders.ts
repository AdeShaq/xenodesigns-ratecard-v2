import { countryName } from './country';
import type { Currency } from './money';
import type { Totals } from './pricing';
import { getSupabase } from './supabase';
import type { ClientInfo } from './types';

export const STATUSES = [
  ['new', 'New'],
  ['contacted', 'Contacted'],
  ['in_progress', 'In progress'],
  ['completed', 'Completed'],
  ['declined', 'Declined'],
] as const;
export type Status = (typeof STATUSES)[number][0];

export interface SavedLine {
  name: string;
  quantity: number;
  unit_ngn: number;
  pending: boolean;
  extras: string[];
  note: string;
}

export interface Order {
  id: string;
  number: string;
  status: Status;
  is_quote: boolean;
  client_name: string;
  company: string;
  email: string;
  phone: string;
  lines: SavedLine[];
  total_ngn: number;
  max_ngn: number;
  pending_count: number;
  admin_note: string;
  created_at: string;
  /** total_ngn, max_ngn and unit_ngn are in this currency; the column names predate dollar prices. */
  currency: Currency;
  /** Where the client says they are based, and where the order was sent from. Empty on older orders and quotes. */
  country: string | null;
  seen_country: string | null;
  terms_accepted_at: string | null;
  terms: { updated?: string } | null;
}

/** Sends the order to the studio's inbox. Same id = same order, so going back to fix a detail doesn't duplicate it. */
export async function submitOrder(id: string, number: string, client: ClientInfo, totals: Totals, isQuote: boolean, accepted: boolean, currency: Currency, country: string | null, seenCountry: string | null) {
  const lines: SavedLine[] = totals.lines.map(l => ({
    name: l.service.tier ? `${l.service.name} package` : l.service.name,
    quantity: l.line.quantity,
    unit_ngn: l.unit,
    pending: l.pending,
    extras: (l.service.options ?? []).filter(o => l.line.optionIds.includes(o.id)).map(o => o.label),
    note: l.line.note.trim().slice(0, 1000),
  }));
  const { error } = await (await getSupabase()).rpc('submit_order', {
    p_id: id,
    p_order: {
      number, is_quote: isQuote, accepted, currency, country, seen_country: seenCountry, client_name: client.name, company: client.company, email: client.email, phone: client.phone,
      lines, total_ngn: totals.total, max_ngn: totals.max, pending_count: totals.pendingCount,
    },
  });
  if (error) throw error;
}

export async function fetchOrders(): Promise<Order[]> {
  const { data, error } = await (await getSupabase()).from('orders').select('*').order('created_at', { ascending: false }).limit(500);
  if (error) throw error;
  return data as Order[];
}

export async function updateOrder(id: string, patch: Partial<Pick<Order, 'status' | 'admin_note'>>) {
  const { error } = await (await getSupabase()).from('orders').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteOrder(id: string) {
  const { error } = await (await getSupabase()).from('orders').delete().eq('id', id);
  if (error) throw error;
}

export async function watchOrders(onChange: () => void) {
  const db = await getSupabase();
  const channel = db.channel('orders')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, onChange)
    .subscribe(s => { if (s === 'SUBSCRIBED') onChange(); });
  return () => { void db.removeChannel(channel); };
}

/** Quotes every cell, and defuses text a spreadsheet would run as a formula. */
const cell = (v: string | number) => {
  const s = String(v);
  return `"${(typeof v === 'string' && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export const ordersCsv = (orders: Order[]) => [
  ['Date', 'Invoice', 'Status', 'Name', 'Company', 'Email', 'WhatsApp', 'Country', 'Items', 'Currency', 'Total', 'Notes'],
  ...orders.map(o => [o.created_at.slice(0, 10), o.number, o.status, o.client_name, o.company, o.email, o.phone, o.country ? countryName(o.country) : '',
    o.lines.map(l => `${l.quantity} x ${l.name}`).join('; '), o.currency, Number(o.total_ngn), o.admin_note]),
].map(r => r.map(cell).join(',')).join('\r\n');
