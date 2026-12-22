import type { SiteContent } from '../../data/site';
import { PageTitle } from './Dashboard';
import { Area, ConfirmButton, Field, Panel, removeAt, replaceAt, type Draft } from './fields';

type Terms = SiteContent['terms'];

export default function TermsEditor({ draft: d, edit }: Draft<SiteContent>) {
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  /** Any change moves the date, so an order's saved copy always shows which version applied. */
  const set = (fn: (t: Terms) => Partial<Terms>) => edit(c => ({ ...c, terms: { ...c.terms, ...fn(c.terms), updated: today } }));
  const group = (key: 'sections' | 'privacy', title: string) => (
    <Panel title={title}>
      <div className="space-y-3">
        {d.terms[key].map((s, i) => (
          <div key={i} className="space-y-3 rounded-2xl border border-line p-4">
            <Field label="Heading" value={s.title} onChange={v => set(t => ({ [key]: replaceAt(t[key], i, { ...t[key][i], title: v }) }))} />
            <Area label="Text" rows={5} value={s.text} onChange={v => set(t => ({ [key]: replaceAt(t[key], i, { ...t[key][i], text: v }) }))} />
            <ConfirmButton label="Remove" confirm="Tap again to remove" onConfirm={() => set(t => ({ [key]: removeAt(t[key], i) }))} />
          </div>
        ))}
        <button className="btn btn-ghost px-4 py-2 text-sm" onClick={() => set(t => ({ [key]: [...t[key], { title: '', text: '' }] }))}>Add a section</button>
      </div>
    </Panel>
  );
  return (
    <>
      <PageTitle title="Terms" intro="Clients accept these before they get an invoice. Each order keeps its own copy, so later edits never change what someone agreed to.">
        <a className="btn btn-ghost px-4 py-2.5" href="#/terms">View page</a>
      </PageTitle>
      <p className="mb-4 text-mist">Last updated {d.terms.updated}</p>
      <div className="space-y-4">{group('sections', 'Terms of service')}{group('privacy', 'Privacy')}</div>
    </>
  );
}
