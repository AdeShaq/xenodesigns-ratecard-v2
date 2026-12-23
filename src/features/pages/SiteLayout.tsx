import { useEffect, useState } from 'react';
import type { Route } from '../../lib/routes';
import { useStore } from '../../lib/store';
import CurrencySwitch from '../../components/ui/CurrencySwitch';
import PriceListNote from '../../components/ui/PriceListNote';
import Faq from '../catalog/Faq';
import FinalCta from '../catalog/FinalCta';
import Nav from '../catalog/Nav';
import OrderDock from '../catalog/OrderDock';
import OrderDrawer from '../catalog/OrderDrawer';
import Checkout from '../checkout/Checkout';
import CategoryPage from './CategoryPage';
import HomePage from './HomePage';
import TermsPage from './TermsPage';
import TrackPage from './TrackPage';

/** The frame around every public page: navigation, order bar and checkout stay put while pages change. */
export default function SiteLayout({ route, onReopenGate }: { route: Exclude<Route, { page: 'admin' }>; onReopenGate: () => void }) {
  const { site: { contact }, totals, quoteMode, setQuoteMode, dispatch } = useStore();
  const [drawer, setDrawer] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const key = JSON.stringify(route);
  useEffect(() => { setDrawer(false); setCheckout(false); }, [key]);

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip">
      {quoteMode && (
        <div className="relative z-50 bg-accent text-sm text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
            <p className="font-medium">Quote mode: set agreed prices in the order panel. Notes don't hold prices back.</p>
            <CurrencySwitch />
            <button className="underline underline-offset-4" onClick={() => { setQuoteMode(false); dispatch({ type: 'clear' }); }}>Leave quote mode and clear</button>
          </div>
        </div>
      )}
      <Nav route={route} onReopenGate={onReopenGate} />
      <main key={key} className="flex-1">
        {route.page === 'home' && <HomePage />}
        {route.page === 'track' && <TrackPage track={route.track} />}
        {route.page === 'category' && <CategoryPage id={route.id} />}
        {route.page === 'terms' && <TermsPage />}
        {route.page === 'faq' && <div className="pt-16"><Faq asPage /><FinalCta /></div>}
      </main>

      {/* Room for the order bar only while it is on screen. */}
      <footer className={`mx-auto flex w-full max-w-7xl flex-wrap justify-between gap-4 border-t border-line px-5 pt-6 text-sm text-mist sm:px-8 ${totals.itemCount ? 'pb-28' : 'pb-6'}`}>
        <div className="max-w-xl"><p>© {new Date().getFullYear()} XENODESIGNS. Prices are estimates. We agree the final price with you before any work starts.</p>{!quoteMode && <PriceListNote className="mt-1" />}</div>
        <div className="flex flex-wrap items-center gap-5">
          <a className="hover:text-snow" href="#/terms">Terms and privacy</a>
          <a className="hover:text-snow" href={contact.portfolio} target="_blank" rel="noreferrer">Portfolio</a>
          <a className="hover:text-snow" href={contact.instagramLink} target="_blank" rel="noreferrer">Instagram</a>
          <a className="hover:text-snow" href={`mailto:${contact.email}`}>Email</a>
        </div>
      </footer>

      <OrderDock onOpen={() => setDrawer(true)} onInvoice={() => setCheckout(true)} />
      <OrderDrawer open={drawer} onClose={() => setDrawer(false)} onCheckout={() => { setDrawer(false); setCheckout(true); }} />
      <Checkout open={checkout} onClose={() => setCheckout(false)} />
    </div>
  );
}
