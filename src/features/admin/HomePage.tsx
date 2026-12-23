import { useMemo } from 'react';
import { format, type Currency } from '../../lib/money';
import type { Order } from '../../lib/orders';
import { useStore } from '../../lib/store';
import type { Category } from '../../lib/types';
import { PageTitle } from './Dashboard';
import { Panel } from './fields';
import { OrdersState, OrderRow, type OrdersProps } from './OrdersPage';

/** Naira and dollar orders are never added together. */
const worth = (l: Order[]) => (['NGN', 'USD'] as Currency[])
  .map(c => [c, l.filter(o => o.currency === c).reduce((a, o) => a + Number(o.total_ngn), 0)] as const)
  .filter(([, n]) => n > 0).map(([c, n]) => format(n, c)).join(' + ') || '₦0';

export default function HomePage({ orders, setOrders, failed, reload, catalog }: OrdersProps & { catalog: Category[] }) {
  const { quoteMode, setQuoteMode } = useStore();
  const stats = useMemo(() => {
    const all = orders ?? [];
    const now = new Date();
    const month = all.filter(o => { const d = new Date(o.created_at); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
    const counts = new Map<string, number>();
    for (const o of all) for (const l of o.lines) counts.set(l.name, (counts.get(l.name) ?? 0) + l.quantity);
    return {
      fresh: all.filter(o => o.status === 'new'),
      open: all.filter(o => o.status === 'contacted' || o.status === 'in_progress'),
      done: month.filter(o => o.status === 'completed'),
      month,
      top: [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5),
    };
  }, [orders]);
  const services = catalog.flatMap(c => c.services);
  const most = stats.top[0]?.[1] ?? 1;
  const tiles: [string, string, string, string][] = [
    ['New orders', String(stats.fresh.length), stats.fresh.length ? `Worth ${worth(stats.fresh)}` : 'All caught up', '#/admin/orders'],
    ['In progress', String(stats.open.length), stats.open.length ? `Worth ${worth(stats.open)}` : 'Nothing open', '#/admin/orders'],
    ['Completed this month', String(stats.done.length), stats.done.length ? `Worth ${worth(stats.done)}` : `${stats.month.length} orders this month`, '#/admin/orders'],
    ['On your rate card', String(services.filter(s => !s.hidden).length), `${services.filter(s => s.tier && !s.hidden).length} packages, ${services.filter(s => s.hidden).length} hidden`, '#/admin/services'],
  ];

  return (
    <>
      <PageTitle title="Home">
        <a href="#/admin/services" className="btn btn-ghost px-4 py-2.5">Edit services</a>
        <button className="btn btn-accent px-4 py-2.5" onClick={() => { setQuoteMode(!quoteMode); if (!quoteMode) location.hash = '#/'; }}>{quoteMode ? 'Leave quote mode' : 'Create a client quote'}</button>
      </PageTitle>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {tiles.map(([label, value, note, href]) => (
          <a key={label} href={href} className="card min-w-0 !rounded-2xl p-4 transition-colors hover:border-bright sm:p-5">
            <p className="text-sm text-mist">{label}</p>
            <p className="figure mt-2 truncate text-[clamp(1.05rem,4.9vw,1.875rem)] leading-none">{orders || label.startsWith('On') ? value : '…'}</p>
            <p className="mt-2 text-sm text-mist">{orders || label.startsWith('On') ? note : ''}</p>
          </a>
        ))}
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Latest orders">
          <OrdersState orders={orders} failed={failed} reload={reload} />
          <ul className="-mx-2">{orders?.slice(0, 6).map(o => <OrderRow key={o.id} o={o} setOrders={setOrders} />)}</ul>
          {!!orders?.length && <a href="#/admin/orders" className="mt-3 inline-block text-sm text-sky underline underline-offset-4">See all orders</a>}
        </Panel>
        <Panel title="Most ordered">
          {stats.top.length === 0 ? <p className="text-mist">Your most ordered services will show here.</p> : (
            <ul className="space-y-4">
              {stats.top.map(([name, n]) => (
                <li key={name}>
                  <div className="flex justify-between gap-3"><span className="truncate">{name}</span><span className="figure">{n}</span></div>
                  <div className="mt-1.5 h-2 rounded-full bg-white/8"><div className="h-full rounded-full bg-bright" style={{ width: `${(n / most) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
