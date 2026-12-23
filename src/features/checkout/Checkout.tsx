import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import Dialog from '../../components/ui/Dialog';
import { COUNTRIES, countryName } from '../../lib/country';
import { submitOrder } from '../../lib/orders';
import { makeInvoiceNumber } from '../../lib/pricing';
import { useStore } from '../../lib/store';
import type { ClientInfo } from '../../lib/types';
import { download, pngBlob, renderPng, savePdf } from './export';
import Invoice from './Invoice';

const STEPS = ['Your details', 'Your invoice'] as const;
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export default function Checkout({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { totals, quoteMode, site, money, currency, country, setCountry, seenCountry } = useStore();
  const phone = usePhone();
  const [step, setStep] = useState(0);
  const [client, setClient] = useState<ClientInfo>({ name: '', company: '', email: '', phone: '' });
  const [touched, setTouched] = useState(false);
  const [meta, setMeta] = useState(() => ({ id: crypto.randomUUID(), number: makeInvoiceNumber(), date: new Date() }));
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [sent, setSent] = useState(false);
  const [accepted, setAccepted] = useState(false);

  // New checkout = new invoice number; it stays fixed while the dialog is open.
  useEffect(() => {
    if (open) { setStep(0); setSent(false); setAccepted(false); setMeta({ id: crypto.randomUUID(), number: makeInvoiceNumber(), date: new Date() }); setStatus(''); }
  }, [open]);

  const errors = {
    name: client.name.trim() ? '' : 'Add your name so we know who to reply to.',
    email: emailOk(client.email) ? '' : 'Enter an email like name@example.com.',
  };
  // A quote is filled in by the studio, so there is no client on screen to accept anything.
  const countryOk = quoteMode || !!country;
  const detailsOk = countryOk && !errors.name && !errors.email && (accepted || quoteMode);
  const file = `${meta.number}`;
  const invoiceRef = useRef<HTMLDivElement>(null);

  // Never blocks the invoice: if this fails it is tried again when they send or download it.
  const record = async () => {
    try { await submitOrder(meta.id, meta.number, client, totals, quoteMode, accepted, currency, quoteMode ? null : country, seenCountry); setSent(true); } catch { setSent(false); }
  };

  const run = async (label: string, fn: () => Promise<void>) => {
    if (!invoiceRef.current) return;
    setBusy(label); setStatus('');
    if (!sent) void record();
    try { await fn(); } catch { setStatus('Export failed. Try again, or take a screenshot of the invoice.'); }
    finally { setBusy(null); }
  };

  const message = () => {
    let m = `Hi XENODESIGNS, I'm ${client.name.trim()}${client.company ? ` from ${client.company.trim()}` : ''}.\n`;
    m += `Here's my order (${meta.number}):\n\n`;
    for (const l of totals.lines) {
      m += `• ${(l.service.tier ? `${l.service.name} package` : l.service.name)}${l.line.quantity > 1 ? ` ×${l.line.quantity}` : ''}: ${l.pending ? 'to discuss' : money(l.total)}\n`;
      if (l.line.note.trim()) m += `   Brief: ${l.line.note.trim()}\n`;
    }
    m += `\n${quoteMode ? 'Total' : totals.pendingCount ? 'Estimated subtotal' : 'Estimated total'}: ${money(totals.total)}\nEmail: ${client.email.trim()}`;
    if (!quoteMode && country) m += `\nCountry: ${countryName(country)}`;
    if (accepted) m += `\nI accepted the terms (version ${site.terms.updated}).`;
    return m;
  };

  const sendWhatsApp = () => run('wa', async () => {
    const blob = await pngBlob(invoiceRef.current!);
    const f = new File([blob], `${file}.png`, { type: 'image/png' });
    // Phones that support file sharing get the invoice attached directly.
    if (navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f], text: message() }); return; } catch { /* cancelled: fall through */ }
    }
    download(URL.createObjectURL(blob), `${file}.png`);
    window.open(`${site.contact.whatsappLink}?text=${encodeURIComponent(message())}`, '_blank', 'noopener');
    setStatus('Invoice image saved. Attach it to the WhatsApp chat that just opened.');
  });

  // Email links can't carry files, so the PDF is saved for the client to attach.
  const sendEmail = () => run('mail', async () => {
    await savePdf(invoiceRef.current!, `${file}.pdf`);
    window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(`Order ${meta.number} from ${client.name.trim()}`)}&body=${encodeURIComponent(message())}`;
    setStatus('Invoice saved as a PDF and your email app opened. Attach the PDF, then send.');
  });

  return (
    <Dialog open={open} onClose={onClose} title={step === 1 ? 'Your invoice' : 'Get your invoice'} wide={step === 1}
      footer={step === 1 && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn btn-accent col-span-2 py-3.5 sm:col-span-1" disabled={!!busy} onClick={sendWhatsApp}>{busy === 'wa' ? 'Preparing…' : 'Send on WhatsApp'}</button>
            <button className="btn btn-ghost col-span-2 sm:col-span-1" disabled={!!busy} onClick={sendEmail}>{busy === 'mail' ? 'Preparing…' : 'Send by email'}</button>
          </div>
          <div className="mt-2 flex justify-center gap-5 text-sm text-mist">
            <button className="py-1 underline underline-offset-4 hover:text-snow" disabled={!!busy} onClick={() => run('pdf', () => savePdf(invoiceRef.current!, `${file}.pdf`))}>{busy === 'pdf' ? 'Saving…' : 'Save PDF'}</button>
            <button className="py-1 underline underline-offset-4 hover:text-snow" disabled={!!busy} onClick={() => run('png', async () => download(await renderPng(invoiceRef.current!), `${file}.png`))}>{busy === 'png' ? 'Saving…' : 'Save image'}</button>
            <button className="py-1 underline underline-offset-4 hover:text-snow" onClick={() => setStep(0)}>Edit details</button>
          </div>
          <p className={`text-sm text-mist ${status ? 'mt-2' : ''}`} role="status">{status}</p>
        </>
      )}>
      <ol className="flex gap-2 mb-6" aria-label="Steps">
        {STEPS.map((s, i) => (
          (
            <li key={s} className={`flex-1 border-t-[3px] pt-2 text-sm ${i <= step ? 'border-bright text-snow' : 'border-line text-mist'}`} aria-current={i === step ? 'step' : undefined}>
              {s}
            </li>
          )
        ))}
      </ol>

      {step === 0 && (
        <form className="space-y-4" noValidate onSubmit={e => { e.preventDefault(); setTouched(true); if (detailsOk) { setStep(1); void record(); } }}>
          {([
            ['name', 'Your name', 'text', 'name'],
            ['company', 'Company or brand (optional)', 'text', 'organization'],
            ['email', 'Email', 'email', 'email'],
            ['phone', 'WhatsApp number (optional)', 'tel', 'tel'],
          ] as const).map(([key, label, type, ac]) => {
            const err = touched && (key === 'name' || key === 'email') ? errors[key] : '';
            return (
              <div key={key}>
                <label htmlFor={`c-${key}`} className="font-medium">{label}</label>
                <input
                  id={`c-${key}`}
                  type={type}
                  autoComplete={ac}
                  maxLength={key === 'phone' ? 40 : 120}
                  className={`field mt-1.5 ${err ? '!border-alert' : ''}`}
                  value={client[key]}
                  aria-invalid={!!err}
                  aria-describedby={err ? `c-${key}-err` : undefined}
                  onChange={e => setClient(c => ({ ...c, [key]: e.target.value }))}
                />
                {err && <p id={`c-${key}-err`} className="mt-1 text-sm text-alert">{err}</p>}
              </div>
            );
          })}
          {!quoteMode && (
            <div>
              <label htmlFor="c-country" className="font-medium">Country your business is based in</label>
              <select id="c-country" autoComplete="country" className={`field mt-1.5 ${touched && !countryOk ? '!border-alert' : ''}`} value={country ?? ''} aria-invalid={touched && !countryOk} aria-describedby="c-country-note" onChange={e => setCountry(e.target.value)}>
                <option value="" disabled>Choose your country</option>
                <option value="NG">Nigeria</option>
                {COUNTRIES.filter(c => c.code !== 'NG').map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
              {touched && !countryOk && <p className="mt-1 text-sm text-alert">Choose your country so we show the right prices.</p>}
              <p id="c-country-note" role="status" className="mt-1 text-sm text-mist">{currency === 'NGN' ? 'Clients in Nigeria are priced in naira.' : 'Clients outside Nigeria are priced in US dollars.'}</p>
            </div>
          )}
          <div className="rounded-2xl bg-white/5 p-4 text-sm text-mist">
            <p className="flex items-baseline justify-between gap-4 text-base text-snow"><span>{quoteMode ? 'Total' : 'Estimated total'}</span><span className="figure text-2xl">{money(totals.total)}</span></p>
            {!quoteMode && <p className="mt-2">This is an estimate, not a bill. We agree the final price with you before any work starts, then it is {site.payment.map(p => `${p.share}% ${p.when}`).join(' and ')}.</p>}
            {totals.pendingCount > 0 && <p className="mt-2 text-sky">{totals.pendingCount} item{totals.pendingCount > 1 ? 's' : ''} with a note will be priced with you.</p>}
          </div>
          {!quoteMode && (
            <div>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[var(--color-bright)]" checked={accepted} aria-invalid={touched && !accepted} onChange={e => setAccepted(e.target.checked)} />
                <span>I have read and accept the <a className="underline underline-offset-4" href="#/terms" target="_blank" rel="noreferrer">terms and privacy notice</a>.</span>
              </label>
              {touched && !accepted && <p className="mt-1 text-sm text-alert" role="alert">Accept the terms to get your invoice.</p>}
            </div>
          )}
          <button type="submit" className="btn btn-accent w-full py-4 text-base">Show my invoice</button>
          <p className="text-center text-sm text-mist">No payment now. We keep these details to follow up, and only the studio sees them.</p>
        </form>
      )}

      {step === 1 && (phone ? (
        <>
          <div className="overflow-hidden rounded-xl"><Invoice compact client={client} number={meta.number} date={meta.date} /></div>
          {/* The full-size sheet that gets exported. */}
          <div className="fixed top-0 -left-[9999px]" aria-hidden><Invoice ref={invoiceRef} client={client} number={meta.number} date={meta.date} /></div>
        </>
      ) : (
        <ScaledPreview><Invoice ref={invoiceRef} client={client} number={meta.number} date={meta.date} /></ScaledPreview>
      ))}
    </Dialog>
  );
}

function usePhone() {
  const query = '(max-width: 639px)';
  return useSyncExternalStore(
    cb => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); },
    () => matchMedia(query).matches,
  );
}

/** Shrinks the fixed-width invoice to fit the drawer without changing what gets exported. */
function ScaledPreview({ children }: { children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [h, setH] = useState<number>();
  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => {
      const s = Math.min(1, outer.current!.clientWidth / 794);
      setScale(s);
      setH(inner.current!.offsetHeight * s);
    });
    ro.observe(outer.current!);
    ro.observe(inner.current!);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} className="w-full overflow-hidden rounded-xl" style={{ height: h }}>
      <div ref={inner} style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: 794 }}>{children}</div>
    </div>
  );
}
