import { ArrowDown01Icon, ArrowUp01Icon } from '@hugeicons/core-free-icons';
import type { SiteContent } from '../../data/site';
import { PageTitle } from './Dashboard';
import { Area, ConfirmButton, Field, IconButton, move, Panel, removeAt, replaceAt, type Draft } from './fields';

export default function ContentPage({ draft: d, edit }: Draft<SiteContent>) {
  const set = <K extends 'hero' | 'gate' | 'picks' | 'overview' | 'cta'>(key: K, patch: Partial<SiteContent[K]>) => edit(cur => ({ ...cur, [key]: { ...cur[key], ...patch } }));

  return (
    <>
      <PageTitle title="Page text" intro="The words around your services, from top to bottom of the page." />
      <div className="space-y-4">
        <Panel title="The two doors" hint="The first thing a visitor sees, and the page behind each door.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Question" value={d.gate.heading} onChange={heading => set('gate', { heading })} />
            <Field label="Link to skip the question" value={d.gate.skip} onChange={skip => set('gate', { skip })} />
            <Area label="Text under the question" className="sm:col-span-2" value={d.gate.intro} onChange={intro => set('gate', { intro })} />
            {(['design', 'dev'] as const).map(k => {
              const t = d.tracks[k];
              const door = (patch: Partial<typeof t>) => edit(cur => ({ ...cur, tracks: { ...cur.tracks, [k]: { ...cur.tracks[k], ...patch } } }));
              return (
                <div key={k} className="grid content-start gap-3 rounded-2xl border border-line p-4">
                  <Field label={k === 'design' ? 'First door' : 'Second door'} value={t.name} onChange={name => door({ name })} />
                  <Area label="Text on the door" value={t.door} onChange={v => door({ door: v })} />
                  <Area label="Heading on its page" value={t.heading} onChange={heading => door({ heading })} />
                  <Area label="Intro on its page" value={t.intro} onChange={intro => door({ intro })} />
                </div>
              );
            })}
          </div>
        </Panel>
        <Panel title="Top of the home page">
          <div className="grid gap-3 sm:grid-cols-2">
            <Area label="Headline, one line per row" rows={3} className="sm:col-span-2" value={d.hero.headline.join('\n')} onChange={v => set('hero', { headline: v.split('\n') })} />
            <Area label="Intro" rows={3} className="sm:col-span-2" value={d.hero.intro} onChange={intro => set('hero', { intro })} />
            <Field label="Small label above the headline" value={d.hero.badge} onChange={badge => set('hero', { badge })} />
            <Field label="Typical timeline" value={d.hero.delivery} onChange={delivery => set('hero', { delivery })} />
          </div>
        </Panel>
        <Panel title="How it works">
          <div className="grid gap-5 md:grid-cols-3">
            {d.steps.map((s, i) => (
              <div key={i} className="space-y-3">
                <Field label={`Step ${i + 1}`} value={s.title} onChange={title => edit({ ...d, steps: replaceAt(d.steps, i, { ...s, title }) })} />
                <Area label="Text" rows={4} value={s.text} onChange={text => edit({ ...d, steps: replaceAt(d.steps, i, { ...s, text }) })} />
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Home page headings">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Recommended picks: heading" value={d.picks.heading} onChange={heading => set('picks', { heading })} />
            <Field label="Recommended picks: text" value={d.picks.intro} onChange={intro => set('picks', { intro })} />
            <Field label="Categories: heading" value={d.overview.heading} onChange={heading => set('overview', { heading })} />
            <Field label="Categories: text" value={d.overview.intro} onChange={intro => set('overview', { intro })} />
          </div>
        </Panel>
        <Panel title="Questions and answers">
          <div className="space-y-3">
            {d.faq.map((f, i) => (
              <div key={i} className="space-y-3 rounded-2xl border border-line p-4">
                <Field label="Question" value={f.q} onChange={q => edit({ ...d, faq: replaceAt(d.faq, i, { ...f, q }) })} />
                <Area label="Answer" rows={3} value={f.a} onChange={a => edit({ ...d, faq: replaceAt(d.faq, i, { ...f, a }) })} />
                <div className="flex items-center">
                  <IconButton icon={ArrowUp01Icon} label={`Move question ${i + 1} up`} disabled={i === 0} onClick={() => edit({ ...d, faq: move(d.faq, i, i - 1) })} />
                  <IconButton icon={ArrowDown01Icon} label={`Move question ${i + 1} down`} disabled={i === d.faq.length - 1} onClick={() => edit({ ...d, faq: move(d.faq, i, i + 1) })} />
                  <ConfirmButton label="Remove" confirm="Tap again to remove" className="ml-auto" onConfirm={() => edit({ ...d, faq: removeAt(d.faq, i) })} />
                </div>
              </div>
            ))}
            <button className="btn btn-ghost px-4 py-2 text-sm" onClick={() => edit({ ...d, faq: [...d.faq, { q: '', a: '' }] })}>Add a question</button>
          </div>
        </Panel>
        <Panel title="Closing section">
          <div className="grid gap-3 sm:grid-cols-2">
            <Area label="Heading" value={d.cta.heading} onChange={heading => set('cta', { heading })} />
            <Area label="Text" value={d.cta.text} onChange={text => set('cta', { text })} />
          </div>
        </Panel>
      </div>
    </>
  );
}
