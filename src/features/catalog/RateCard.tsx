import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import Noise from '../../components/reactbits/Noise';
import CountFigure from '../../components/ui/CountFigure';
import Dialog from '../../components/ui/Dialog';
import { CONTACT } from '../../data/contact';
import { ngn } from '../../lib/money';
import { slug, useStore } from '../../lib/store';
import Checkout from '../checkout/Checkout';
import Hero from './Hero';
import OrderSlip from './OrderSlip';
import PackageTags from './PackageTags';
import ServiceRow from './ServiceRow';

export default function RateCard() {
  const { catalog, totals, quoteMode, setQuoteMode, dispatch } = useStore();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalog;
    return catalog
      .map(c => ({ ...c, services: c.services.filter(s => `${s.description} ${s.shortDescription}`.toLowerCase().includes(q)) }))
      .filter(c => c.services.length > 0);
  }, [catalog, query]);

  // Track which section is under the sticky bar.
  useEffect(() => {
    const io = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-90px 0px -70% 0px' },
    );
    document.querySelectorAll('[data-section]').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [filtered]);

  // Slide the pink marker under the active tab.
  useEffect(() => {
    const btn = navRef.current?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (!btn || !markerRef.current) return;
    gsap.to(markerRef.current, { x: btn.offsetLeft, width: btn.offsetWidth, duration: 0.45, ease: 'expo.out' });
    btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active, filtered]);

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 76, behavior: 'smooth' });
  };

  const openCheckout = () => { setSheetOpen(false); setCheckoutOpen(true); };

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <Noise opacity={0.05} fps={0} fixed blendMode="multiply" />

      {quoteMode && (
        <div className="bg-ink text-sheet">
          <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm">
            <p>Quote mode: set agreed prices on each picked service. Notes don't hold prices back here.</p>
            <button className="underline underline-offset-4" onClick={() => { setQuoteMode(false); dispatch({ type: 'clear' }); }}>
              Leave quote mode and clear
            </button>
          </div>
        </div>
      )}

      <header className="mx-auto max-w-[88rem] px-5 sm:px-8 pt-5 flex items-center justify-between">
        <a href="#/" className="font-display text-xl font-bold tracking-wide">XENODESIGNS</a>
        <a href={`mailto:${CONTACT.email}`} className="text-sm text-ink-soft hover:text-ink">{CONTACT.email}</a>
      </header>

      <div className="mx-auto max-w-[88rem] px-5 sm:px-8">
        <Hero />
      </div>

      <div className="mx-auto max-w-[88rem] px-5 sm:px-8 mt-14 lg:grid lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-12">
        <div className="min-w-0">
          <div className="sticky top-0 z-20 -mx-5 px-5 sm:mx-0 sm:px-0 bg-paper/90 backdrop-blur-sm border-b-2 border-ink">
            <div className="flex items-center gap-4 py-3">
              <div ref={navRef} className="relative flex-1 flex gap-1 overflow-x-auto no-scrollbar" role="tablist" aria-label="Service categories">
                {filtered.map(c => {
                  const id = slug(c.category);
                  return (
                    <button
                      key={id}
                      data-tab={id}
                      role="tab"
                      aria-selected={active === id}
                      onClick={() => go(id)}
                      className={`shrink-0 px-3 py-1.5 font-medium transition-colors ${active === id ? 'text-ink' : 'text-ink-soft hover:text-ink'}`}
                    >
                      {c.category}
                    </button>
                  );
                })}
                <span ref={markerRef} aria-hidden className="absolute bottom-0 left-0 h-[3px] w-0 bg-pink" />
              </div>
              <label className="relative hidden sm:block w-56">
                <span className="sr-only">Search services</span>
                <svg viewBox="0 0 24 24" className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-ink-soft" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search" className="field py-2 pl-9 rounded-full" type="search" />
              </label>
            </div>
            <label className="relative block sm:hidden pb-3">
              <span className="sr-only">Search services</span>
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search services" className="field py-2 rounded-full" type="search" />
            </label>
          </div>

          <main className="pb-40 lg:pb-24">
            {filtered.length === 0 && (
              <div className="py-16">
                <p className="text-xl font-semibold">Nothing matches "{query}".</p>
                <p className="mt-2 text-ink-soft">Try a broader word like "logo" or "website", or <a className="underline" href={CONTACT.whatsappLink} target="_blank" rel="noreferrer">ask us on WhatsApp</a>.</p>
              </div>
            )}
            {filtered.map(c => {
              const id = slug(c.category);
              const packages = c.services.filter(s => s.tier);
              const rest = c.services.filter(s => !s.tier);
              return (
                <section key={id} id={id} data-section className="pt-12 scroll-mt-24">
                  <h2 className="font-display text-5xl sm:text-6xl font-bold mb-6">{c.category}</h2>
                  {packages.length > 0 && <PackageTags services={packages} />}
                  {packages.length > 0 && rest.length > 0 && <h3 className="mt-4 mb-1 text-lg font-semibold text-ink-soft">Or pick pieces on their own</h3>}
                  <ul className="border-y border-ink-faint">
                    {rest.map(s => <ServiceRow key={s.id} service={s} />)}
                  </ul>
                </section>
              );
            })}
          </main>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-6 pt-12">
            <OrderSlip onCheckout={openCheckout} />
          </div>
        </aside>
      </div>

      <footer className="mx-auto max-w-[88rem] px-5 sm:px-8 pb-32 lg:pb-10 text-sm text-ink-soft flex flex-wrap justify-between gap-2">
        <p>© {new Date().getFullYear()} XENODESIGNS. Prices change; your invoice locks in the day you send it.</p>
        <p>Rate card v2</p>
      </footer>

      {/* Mobile: a slim total bar that opens the slip. */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          onClick={() => setSheetOpen(true)}
          className="w-full flex items-center justify-between gap-4 rounded-full bg-ink text-sheet pl-6 pr-2 py-2 shadow-[0_10px_30px_-10px_rgba(47,75,160,0.7)]"
        >
          <span className="text-left leading-tight">
            <span className="block text-xs opacity-80">{totals.itemCount ? `${totals.itemCount} item${totals.itemCount > 1 ? 's' : ''}` : 'No items yet'}</span>
            <CountFigure value={totals.ngn} format={ngn} className="figure text-2xl" />
          </span>
          <span className="rounded-full bg-sheet text-ink px-5 py-2.5 font-semibold">View order</span>
        </button>
      </div>

      <Dialog open={sheetOpen} onClose={() => setSheetOpen(false)} title="Order" variant="sheet">
        <OrderSlip onCheckout={openCheckout} />
      </Dialog>
      <Checkout open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </div>
  );
}
