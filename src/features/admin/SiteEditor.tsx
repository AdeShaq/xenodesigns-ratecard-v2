import type { ReactNode } from 'react';
import type { SiteContent } from '../../data/site';
import { useStore } from '../../lib/store';
import { Area, Field, move, NumberField, RowTools, removeAt, replaceAt, useDraft } from './fields';

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="card mt-6 !rounded-2xl p-5">
    <h2 className="display text-xl">{title}</h2>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">{children}</div>
  </section>
);

export default function SiteEditor() {
  const { site, save } = useStore();
  const { draft: d, edit, bar } = useDraft<SiteContent>(site, x => x, v => save('site', v));
  /** Patches one group, e.g. set('hero', { badge }). */
  const set = <K extends 'hero' | 'overview' | 'cta' | 'contact' | 'invoice'>(key: K, patch: Partial<SiteContent[K]>) =>
    edit(cur => ({ ...cur, [key]: { ...cur[key], ...patch } }));
  const shares = d.payment.reduce((a, p) => a + p.share, 0);

  return (
    <>
      {bar()}
      <Group title="Top of the page">
        <Area label="Headline, one line per row" rows={3} className="sm:col-span-2" value={d.hero.headline.join('\n')} onChange={v => set('hero', { headline: v.split('\n') })} />
        <Area label="Intro" rows={3} className="sm:col-span-2" value={d.hero.intro} onChange={intro => set('hero', { intro })} />
        <Field label="Small label above the headline" value={d.hero.badge} onChange={badge => set('hero', { badge })} />
        <Field label="Delivered in" value={d.hero.delivery} onChange={delivery => set('hero', { delivery })} />
      </Group>

      <Group title="How it works">
        {d.steps.map((s, i) => (
          <div key={i} className="space-y-3 sm:col-span-2">
            <Field label={`Step ${i + 1}`} value={s.title} onChange={title => edit({ ...d, steps: replaceAt(d.steps, i, { ...s, title }) })} />
            <Area label="Text" value={s.text} onChange={text => edit({ ...d, steps: replaceAt(d.steps, i, { ...s, text }) })} />
          </div>
        ))}
      </Group>

      <Group title="Overview tiles">
        <Field label="Heading" value={d.overview.heading} onChange={heading => set('overview', { heading })} />
        <Field label="Intro" value={d.overview.intro} onChange={intro => set('overview', { intro })} />
        {d.overview.tiles.map((t, i) => {
          const tile = (patch: Partial<typeof t>) => set('overview', { tiles: replaceAt(d.overview.tiles, i, { ...t, ...patch }) });
          return (
            <div key={i} className="grid gap-3 rounded-xl border border-line p-4 sm:col-span-2 sm:grid-cols-2">
              <Field label="Label" value={t.label} onChange={label => tile({ label })} />
              <Field label="Title" value={t.title} onChange={title => tile({ title })} />
              <Field label="Text" className="sm:col-span-2" value={t.text} onChange={text => tile({ text })} />
            </div>
          );
        })}
      </Group>

      <Group title="Questions and answers">
        {d.faq.map((f, i) => (
          <div key={i} className="space-y-3 rounded-xl border border-line p-4 sm:col-span-2">
            <Field label="Question" value={f.q} onChange={q => edit({ ...d, faq: replaceAt(d.faq, i, { ...f, q }) })} />
            <Area label="Answer" rows={3} value={f.a} onChange={a => edit({ ...d, faq: replaceAt(d.faq, i, { ...f, a }) })} />
            <RowTools name={`question ${i + 1}`} index={i} count={d.faq.length} onMove={to => edit({ ...d, faq: move(d.faq, i, to) })} onRemove={() => edit({ ...d, faq: removeAt(d.faq, i) })} />
          </div>
        ))}
        <button className="btn btn-ghost justify-self-start py-2" onClick={() => edit({ ...d, faq: [...d.faq, { q: '', a: '' }] })}>Add a question</button>
      </Group>

      <Group title="Closing section">
        <Area label="Heading" value={d.cta.heading} onChange={heading => set('cta', { heading })} />
        <Area label="Text" value={d.cta.text} onChange={text => set('cta', { text })} />
      </Group>

      <Group title="Money">
        <NumberField label="Naira for 1 US dollar" step="any" value={d.ngnPerUsd} onChange={ngnPerUsd => edit({ ...d, ngnPerUsd })} />
        <p className="self-end pb-3 text-sm text-mist">Every dollar figure is worked out from this.</p>
        {d.payment.map((p, i) => (
          <div key={i} className="grid grid-cols-[6rem_1fr] gap-3 sm:col-span-2">
            <NumberField label="Share (%)" max={100} value={p.share} onChange={share => edit({ ...d, payment: replaceAt(d.payment, i, { ...p, share }) })} />
            <Field label="When it's due" value={p.when} onChange={when => edit({ ...d, payment: replaceAt(d.payment, i, { ...p, when }) })} />
          </div>
        ))}
        {shares !== 100 && <p className="text-sm text-alert sm:col-span-2">Payment shares add up to {shares}%, not 100%.</p>}
      </Group>

      <Group title="Contact">
        <Field label="WhatsApp number, as shown" value={d.contact.whatsappDisplay} onChange={whatsappDisplay => set('contact', { whatsappDisplay })} />
        <Field label="WhatsApp link" type="url" value={d.contact.whatsappLink} onChange={whatsappLink => set('contact', { whatsappLink })} />
        <Field label="Email" type="email" value={d.contact.email} onChange={email => set('contact', { email })} />
        <Field label="Instagram link" type="url" value={d.contact.instagramLink} onChange={instagramLink => set('contact', { instagramLink })} />
        <Field label="Portfolio link" type="url" value={d.contact.portfolio} onChange={portfolio => set('contact', { portfolio })} />
      </Group>

      <Group title="Invoice">
        <Field label="Line under the name" value={d.invoice.tagline} onChange={tagline => set('invoice', { tagline })} />
        <Field label="Thank-you line" value={d.invoice.thanks} onChange={thanks => set('invoice', { thanks })} />
        <Area label="Estimate note" rows={3} className="sm:col-span-2" value={d.invoice.note} onChange={note => set('invoice', { note })} />
      </Group>
    </>
  );
}
