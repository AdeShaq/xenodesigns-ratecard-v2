import { useCallback, useEffect, useState } from 'react';
import Magnet from '../../components/reactbits/Magnet';
import CountFigure from '../../components/ui/CountFigure';
import { FREE_HOSTING_SERVICE_ID, HOSTING_SERVICE_ID, PAYMENT_TERMS, WEB_SERVICE_IDS } from '../../data/contact';
import { ngn, usd } from '../../lib/money';
import { useStore } from '../../lib/store';

/** The running order, styled as a till slip. Used in the desktop sidebar and the mobile sheet. */
export default function OrderSlip({ onCheckout }: { onCheckout: () => void }) {
  const { totals, order, dispatch, quoteMode } = useStore();
  const fmtN = useCallback((n: number) => ngn(n), []);
  const fmtU = useCallback((n: number) => usd(Math.round(n)), []);
  const has = (id: string) => order.some(l => l.serviceId === id);
  const needsHosting = WEB_SERVICE_IDS.some(has) && !has(HOSTING_SERVICE_ID) && !has(FREE_HOSTING_SERVICE_ID);
  const empty = totals.lines.length === 0;
  // Two-tap clear instead of a blocking confirm() dialog.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);

  return (
    <div>
      <div className="bg-sheet px-5 pt-5 pb-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-bold">Your order</h2>
          {!empty && (
            <button
              className={`text-sm underline underline-offset-4 ${armed ? 'text-alert' : 'text-ink-soft hover:text-ink'}`}
              onClick={() => { if (armed) { dispatch({ type: 'clear' }); setArmed(false); } else setArmed(true); }}
            >
              {armed ? 'Tap again to clear' : 'Start over'}
            </button>
          )}
        </div>

        {empty ? (
          <p className="mt-4 text-ink-soft">Nothing here yet. Add a service and its cost shows up on this slip.</p>
        ) : (
          <ul className="mt-4 space-y-2.5 border-b border-dashed border-ink-faint pb-4">
            {totals.lines.map(l => (
              <li key={l.service.id} className="flex justify-between gap-4 text-[15px]">
                <span className="min-w-0">
                  {l.service.description}
                  {l.line.quantity > 1 && <span className="text-ink-soft"> ×{l.line.quantity}</span>}
                </span>
                <span className={`figure shrink-0 ${l.pending ? 'text-alert' : ''}`}>
                  {l.pending ? 'To discuss' : l.totalNGN === 0 ? 'Free' : ngn(l.totalNGN)}
                </span>
              </li>
            ))}
          </ul>
        )}

        {needsHosting && (
          <div className="mt-4 rounded-sm bg-paper p-3 text-sm">
            <p>Websites need somewhere to live. Add one:</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button className="btn btn-line py-1.5 px-3 text-sm" onClick={() => dispatch({ type: 'qty', serviceId: HOSTING_SERVICE_ID, quantity: 1 })}>Custom domain + hosting</button>
              <button className="btn btn-line py-1.5 px-3 text-sm" onClick={() => dispatch({ type: 'qty', serviceId: FREE_HOSTING_SERVICE_ID, quantity: 1 })}>Free hosting</button>
            </div>
          </div>
        )}

        <div className="mt-5">
          <p className="text-sm text-ink-soft">{totals.pendingCount ? 'Subtotal, before items we discuss' : quoteMode ? 'Quoted total' : 'Estimated total'}</p>
          <p className="relative mt-1 leading-none">
            <CountFigure value={totals.ngn} format={fmtN} className="figure text-[3.25rem] font-bold" />
            <span aria-hidden className="overprint figure absolute left-[3px] top-[2px] text-[3.25rem] font-bold pointer-events-none">
              <CountFigure value={totals.ngn} format={fmtN} />
            </span>
          </p>
          <p className="mt-2 text-ink-soft">
            about <CountFigure value={totals.usd} format={fmtU} />
            {totals.ngnMax > totals.ngn && <> &nbsp;/ up to {ngn(totals.ngnMax)} depending on scope</>}
          </p>
        </div>

        <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          {PAYMENT_TERMS.map(t => (
            <div key={t.share} className="contents">
              <dt className="figure text-base">{t.share}%</dt>
              <dd className="text-ink-soft">{t.when}</dd>
            </div>
          ))}
        </dl>

        <Magnet padding={40} magnetStrength={4} wrapperClassName="mt-6 block w-full" innerClassName="w-full">
          <button className="btn btn-ink w-full py-3.5 text-base" disabled={empty} onClick={onCheckout}>
            Get my invoice
          </button>
        </Magnet>
      </div>
      <div className="perf" aria-hidden />
    </div>
  );
}
