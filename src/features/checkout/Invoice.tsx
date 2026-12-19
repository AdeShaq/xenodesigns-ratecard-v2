import { forwardRef } from 'react';
import { CONTACT, PAYMENT_TERMS } from '../../data/contact';
import { ngn, usd } from '../../lib/money';
import type { Totals } from '../../lib/pricing';
import type { ClientInfo } from '../../lib/types';

interface Props {
  totals: Totals;
  client: ClientInfo;
  number: string;
  date: Date;
  quoteMode: boolean;
}

/** Fixed 794px (A4 at 96dpi) so the exported PDF/PNG is identical on every device. */
const Invoice = forwardRef<HTMLDivElement, Props>(({ totals, client, number, date, quoteMode }, ref) => {
  const pending = totals.pendingCount > 0;
  return (
    <div ref={ref} className="w-[794px] bg-white text-ink p-14 font-sans [&_.text-mist]:text-ink-soft" style={{ minHeight: 1123 }}>
      <header className="flex items-start justify-between">
        <div>
          <p className="relative display text-4xl leading-none">
            XENODESIGNS
            <span aria-hidden className="overprint absolute left-[3px] top-[2px]">XENODESIGNS</span>
          </p>
          <p className="mt-2 text-ink-soft">Design and development studio</p>
        </div>
        <div className="text-right">
          <p className="display text-2xl">{quoteMode ? 'Quote' : 'Estimate invoice'}</p>
          <p className="mt-2 text-sm">{number}</p>
          <p className="text-sm text-ink-soft">{date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
      </header>

      <section className="mt-12 grid grid-cols-2 gap-8 text-sm">
        <div>
          <p className="text-ink-soft">For</p>
          <p className="mt-1 text-base font-semibold">{client.name}</p>
          {client.company && <p>{client.company}</p>}
          <p>{client.email}</p>
        </div>
        <div>
          <p className="text-ink-soft">From</p>
          <p className="mt-1 text-base font-semibold">XENODESIGNS</p>
          <p>{CONTACT.email}</p>
          <p>{CONTACT.whatsappDisplay}</p>
        </div>
      </section>

      <table className="mt-10 w-full text-sm">
        <thead>
          <tr className="border-b-2 border-ink text-left">
            <th className="py-2 font-semibold">Service</th>
            <th className="py-2 font-semibold text-right w-28">Unit</th>
            <th className="py-2 font-semibold text-center w-14">Qty</th>
            <th className="py-2 font-semibold text-right w-32">Amount</th>
          </tr>
        </thead>
        <tbody>
          {totals.lines.map(l => {
            const contents = l.line.contents !== undefined ? l.line.contents.split('\n').filter(Boolean) : (l.service.includes ?? [l.service.pitch]);
            const opts = (l.service.options ?? []).filter(o => l.line.optionIds.includes(o.id));
            return (
              <tr key={l.service.id} className="border-b border-ink-faint align-top">
                <td className="py-3 pr-4">
                  <p className="font-semibold">{l.service.tier ? `${l.service.name} brand package` : l.service.name}</p>
                  <p className="mt-1 text-ink-soft text-[13px] leading-snug">{contents.join(', ')}</p>
                  {opts.map(o => <p key={o.id} className="mt-1 text-[13px]">+ {o.label}</p>)}
                  {l.line.note.trim() && (
                    <p className="mt-2 text-[13px] border-l-2 border-pink pl-2">Brief: {l.line.note.trim()}</p>
                  )}
                </td>
                <td className="py-3 text-right figure text-base">{l.pending ? '—' : ngn(l.unitNGN)}</td>
                <td className="py-3 text-center figure text-base">{l.line.quantity}</td>
                <td className="py-3 text-right figure text-base">{l.pending ? 'To discuss' : ngn(l.totalNGN)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <section className="mt-8 flex justify-between gap-10">
        <div className="text-sm max-w-xs">
          <p className="font-semibold">Payment</p>
          {PAYMENT_TERMS.map(t => <p key={t.share} className="text-ink-soft"><span className="figure text-ink">{t.share}%</span> {t.when}</p>)}
          {!quoteMode && <p className="mt-3 text-ink-soft">This is an estimate. We confirm the final price after a short consultation. Third-party costs such as domains or stock assets may be extra.</p>}
        </div>
        <div className="w-72 text-right">
          <p className="text-sm text-ink-soft">{pending ? 'Subtotal (items to discuss excluded)' : 'Total'}</p>
          <p className="relative figure text-5xl font-bold leading-tight">
            {ngn(totals.ngn)}
            <span aria-hidden className="overprint absolute right-[-3px] top-[2px]">{ngn(totals.ngn)}</span>
          </p>
          <p className="text-sm text-ink-soft">about {usd(Math.round(totals.usd))}</p>
          {!quoteMode && totals.ngnMax > totals.ngn && <p className="text-sm text-ink-soft">up to {ngn(totals.ngnMax)} depending on scope</p>}
        </div>
      </section>

      <footer className="mt-16 pt-4 border-t border-ink-faint text-xs text-ink-soft flex justify-between">
        <p>Thank you for choosing XENODESIGNS.</p>
        <p>{CONTACT.portfolio.replace('https://', '')}</p>
      </footer>
    </div>
  );
});
Invoice.displayName = 'Invoice';
export default Invoice;
