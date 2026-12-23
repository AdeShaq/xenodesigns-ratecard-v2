import { forwardRef } from 'react';
import { useStore } from '../../lib/store';
import type { ClientInfo } from '../../lib/types';

interface Props {
  client: ClientInfo;
  number: string;
  date: Date;
  /** Phone layout for reading on screen. Exports always use the full sheet. */
  compact?: boolean;
}

/** The full sheet is 794px wide (A4 at 96dpi), so exports look the same from every device. Height follows the content. */
const Invoice = forwardRef<HTMLDivElement, Props>(({ client, number, date, compact }, ref) => {
  const { totals, quoteMode, money, currency, site: { contact, payment, invoice } } = useStore();
  const pad = compact ? 'px-5' : 'px-12';
  const day = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div ref={ref} className={`bg-white font-sans text-ink ${compact ? 'w-full' : 'w-[794px]'}`}>
      <header className={`bg-accent text-white ${pad} ${compact ? 'space-y-4 py-5' : 'flex items-start justify-between py-9'}`}>
        <div>
          <p className={`display leading-none ${compact ? 'text-2xl' : 'text-4xl'}`}>XENODESIGNS</p>
          <p className={`mt-2 ${compact ? 'text-sm' : ''}`}>{invoice.tagline}</p>
        </div>
        <div className={compact ? '' : 'text-right'}>
          <p className={`display ${compact ? 'text-lg' : 'text-2xl'}`}>{quoteMode ? 'Quote' : 'Estimate invoice'}</p>
          <p className="mt-1.5 text-sm">{number}{compact ? `, ${day}` : ''}</p>
          {!compact && <p className="text-sm">{day}</p>}
        </div>
      </header>

      <section className={`grid gap-6 ${pad} ${compact ? 'grid-cols-1 pt-5' : 'grid-cols-2 pt-9'}`}>
        <div>
          <p className="text-sm text-ink-soft">For</p>
          <p className="mt-0.5 text-lg font-semibold">{client.name}</p>
          {client.company && <p>{client.company}</p>}
          <p className="break-words">{client.email}</p>
          {client.phone && <p>{client.phone}</p>}
        </div>
        <div>
          <p className="text-sm text-ink-soft">From</p>
          <p className="mt-0.5 text-lg font-semibold">XENODESIGNS</p>
          <p>{contact.email}</p>
          <p>{contact.whatsappDisplay}</p>
        </div>
      </section>

      <section className={`${pad} ${compact ? 'mt-6' : 'mt-9'}`}>
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th className="py-2 font-semibold">Service</th>
              {!compact && <th className="w-32 py-2 text-right font-semibold">{quoteMode ? 'Unit' : 'Est. unit'}</th>}
              {!compact && <th className="w-16 py-2 text-center font-semibold">Qty</th>}
              <th className={`py-2 text-right font-semibold ${compact ? '' : 'w-36'}`}>{quoteMode ? 'Amount' : 'Estimate'}</th>
            </tr>
          </thead>
          <tbody>
            {totals.lines.map(l => {
              const contents = l.line.contents !== undefined ? l.line.contents.split('\n').filter(Boolean) : (l.service.includes ?? [l.service.pitch]);
              const extras = (l.service.options ?? []).filter(o => l.line.optionIds.includes(o.id));
              return (
                <tr key={l.service.id} className="border-b border-ink-faint align-top">
                  <td className="py-3.5 pr-4">
                    <p className="text-[17px] font-semibold leading-snug">{l.service.tier ? `${l.service.name} package` : l.service.name}</p>
                    {compact && l.line.quantity > 1 && <p className="text-sm">{l.line.quantity} × {l.pending ? 'to discuss' : money(l.unit)}</p>}
                    <p className="mt-1 text-sm leading-snug text-ink-soft">{contents.join(', ')}</p>
                    {extras.map(o => <p key={o.id} className="mt-1 text-sm">+ {o.label}</p>)}
                    {l.line.note.trim() && <p className="mt-2 border-l-[3px] border-accent pl-2.5 text-sm">Brief: {l.line.note.trim()}</p>}
                  </td>
                  {!compact && <td className="figure py-3.5 text-right text-[17px]">{l.pending ? '' : money(l.unit)}</td>}
                  {!compact && <td className="figure py-3.5 text-center text-[17px]">{l.line.quantity}</td>}
                  <td className="figure whitespace-nowrap py-3.5 text-right text-[17px]">{l.pending ? 'To discuss' : l.total === 0 ? 'Free' : money(l.total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className={`${pad} flex ${compact ? 'mt-6 flex-col-reverse gap-6' : 'mt-8 items-start justify-between gap-10'}`}>
        <div className={compact ? '' : 'max-w-[300px]'}>
          <p className="font-semibold">Payment</p>
          {payment.map((p, i) => (
            <p key={i} className="mt-1 text-sm"><span className="figure">{p.share}%</span> {p.when}: <span className="figure whitespace-nowrap">{money(totals.total * p.share / 100)}</span></p>
          ))}
          {!quoteMode && <p className="mt-3 text-sm text-ink-soft">{invoice.note}</p>}
        </div>
        <div className={`rounded-2xl bg-ink text-white ${compact ? 'p-5' : 'min-w-[320px] p-6 text-right'}`}>
          <p>{totals.pendingCount ? 'Estimated subtotal, before items to discuss' : quoteMode ? 'Total' : 'Estimated total'}</p>
          <p className="figure mt-1 text-[44px] leading-none">{money(totals.total)}</p>
          <p className="mt-2 text-sm">{currency === 'NGN' ? 'Nigerian naira, price list for Nigeria' : 'US dollars, international price list'}</p>
          {!quoteMode && totals.max > totals.total && <p className="text-sm">up to {money(totals.max)} depending on scope</p>}
        </div>
      </section>

      <footer className={`mt-8 flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-ink-faint py-5 text-sm text-ink-soft ${pad}`}>
        <p>{invoice.thanks} Terms: xenodesigns-ratecard-v2.vercel.app/#/terms</p>
        <p>{contact.portfolio.replace(/^https?:\/\//, '')}</p>
      </footer>
    </div>
  );
});
Invoice.displayName = 'Invoice';
export default Invoice;
