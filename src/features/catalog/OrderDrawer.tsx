import { useEffect, useState } from 'react';
import Dialog from '../../components/ui/Dialog';
import Stepper from '../../components/ui/Stepper';
import { FREE_HOSTING_SERVICE_ID, HOSTING_SERVICE_ID, PAYMENT_TERMS, WEB_SERVICE_IDS } from '../../data/contact';
import { hi, isRange, lo, ngn, usd } from '../../lib/money';
import { useStore } from '../../lib/store';

export default function OrderDrawer({ open, onClose, onCheckout }: { open: boolean; onClose: () => void; onCheckout: () => void }) {
  const { totals, order, dispatch, quoteMode } = useStore();
  const has = (id: string) => order.some(l => l.serviceId === id);
  const needsHosting = WEB_SERVICE_IDS.some(has) && !has(HOSTING_SERVICE_ID) && !has(FREE_HOSTING_SERVICE_ID);
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  const empty = totals.lines.length === 0;

  return (
    <Dialog open={open} onClose={onClose} title="Your order">
      {empty ? (
        <div className="py-10">
          <p className="text-lg">Nothing here yet.</p>
          <p className="mt-1 text-mist">Add a package or a service and it lands here with its price.</p>
          <button className="btn btn-ghost mt-6" onClick={onClose}>Keep browsing</button>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {totals.lines.map(l => (
              <li key={l.service.id} className="card !rounded-2xl p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold">{l.service.tier ? `${l.service.name} package` : l.service.name}</p>
                    <p className="text-sm text-mist">
                      {l.pending ? 'Priced after a short chat' : `${ngn(l.unitNGN)} each`}
                      {!l.pending && !quoteMode && isRange(l.service.priceNGN) && ` (up to ${ngn(hi(l.service.priceNGN))})`}
                    </p>
                  </div>
                  <p className={`figure shrink-0 text-lg ${l.pending ? 'text-alert' : ''}`}>{l.pending ? 'To discuss' : l.totalNGN === 0 ? 'Free' : ngn(l.totalNGN)}</p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <Stepper value={l.line.quantity} label={l.service.name} onChange={n => dispatch({ type: 'qty', serviceId: l.service.id, quantity: n })} />
                  {quoteMode && (
                    <label className="relative w-40">
                      <span className="sr-only">Agreed price per unit for {l.service.name}</span>
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-mist">₦</span>
                      <input type="number" min={0} inputMode="numeric" className="field py-1.5 pl-7 text-sm" placeholder={String(lo(l.service.priceNGN))}
                        value={l.line.agreedNGN ?? ''} onChange={e => dispatch({ type: 'agreed', serviceId: l.service.id, value: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)) })} />
                    </label>
                  )}
                </div>
                {quoteMode && (
                  <textarea rows={3} aria-label={`What's included in ${l.service.name}, printed on the invoice`} className="field mt-3 text-sm"
                    value={l.line.contents ?? (l.service.includes ?? [l.service.pitch]).join('\n')}
                    onChange={e => dispatch({ type: 'contents', serviceId: l.service.id, value: e.target.value })} />
                )}
              </li>
            ))}
          </ul>

          {needsHosting && (
            <div className="mt-4 rounded-2xl border border-peri/30 bg-peri/10 p-4 text-sm">
              <p>Your website needs somewhere to live. Pick one:</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="btn btn-ghost py-2 px-3 text-sm" onClick={() => dispatch({ type: 'qty', serviceId: HOSTING_SERVICE_ID, quantity: 1 })}>Custom domain + hosting</button>
                <button className="btn btn-ghost py-2 px-3 text-sm" onClick={() => dispatch({ type: 'qty', serviceId: FREE_HOSTING_SERVICE_ID, quantity: 1 })}>Free hosting</button>
              </div>
            </div>
          )}

          <div className="mt-6 border-t border-line pt-5">
            <p className="text-sm text-mist">{totals.pendingCount ? 'Subtotal, before items we discuss' : quoteMode ? 'Quoted total' : 'Estimated total'}</p>
            <p className="figure mt-1 text-5xl">{ngn(totals.ngn)}</p>
            <p className="mt-1 text-mist">about {usd(Math.round(totals.usd))}{totals.ngnMax > totals.ngn && `, up to ${ngn(totals.ngnMax)} depending on scope`}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {PAYMENT_TERMS.map(t => (
                <div key={t.share} className="rounded-2xl bg-white/5 p-3">
                  <p className="figure text-xl">{ngn(totals.ngn * t.share / 100)}</p>
                  <p className="text-mist">{t.share}% {t.when}</p>
                </div>
              ))}
            </div>
            <button className="btn btn-pink mt-6 w-full py-4 text-base" onClick={onCheckout}>Get my invoice</button>
            <button className={`mt-3 w-full text-center text-sm ${armed ? 'text-alert' : 'text-mist hover:text-snow'}`}
              onClick={() => { if (armed) { dispatch({ type: 'clear' }); setArmed(false); } else setArmed(true); }}>
              {armed ? 'Tap again to clear everything' : 'Start over'}
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}
