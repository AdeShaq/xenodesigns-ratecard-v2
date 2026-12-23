import { useState, type Dispatch, type SetStateAction } from 'react';
import Dialog from '../../components/ui/Dialog';
import { countryName, priceListMismatch } from '../../lib/country';
import { format } from '../../lib/money';
import { deleteOrder, ordersCsv, STATUSES, updateOrder, type Order, type Status } from '../../lib/orders';
import { PageTitle } from './Dashboard';
import { Area, ConfirmButton } from './fields';

export interface OrdersProps {
  orders: Order[] | null;
  setOrders: Dispatch<SetStateAction<Order[] | null>>;
  failed: boolean;
  reload: () => Promise<void>;
}

const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const STATUS_STYLE: Record<Status, string> = {
  new: 'bg-white text-black',
  contacted: 'bg-sky/25 text-sky',
  in_progress: 'bg-accent text-white',
  completed: 'bg-white/12 text-snow',
  declined: 'bg-white/5 text-mist line-through',
};
const statusName = (s: Status) => STATUSES.find(x => x[0] === s)![1];

export default function OrdersPage(props: OrdersProps) {
  const { orders, setOrders } = props;
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = (orders ?? []).filter(o => (filter === 'all' || o.status === filter)
    && (!q || [o.client_name, o.company, o.email, o.phone, o.number, ...o.lines.map(l => l.name)].some(v => v.toLowerCase().includes(q))));

  return (
    <>
      <PageTitle title="Orders" intro="Every order a client turns into an invoice lands here.">
        <button className="btn btn-ghost px-4 py-2.5" disabled={!shown.length} onClick={() => {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob(['\ufeff', ordersCsv(shown)], { type: 'text/csv' }));
          a.download = 'xenodesigns-orders.csv'; a.click(); URL.revokeObjectURL(a.href);
        }}>Export spreadsheet</button>
      </PageTitle>
      <input type="search" className="field" aria-label="Search orders" placeholder="Search by name, email, invoice number or service" value={query} onChange={e => setQuery(e.target.value)} />
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {([['all', 'All'], ...STATUSES] as const).map(([id, label]) => (
          <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)} className={`chip shrink-0 !px-3.5 !py-1.5 ${filter === id ? 'bg-snow text-night' : 'bg-white/8 text-mist hover:text-snow'}`}>
            {label} {(orders ?? []).filter(o => id === 'all' || o.status === id).length}
          </button>
        ))}
      </div>
      <div className="card mt-4 !rounded-2xl p-3 sm:p-4">
        <OrdersState {...props} />
        {!!orders?.length && !shown.length && <p className="p-2 text-mist">No orders match. Try another search or status.</p>}
        <ul>{shown.map(o => <OrderRow key={o.id} o={o} setOrders={setOrders} />)}</ul>
      </div>
    </>
  );
}

/** What to say before there is a list to show. */
export function OrdersState({ orders, failed, reload }: Pick<OrdersProps, 'orders' | 'failed' | 'reload'>) {
  if (failed) return <p className="p-2 text-alert">Orders didn't load. <button className="underline" onClick={() => void reload()}>Try again</button></p>;
  if (!orders) return <p className="p-2 text-mist">Loading orders…</p>;
  if (!orders.length) return <p className="p-2 text-mist">No orders yet. When a client creates an invoice on the rate card, it shows up here.</p>;
  return null;
}

export function OrderRow({ o, setOrders }: { o: Order; setOrders: OrdersProps['setOrders'] }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="border-t border-line first:border-t-0">
      <button onClick={() => setOpen(true)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 rounded-xl px-2 py-3 text-left hover:bg-white/5">
        <span className="truncate font-semibold">{o.client_name}{o.company && <span className="font-normal text-mist">, {o.company}</span>}</span>
        <span className="figure text-right">{format(Number(o.total_ngn), o.currency)}</span>
        <span className="truncate text-sm text-mist">{day(o.created_at)}, {o.lines.map(l => l.name).join(', ')}</span>
        <span className={`chip justify-self-end !py-0.5 ${STATUS_STYLE[o.status]}`}>{statusName(o.status)}</span>
      </button>
      <OrderDialog o={o} open={open} onClose={() => setOpen(false)} setOrders={setOrders} />
    </li>
  );
}

function OrderDialog({ o, open, onClose, setOrders }: { o: Order; open: boolean; onClose: () => void; setOrders: OrdersProps['setOrders'] }) {
  const [note, setNote] = useState(o.admin_note);
  const [error, setError] = useState('');
  const digits = o.phone.replace(/\D/g, '').replace(/^0(?=\d{10}$)/, '234'); // local Nigerian numbers

  const patch = async (p: Partial<Pick<Order, 'status' | 'admin_note'>>) => {
    setError('');
    try { await updateOrder(o.id, p); setOrders(l => l?.map(x => (x.id === o.id ? { ...x, ...p } : x)) ?? l); }
    catch { setError('That change was not saved. Check your connection and try again.'); }
  };
  const close = () => { if (note !== o.admin_note) void patch({ admin_note: note }); onClose(); };

  return (
    <Dialog open={open} onClose={close} title={o.number}
      footer={
        <div className="flex flex-wrap gap-2">
          {digits.length >= 10 && <a className="btn btn-accent flex-1" href={`https://wa.me/${digits}?text=${encodeURIComponent(`Hi ${o.client_name}, this is XENODESIGNS about your order ${o.number}.`)}`} target="_blank" rel="noreferrer">WhatsApp</a>}
          <a className={`btn flex-1 ${digits.length >= 10 ? 'btn-ghost' : 'btn-accent'}`} href={`mailto:${encodeURIComponent(o.email)}?subject=${encodeURIComponent(`Your XENODESIGNS order ${o.number}`)}`}>Email</a>
        </div>
      }>
      <p className="text-mist">{day(o.created_at)}{o.is_quote ? ', quote you created' : ''}</p>
      <label className="mt-4 block text-sm">
        <span className="text-mist">Status</span>
        <select className="field mt-1 text-base" value={o.status} onChange={e => void patch({ status: e.target.value as Status })}>
          {STATUSES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      {error && <p className="mt-2 text-sm text-alert" role="alert">{error}</p>}
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
        {[['Client', o.client_name], ['Company', o.company], ['Email', o.email], ['WhatsApp', o.phone], ['Country', o.country && countryName(o.country)], ['Price list', o.currency === 'NGN' ? 'Nigeria, naira' : 'International, dollars']].filter(r => r[1]).map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-mist">{k}</dt><dd className="min-w-0 break-words">{v}</dd></div>
        ))}
      </dl>
      {priceListMismatch(o) && <p className="mt-4 rounded-xl border border-alert p-3 text-sm">They chose {countryName(o.country!)}, but this order was sent from {countryName(o.seen_country!)}. They may be travelling or using a VPN. Check where the business is based before you agree a price.</p>}
      <p className="mt-4 text-sm text-mist">{o.terms_accepted_at ? `Accepted your terms (${o.terms?.updated ? `version ${o.terms.updated}` : 'copy saved'}) on ${day(o.terms_accepted_at)}.` : 'No record of accepting your terms. Get a yes in writing before you start.'}</p>
      <ul className="mt-5 border-y border-line">
        {o.lines.map((l, i) => (
          <li key={i} className="border-t border-line py-3 first:border-t-0">
            <div className="flex justify-between gap-4"><span className="font-medium">{l.quantity > 1 ? `${l.quantity} × ` : ''}{l.name}</span><span className="figure shrink-0">{l.pending ? 'To discuss' : format(l.unit_ngn * l.quantity, o.currency)}</span></div>
            {l.extras?.map(x => <p key={x} className="text-sm text-mist">+ {x}</p>)}
            {l.note && <p className="mt-1.5 whitespace-pre-wrap break-words border-l-2 border-bright pl-3 text-sm">{l.note}</p>}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-baseline justify-between"><span className="text-mist">{o.pending_count ? 'Subtotal' : 'Total'}</span><span className="figure text-3xl">{format(Number(o.total_ngn), o.currency)}</span></div>
      {Number(o.max_ngn) > Number(o.total_ngn) && <p className="text-right text-sm text-mist">up to {format(Number(o.max_ngn), o.currency)} depending on scope</p>}
      <Area label="Private note" className="mt-5" rows={3} value={note} onChange={setNote} />
      {note !== o.admin_note && <button className="btn btn-ghost mt-2 px-4 py-2 text-sm" onClick={() => void patch({ admin_note: note })}>Save note</button>}
      <div className="mt-6"><ConfirmButton label="Delete this order" confirm="Tap again to delete it for good" onConfirm={async () => {
        try { await deleteOrder(o.id); onClose(); setOrders(l => l?.filter(x => x.id !== o.id) ?? l); } catch { setError('The order was not deleted. Try again.'); }
      }} /></div>
    </Dialog>
  );
}
