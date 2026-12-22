import { useState } from 'react';
import AnimatedContent from '../../components/reactbits/AnimatedContent';
import { useStore } from '../../lib/store';
import Checkout from '../checkout/Checkout';
import Faq from './Faq';
import FinalCta from './FinalCta';
import Hero from './Hero';
import Nav from './Nav';
import OrderDock from './OrderDock';
import OrderDrawer from './OrderDrawer';
import Overview from './Overview';
import PackageStack from './PackageStack';
import ServiceCard from './ServiceCard';
import Steps from './Steps';

export default function RateCard() {
  const { catalog, site: { contact }, totals, quoteMode, setQuoteMode, dispatch } = useStore();
  const [drawer, setDrawer] = useState(false);
  const [checkout, setCheckout] = useState(false);

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      {quoteMode && (
        <div className="relative z-50 bg-accent text-white text-sm">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
            <p className="font-medium">Quote mode: set agreed prices in the order panel. Notes don't hold prices back.</p>
            <button className="underline underline-offset-4" onClick={() => { setQuoteMode(false); dispatch({ type: 'clear' }); }}>Leave quote mode and clear</button>
          </div>
        </div>
      )}
      <Nav />
      <Hero />
      <Steps />
      <Overview />

      {catalog.map(c => {
        const tiers = c.services.filter(s => s.tier);
        const rest = c.services.filter(s => !s.tier);
        return (
          <section key={c.id} id={c.id} className="scroll-mt-24 pt-24">
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <h2 className="display text-[clamp(2.5rem,6vw,4.75rem)]">{c.title}</h2>
              <p className="mt-4 max-w-2xl text-lg text-mist">{c.intro}</p>
            </div>
            {c.layout === 'stack' && tiers.length > 0 && (
              <div className="mx-auto mt-10 max-w-6xl px-3 sm:px-8">
                <PackageStack services={tiers} />
              </div>
            )}
            {rest.length > 0 && (
              <div className="mx-auto max-w-7xl px-5 sm:px-8">
                {tiers.length > 0 && <h3 className="display mt-4 mb-2 text-2xl">Need just one piece?</h3>}
                <AnimatedContent className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" distance={40} stagger={0.06} duration={0.8} ease="power3.out" threshold={0.1}>
                  {rest.map(s => <ServiceCard key={s.id} s={s} />)}
                </AnimatedContent>
              </div>
            )}
          </section>
        );
      })}

      <Faq />
      <FinalCta />

      {/* Room for the order bar only while it is on screen. */}
      <footer className={`mx-auto flex max-w-7xl flex-wrap justify-between gap-4 border-t border-line px-5 pt-6 text-sm text-mist sm:px-8 ${totals.itemCount ? 'pb-28' : 'pb-6'}`}>
        <p>© {new Date().getFullYear()} XENODESIGNS. Prices in naira; dollar figures are a guide.</p>
        <div className="flex gap-5">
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
