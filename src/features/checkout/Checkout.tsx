import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import Dialog from '../../components/ui/Dialog';
import { ngn } from '../../lib/money';
import { submitOrder } from '../../lib/orders';
import { makeInvoiceNumber } from '../../lib/pricing';
import { useStore } from '../../lib/store';
import type { ClientInfo } from '../../lib/types';
import { download, pngBlob, renderPng, savePdf } from './export';
import Invoice from './Invoice';

const STEPS = ['Check', 'Your details', 'Invoice'] as const;
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export default function Checkout({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { totals, quoteMode, site } = useStore();
  const phone = usePhone();
  const [step, setStep] = useState(quoteMode ? 1 : 0);
  const [agreed, setAgreed] = useState(false);
  const [client, setClient] = useState<ClientInfo>({ name: '', company: '', email: '', phone: '' });
  const [touched, setTouched] = useState(false);
  const [meta, setMeta] = useState(() => ({ id: crypto.randomUUID(), number: makeInvoiceNumber(), date: new Date() }));
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [sent, setSent] = useState(false);

  // New checkout = new invoice number; it stays fixed while the dialog is open.
  useEffect(() => {
    if (open) { setStep(quoteMode ? 1 : 0); setSent(false); setMeta({ id: crypto.randomUUID(), number: makeInvoiceNumber(), date: new Date() }); setStatus(''); }
  }, [open, quoteMode]);

  const errors = {
    name: client.name.trim() ? '' : 'Add your name so we know who to reply to.',
    email: emailOk(client.email) ? '' : 'Enter an email like name@example.com.',
  };
  const detailsOk = !errors.name && !errors.email;
  const file = `${meta.number}`;
  const invoiceRef = useRef<HTMLDivElement>(null);

  // Never blocks the invoice: if this fails it is tried again when they send or download it.
  const record = async () => {
    try { await submitOrder(meta.id, meta.number, client, totals, quoteMode); setSent(true); } catch { setSent(false); }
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
      m += `• ${(l.service.tier ? `${l.service.name} package` : l.service.name)}${l.line.quantity > 1 ? ` ×${l.line.quantity}` : ''}: ${l.pending ? 'to discuss' : ngn(l.totalNGN)}\n`;
      if (l.line.note.trim()) m += `   Brief: ${l.line.note.trim()}\n`;
    }
    m += `\n${totals.pendingCount ? 'Subtotal' : 'Total'}: ${ngn(totals.ngn)}\nEmail: ${client.email.trim()}`;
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

  return (
    <Dialog open={open} onClose={onClose} title={step === 2 ? 'Your invoice' : 'Get your invoice'} wide={step === 2}
      footer={step === 2 && (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
            <button className="btn btn-accent col-span-2 sm:col-span-1" disabled={!!busy} onClick={sendWhatsApp}>{busy === 'wa' ? 'Preparing…' : 'Send on WhatsApp'}</button>
            <button className="btn btn-ghost" disabled={!!busy} onClick={() => run('pdf', () => savePdf(invoiceRef.current!, `${file}.pdf`))}>{busy === 'pdf' ? 'Saving…' : 'PDF'}</button>
            <button className="btn btn-ghost" disabled={!!busy} onClick={() => run('png', async () => download(await renderPng(invoiceRef.current!), `${file}.png`))}>{busy === 'png' ? 'Saving…' : 'Image'}</button>
            <button className="btn col-span-2 !py-1 text-sm text-mist underline underline-offset-4 sm:col-span-1" onClick={() => setStep(1)}>Edit details</button>
          </div>
          <p className={`text-sm text-mist ${status ? 'mt-2' : ''}`} role="status">{status}</p>
        </>
      )}>
      <ol className="flex gap-2 mb-6" aria-label="Steps">
        {STEPS.map((s, i) => (
          (!quoteMode || i > 0) && (
            <li key={s} className={`flex-1 border-t-[3px] pt-2 text-sm ${i <= step ? 'border-bright text-snow' : 'border-line text-mist'}`} aria-current={i === step ? 'step' : undefined}>
              {s}
            </li>
          )
        ))}
      </ol>

      {step === 0 && (
        <div className="space-y-5">
          <p className="text-lg">Your total so far is <strong className="figure text-2xl font-normal">{ngn(totals.ngn)}</strong>.</p>
          <ul className="space-y-3 text-mist">
            <li>This is an estimate. We confirm a fixed price with you after a short chat about scope.</li>
            <li>Costs outside our control, like domain names, hosting plans or stock assets, can change the total.</li>
            {totals.pendingCount > 0 && <li className="text-sky">{totals.pendingCount} item{totals.pendingCount > 1 ? 's' : ''} with a brief will be priced in that chat.</li>}
            {site.payment.map((p, i) => <li key={i}>{p.share}% {p.when}: {ngn(totals.ngn * p.share / 100)}.</li>)}
          </ul>
          <label className="flex items-start gap-3 cursor-pointer rounded-2xl bg-white/5 p-4">
            <input type="checkbox" className="mt-1 size-5 accent-[var(--color-bright)]" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
            <span>I understand this is an estimate and agree to the payment terms.</span>
          </label>
          <button className="btn btn-accent w-full" disabled={!agreed} onClick={() => setStep(1)}>Continue</button>
        </div>
      )}

      {step === 1 && (
        <form className="space-y-4" noValidate onSubmit={e => { e.preventDefault(); setTouched(true); if (detailsOk) { setStep(2); void record(); } }}>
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
          <p className="text-sm text-mist">We keep these details with your order so we can follow up. They are only seen by the studio.</p>
          <div className="flex gap-3 pt-2">
            {!quoteMode && <button type="button" className="btn btn-ghost" onClick={() => setStep(0)}>Back</button>}
            <button type="submit" className="btn btn-accent flex-1">Show invoice</button>
          </div>
        </form>
      )}

      {step === 2 && (phone ? (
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
