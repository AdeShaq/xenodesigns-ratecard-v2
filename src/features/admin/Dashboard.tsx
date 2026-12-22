import { useCallback, useEffect, useState } from 'react';
import { DashboardSquare01Icon, File01Icon, Image01Icon, Invoice01Icon, LinkSquare02Icon, Logout01Icon, PackageIcon, Settings01Icon, TextFontIcon, UserAccountIcon, WorkHistoryIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { SiteContent } from '../../data/site';
import { tidyCatalog } from '../../lib/content';
import { fetchOrders, watchOrders, type Order } from '../../lib/orders';
import { useStore } from '../../lib/store';
import type { Category } from '../../lib/types';
import AccountPage from './AccountPage';
import ContentPage from './ContentPage';
import { useDraft } from './fields';
import HistoryPage from './HistoryPage';
import HomePage from './HomePage';
import OrdersPage from './OrdersPage';
import ProofPage from './ProofPage';
import ServicesPage from './ServicesPage';
import SettingsPage from './SettingsPage';
import TermsEditor from './TermsEditor';

const PAGES = [
  ['', 'Home', DashboardSquare01Icon],
  ['orders', 'Orders', Invoice01Icon],
  ['services', 'Services', PackageIcon],
  ['proof', 'Work and reviews', Image01Icon],
  ['content', 'Page text', TextFontIcon],
  ['terms', 'Terms', File01Icon],
  ['settings', 'Settings', Settings01Icon],
  ['history', 'History', WorkHistoryIcon],
  ['account', 'Account', UserAccountIcon],
] as const;

export default function Dashboard(props: { path: string; onSignOut: () => void }) {
  const { sync, refresh } = useStore();
  const [ready, setReady] = useState(false);
  useEffect(() => { if (sync === 'live') setReady(true); }, [sync]);

  // Never edit from a stale copy: publishing it would overwrite the real content.
  if (!ready) {
    return (
      <div className="grid min-h-dvh place-items-center p-6">
        {sync === 'offline' ? (
          <div className="card max-w-sm p-8">
            <h1 className="display text-2xl">Can't reach the database</h1>
            <p className="mt-3 text-mist">Editing is paused so the live content stays safe.</p>
            <button className="btn btn-accent mt-6 w-full" onClick={() => void refresh()}>Try again</button>
          </div>
        ) : <p className="text-mist">Loading the live content…</p>}
      </div>
    );
  }
  return <Workspace {...props} />;
}

function Workspace({ path, onSignOut }: { path: string; onSignOut: () => void }) {
  const { fullCatalog, site, save } = useStore();
  const catalog = useDraft<Category[]>(fullCatalog, tidyCatalog, d => save('catalog', d));
  const text = useDraft<SiteContent>(site, x => x, d => save('site', d));
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [ordersError, setOrdersError] = useState(false);

  const loadOrders = useCallback(async () => {
    try { setOrders(await fetchOrders()); setOrdersError(false); } catch { setOrdersError(true); }
  }, []);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    void loadOrders();
    watchOrders(() => void loadOrders()).then(s => { if (gone) s(); else stop = s; }).catch(() => {});
    return () => { gone = true; stop?.(); };
  }, [loadOrders]);

  const page = PAGES.find(p => p[0] === path)?.[0] ?? '';
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelectorAll('header [aria-current=page]').forEach(e => e.scrollIntoView({ inline: 'center', block: 'nearest' }));
  }, [page]);
  const fresh = orders?.filter(o => o.status === 'new').length ?? 0;
  const orderProps = { orders, setOrders, failed: ordersError, reload: loadOrders };

  const link = ([id, label, icon]: (typeof PAGES)[number], compact = false) => (
    <a key={id} href={`#/admin/${id}`} aria-current={page === id ? 'page' : undefined}
      className={`relative flex shrink-0 items-center rounded-xl font-medium transition-colors ${compact ? 'gap-2 px-3.5 py-2 text-sm' : 'gap-3 px-3 py-2.5'} ${page === id ? 'bg-accent text-white' : 'text-mist hover:bg-white/5 hover:text-snow'}`}>
      <HugeiconsIcon icon={icon} size={compact ? 18 : 20} strokeWidth={1.7} />
      {label}
      {id === 'orders' && fresh > 0 && <span className="ml-auto rounded-full bg-white px-2 text-xs font-semibold leading-5 text-black" aria-label={`${fresh} new`}>{fresh}</span>}
    </a>
  );
  const siteLink = <a href="#/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-mist hover:bg-white/5 hover:text-snow"><HugeiconsIcon icon={LinkSquare02Icon} size={20} strokeWidth={1.7} />View site</a>;

  return (
    <div className="lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-night/70 p-4 lg:flex">
        <p className="display px-3 pb-6 pt-2 text-lg">XENODESIGNS</p>
        <nav className="space-y-1" aria-label="Admin">{PAGES.map(p => link(p))}</nav>
        <div className="mt-auto space-y-1">
          {siteLink}
          <button onClick={onSignOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-mist hover:bg-white/5 hover:text-snow"><HugeiconsIcon icon={Logout01Icon} size={20} strokeWidth={1.7} />Sign out</button>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-line bg-night/95 lg:hidden">
        <div className="flex items-center justify-between px-4 pt-3">
          <p className="display">XENODESIGNS</p>
          <div className="flex gap-4 text-sm text-mist"><a href="#/">View site</a><button onClick={onSignOut}>Sign out</button></div>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 py-2.5" aria-label="Admin">{PAGES.map(p => link(p, true))}</nav>
      </header>

      <main className="mx-auto w-full min-w-0 max-w-6xl px-4 py-6 pb-32 sm:px-8 sm:py-10 sm:pb-32">
        {page === '' && <HomePage {...orderProps} catalog={fullCatalog} />}
        {page === 'orders' && <OrdersPage {...orderProps} />}
        {page === 'services' && <ServicesPage {...catalog} />}
        {page === 'content' && <ContentPage {...text} />}
        {page === 'proof' && <ProofPage {...text} />}
        {page === 'terms' && <TermsEditor {...text} />}
        {page === 'settings' && <SettingsPage {...text} />}
        {page === 'history' && <HistoryPage catalog={catalog} site={text} />}
        {page === 'account' && <AccountPage onSignOut={onSignOut} />}
      </main>
      <PublishBar drafts={[catalog, text]} />
    </div>
  );
}

/** One bar for the whole admin: edits on any page wait here until they are published together. */
function PublishBar({ drafts }: { drafts: { dirty: boolean; conflict: boolean; publish: () => Promise<void>; discard: () => void }[] }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle');
  const dirty = drafts.some(d => d.dirty);
  const conflict = drafts.some(d => d.dirty && d.conflict);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  useEffect(() => {
    if (state !== 'done') return;
    const t = setTimeout(() => setState('idle'), 3500);
    return () => clearTimeout(t);
  }, [state]);

  if (!dirty && state !== 'done') return null;
  const message = !dirty ? 'Published. The live site is updated.'
    : state === 'failed' ? 'Not published. Check your connection, or sign in again. Your edits are still here.'
    : conflict ? 'The live version changed in another window. Publishing replaces it.'
    : 'You have changes that are not live yet.';

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:left-[232px]">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl border border-line bg-[#1f1f1f] px-5 py-3.5 shadow-[0_20px_50px_-15px_rgb(0_0_0/0.9)]">
        <p className="min-w-0 flex-1 basis-56 text-sm" role="status">{message}</p>
        {dirty && (
          <div className="flex gap-2">
            <button className="btn btn-ghost px-4 py-2" disabled={state === 'busy'} onClick={() => { drafts.forEach(d => d.dirty && d.discard()); setState('idle'); }}>Discard</button>
            <button className="btn btn-accent px-5 py-2" disabled={state === 'busy'} onClick={async () => {
              setState('busy');
              try { for (const d of drafts) if (d.dirty) await d.publish(); setState('done'); } catch { setState('failed'); }
            }}>{state === 'busy' ? 'Publishing…' : 'Publish'}</button>
          </div>
        )}
      </div>
    </div>
  );
}

export const PageTitle = ({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="display text-3xl sm:text-4xl">{title}</h1>
      {intro && <p className="mt-2 max-w-xl text-mist">{intro}</p>}
    </div>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </div>
);
