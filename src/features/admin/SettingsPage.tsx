import type { SiteContent } from '../../data/site';
import { PageTitle } from './Dashboard';
import OrderEmails from './OrderEmails';
import { Area, Field, NumberField, Panel, replaceAt, type Draft } from './fields';

export default function SettingsPage({ draft: d, edit }: Draft<SiteContent>) {
  const contact = (patch: Partial<SiteContent['contact']>) => edit(c => ({ ...c, contact: { ...c.contact, ...patch } }));
  const invoice = (patch: Partial<SiteContent['invoice']>) => edit(c => ({ ...c, invoice: { ...c.invoice, ...patch } }));
  const shares = d.payment.reduce((a, p) => a + p.share, 0);

  return (
    <>
      <PageTitle title="Settings" intro="Contact details, money and the invoice." />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Panel title="Contact">
          <div className="grid gap-3">
            <Field label="WhatsApp number, as shown" value={d.contact.whatsappDisplay} onChange={whatsappDisplay => contact({ whatsappDisplay })} />
            <Field label="WhatsApp link" type="url" value={d.contact.whatsappLink} onChange={whatsappLink => contact({ whatsappLink })} />
            <Field label="Email" type="email" value={d.contact.email} onChange={email => contact({ email })} />
            <Field label="Instagram link" type="url" value={d.contact.instagramLink} onChange={instagramLink => contact({ instagramLink })} />
            <Field label="Portfolio link" type="url" value={d.contact.portfolio} onChange={portfolio => contact({ portfolio })} />
          </div>
        </Panel>
        <div className="grid gap-4">
          <OrderEmails />
          <Panel title="Exchange rate" hint="Only used to work out a dollar price for services that do not have one yet.">
            <NumberField label="Naira for 1 US dollar" step="any" value={d.ngnPerUsd} onChange={ngnPerUsd => edit(c => ({ ...c, ngnPerUsd }))} />
          </Panel>
          <Panel title="Payment split">
            <div className="grid gap-3">
              {d.payment.map((p, i) => (
                <div key={i} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
                  <NumberField label="Share (%)" max={100} value={p.share} onChange={share => edit({ ...d, payment: replaceAt(d.payment, i, { ...p, share }) })} />
                  <Field label="When it's due" value={p.when} onChange={when => edit({ ...d, payment: replaceAt(d.payment, i, { ...p, when }) })} />
                </div>
              ))}
              {shares !== 100 && <p className="text-sm text-alert">The shares add up to {shares}%, not 100%.</p>}
            </div>
          </Panel>
          <Panel title="Invoice">
            <div className="grid gap-3">
              <Field label="Line under your name" value={d.invoice.tagline} onChange={tagline => invoice({ tagline })} />
              <Area label="Estimate note" rows={3} value={d.invoice.note} onChange={note => invoice({ note })} />
              <Field label="Thank-you line" value={d.invoice.thanks} onChange={thanks => invoice({ thanks })} />
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
