import { useRef, useState } from 'react';
import { ArrowDown01Icon, ArrowUp01Icon, Copy01Icon, PencilEdit01Icon } from '@hugeicons/core-free-icons';
import Dialog from '../../components/ui/Dialog';
import { isCatalog, tidyCatalog } from '../../lib/content';
import { extraIn, format, hi, isRange, lo, priceIn, priceLabel, SYMBOL, type Currency } from '../../lib/money';
import { trackOf } from '../../lib/routes';
import { useStore } from '../../lib/store';
import type { Category, Price, Service, ServiceOption, Tier, Track } from '../../lib/types';
import { PackageCard } from '../catalog/PackageStack';
import ServiceCard from '../catalog/ServiceCard';
import { PageTitle } from './Dashboard';
import { Area, ConfirmButton, Field, IconButton, ListEditor, move, NumberField, removeAt, replaceAt, Switch, type Draft } from './fields';

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const LOOKS: [Tier, string, string][] = [['bronze', 'Black', '#2b2b2b'], ['silver', 'Slate', '#56627a'], ['gold', 'Blue', '#1e3fd8'], ['diamond', 'White', '#f5f5f5']];

const blankService = (): Service => ({ id: newId('svc'), name: '', pitch: '', priceNGN: 0 });
const blankPackage = (): Service => ({ ...blankService(), id: newId('pkg'), tier: 'gold', includes: [''], timeline: '', bestFor: '' });

export default function ServicesPage({ draft, edit }: Draft<Category[]>) {
  const { site } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [msg, setMsg] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();

  const setCat = (id: string, fn: (c: Category) => Category) => edit(d => d.map(c => (c.id === id ? fn(c) : c)));
  const setServices = (id: string, fn: (s: Service[]) => Service[]) => setCat(id, c => ({ ...c, services: fn(c.services) }));
  const add = (id: string, s: Service) => { setServices(id, l => [...l, s]); setOpen(s.id); };

  const home = draft.find(c => c.services.some(s => s.id === open));
  const editing = home?.services.find(s => s.id === open);

  return (
    <>
      <PageTitle title="Services and packages" intro="Each section has its own page. Switch on Recommended to feature something on the home page.">
        <button className="btn btn-ghost px-4 py-2.5" onClick={() => {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([JSON.stringify(tidyCatalog(draft), null, 2)], { type: 'application/json' }));
          a.download = 'xenodesigns-services.json'; a.click(); URL.revokeObjectURL(a.href);
        }}>Back up</button>
        <button className="btn btn-ghost px-4 py-2.5" onClick={() => file.current?.click()}>Restore a backup</button>
        <input ref={file} type="file" accept="application/json" hidden onChange={async e => {
          const f = e.target.files?.[0]; e.target.value = '';
          if (!f) return;
          try {
            const data: unknown = JSON.parse(await f.text());
            if (!isCatalog(data)) throw new Error();
            edit(data); setMsg('Backup loaded. Check it, then publish.');
          } catch { setMsg('That file is not a services backup. Nothing was changed.'); }
        }} />
      </PageTitle>
      <input type="search" className="field" aria-label="Search services" placeholder="Search services and packages" value={query} onChange={e => setQuery(e.target.value)} />
      {msg && <p className="mt-3 text-sm text-mist" role="status">{msg}</p>}

      {draft.map((c, ci) => {
        const rows = c.services.map((s, si) => ({ s, si })).filter(({ s }) => !q || `${s.name} ${s.pitch}`.toLowerCase().includes(q));
        if (q && !rows.length) return null;
        return (
          <section key={c.id} className="card mt-4 !rounded-2xl p-4 sm:p-5" aria-label={c.title}>
            <div className="flex items-start gap-1">
              <details className="group min-w-0 flex-1">
                <summary className="cursor-pointer list-none">
                  <h2 className="text-xl font-semibold">{c.title || 'Untitled section'}</h2>
                  <span className="mr-3 text-sm text-mist">{site.tracks[trackOf(c)].name} door</span>
                  <span className="text-sm text-mist underline underline-offset-4 group-open:hidden">Edit section heading</span>
                </summary>
                <div className="mt-3 grid gap-3 pb-2">
                  <Field label="Heading" value={c.title} onChange={title => setCat(c.id, x => ({ ...x, title }))} />
                  <label className="block text-sm">
                    <span className="text-mist">Behind which door</span>
                    <select className="field mt-1 text-base" value={trackOf(c)} onChange={e => { const track = e.target.value as Track; setCat(c.id, x => ({ ...x, track })); }}>
                      <option value="design">{site.tracks.design.name}</option>
                      <option value="dev">{site.tracks.dev.name}</option>
                    </select>
                  </label>
                  <Area label="Intro" value={c.intro} onChange={intro => setCat(c.id, x => ({ ...x, intro }))} />
                  <ConfirmButton label="Delete this section and everything in it" confirm="Tap again to delete the section" className="justify-self-start" onConfirm={() => edit(d => d.filter(x => x.id !== c.id))} />
                </div>
              </details>
              <IconButton icon={ArrowUp01Icon} label={`Move ${c.title} up`} disabled={ci === 0} onClick={() => edit(d => move(d, ci, ci - 1))} />
              <IconButton icon={ArrowDown01Icon} label={`Move ${c.title} down`} disabled={ci === draft.length - 1} onClick={() => edit(d => move(d, ci, ci + 1))} />
            </div>

            <ul className="mt-3">
              {rows.map(({ s, si }) => (
                <li key={s.id} className={`flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line py-2.5 ${s.hidden ? 'opacity-60' : ''}`}>
                  <button className="flex min-w-0 flex-1 basis-52 items-center gap-3 rounded-lg text-left" onClick={() => setOpen(s.id)}>
                    <span aria-hidden className="size-9 shrink-0 rounded-lg border border-line" style={{ background: LOOKS.find(l => l[0] === s.tier)?.[2] ?? 'transparent' }} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{s.name || 'Untitled'}{s.featured && <span className="ml-2 text-sm text-sky">Recommended</span>}{s.badge && <span className="ml-2 text-sm text-mist">{s.badge}</span>}</span>
                      <span className="block truncate text-sm text-mist">{s.tier ? 'Package' : 'Service'}, {priceLabel(s.priceNGN, n => format(n, 'NGN'))} / {priceLabel(priceIn(s, 'USD', site.ngnPerUsd), n => format(n, 'USD'))}{s.includes?.length ? `, ${s.includes.length} deliverables` : ''}</span>
                    </span>
                  </button>
                  <span className="ml-auto flex items-center">
                    <IconButton icon={ArrowUp01Icon} label={`Move ${s.name} up`} disabled={si === 0 || !!q} onClick={() => setServices(c.id, l => move(l, si, si - 1))} />
                    <IconButton icon={ArrowDown01Icon} label={`Move ${s.name} down`} disabled={si === c.services.length - 1 || !!q} onClick={() => setServices(c.id, l => move(l, si, si + 1))} />
                    <IconButton icon={Copy01Icon} label={`Duplicate ${s.name}`} onClick={() => {
                      const copy = { ...structuredClone(s), id: newId(s.tier ? 'pkg' : 'svc'), name: `${s.name} copy`, hidden: true };
                      setServices(c.id, l => [...l.slice(0, si + 1), copy, ...l.slice(si + 1)]); setOpen(copy.id);
                    }} />
                    <IconButton icon={PencilEdit01Icon} label={`Edit ${s.name}`} onClick={() => setOpen(s.id)} />
                    <span className="ml-2"><Switch on={!s.hidden} label={`Show ${s.name} on the site`} onChange={on => setServices(c.id, l => replaceAt(l, si, { ...s, hidden: !on }))} /></span>
                  </span>
                </li>
              ))}
              {!c.services.length && <li className="border-t border-line py-4 text-mist">Nothing here yet, so this section is hidden on the site.</li>}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn btn-accent px-4 py-2 text-sm" onClick={() => add(c.id, blankPackage())}>Add a package</button>
              <button className="btn btn-ghost px-4 py-2 text-sm" onClick={() => add(c.id, blankService())}>Add a service</button>
            </div>
          </section>
        );
      })}
      <button className="btn btn-ghost mt-4" onClick={() => edit(d => [...d, { id: newId('cat'), title: 'New section', intro: '', track: 'design', services: [] }])}>Add a section</button>

      <Dialog open={!!editing} onClose={() => setOpen(null)} wide title={editing?.name || (editing?.tier ? 'New package' : 'New service')}
        footer={<button className="btn btn-accent w-full" onClick={() => setOpen(null)}>Done</button>}>
        {editing && home && (
          <ServiceForm key={editing.id} s={editing} sections={draft} section={home.id}
            onChange={next => setServices(home.id, l => l.map(x => (x.id === next.id ? next : x)))}
            onSection={to => edit(d => d.map(c => c.id === home.id ? { ...c, services: c.services.filter(x => x.id !== editing.id) } : c.id === to ? { ...c, services: [...c.services, editing] } : c))}
            onRemove={() => { setOpen(null); setServices(home.id, l => l.filter(x => x.id !== editing.id)); }} />
        )}
      </Dialog>
    </>
  );
}

function PriceFields({ value, onChange, name = 'Price', currency }: { value: Price; onChange: (p: Price) => void; name?: string; currency: Currency }) {
  const sign = SYMBOL[currency];
  return (
    <div className="grid content-start gap-3 rounded-2xl border border-line p-4">
      <p className="font-medium">{currency === 'NGN' ? 'Nigeria' : 'International'}</p>
      <NumberField label={Array.isArray(value) ? `${name} from (${sign})` : `${name} (${sign})`} value={lo(value)} onChange={n => onChange(Array.isArray(value) ? [n, hi(value)] : n)} />
      {Array.isArray(value) && <NumberField label={`${name} up to (${sign})`} value={hi(value)} onChange={n => onChange([lo(value), n])} />}
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input type="checkbox" className="size-4 accent-[var(--color-bright)]" checked={Array.isArray(value)} onChange={e => onChange(e.target.checked ? [lo(value), hi(value)] : lo(value))} />
        Depends on scope, show a range
      </label>
      {Array.isArray(value) && isRange(value) && value[0] > value[1] && <p className="text-sm text-mist">The lower price will be shown first.</p>}
    </div>
  );
}

function ServiceForm({ s, sections, section, onChange, onSection, onRemove }: {
  s: Service; sections: Category[]; section: string;
  onChange: (s: Service) => void; onSection: (id: string) => void; onRemove: () => void;
}) {
  const rate = useStore().site.ngnPerUsd;
  const [preview, setPreview] = useState(false);
  const set = (patch: Partial<Service>) => onChange({ ...s, ...patch });
  const setOption = (i: number, patch: Partial<ServiceOption>) => set({ options: replaceAt(s.options!, i, { ...s.options![i], ...patch }) });
  const shown = tidyCatalog([{ id: 'x', title: '', intro: '', services: [s] }])[0].services[0];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-full bg-white/8 p-1 text-sm">
          {[['Edit', false], ['Preview', true]].map(([label, v]) => (
            <button key={String(label)} aria-pressed={preview === v} onClick={() => setPreview(v as boolean)} className={`rounded-full px-4 py-1.5 font-medium ${preview === v ? 'bg-snow text-night' : 'text-mist'}`}>{label}</button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-sm"><span className="text-mist">{s.hidden ? 'Hidden from the site' : 'Shown on the site'}</span><Switch on={!s.hidden} label="Show on the site" onChange={on => set({ hidden: !on })} /></div>
      </div>

      {preview ? (
        <div inert className={`mt-5 ${s.tier ? '' : 'mx-auto max-w-md'}`}>
          {s.tier ? <PackageCard s={shown} index={0} total={1} /> : <ServiceCard s={shown} />}
        </div>
      ) : (
        <div className="mt-5 grid gap-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" value={s.name} onChange={name => set({ name })} placeholder="Signature" />
            <label className="block text-sm">
              <span className="text-mist">Section</span>
              <select className="field mt-1 text-base" value={section} onChange={e => onSection(e.target.value)}>
                {sections.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </label>
            <Area label="Pitch: what the client walks away with" className="sm:col-span-2" value={s.pitch} onChange={pitch => set({ pitch })} />
          </div>

          <fieldset className="text-sm">
            <legend className="text-mist">Card style</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              <button type="button" aria-pressed={!s.tier} onClick={() => set({ tier: undefined })} className={`rounded-xl border px-3.5 py-2.5 ${!s.tier ? 'border-bright bg-bright/15' : 'border-line'}`}>Small service card</button>
              {LOOKS.map(([id, label, color]) => (
                <button key={id} type="button" aria-pressed={s.tier === id} onClick={() => set({ tier: id })} className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 ${s.tier === id ? 'border-bright bg-bright/15' : 'border-line'}`}>
                  <span aria-hidden className="size-4 rounded-full border border-white/30" style={{ background: color }} />{label} package
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-line p-4">
            <div><p className="font-medium">Recommended</p><p className="text-sm text-mist">Features it on the home page and at the top of its door. If nothing is recommended, services with a badge are used.</p></div>
            <Switch on={!!s.featured} label="Recommended" onChange={on => set({ featured: on || undefined })} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <PriceFields currency="NGN" value={s.priceNGN} onChange={priceNGN => set({ priceNGN })} />
            <PriceFields currency="USD" value={priceIn(s, 'USD', rate)} onChange={priceUSD => set({ priceUSD })} />
          </div>
          <ListEditor label="Deliverables: what's included" addLabel="Add a deliverable" placeholder="Business card design" items={s.includes ?? []} onChange={includes => set({ includes })} />

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Delivery time (optional)" value={s.timeline ?? ''} onChange={timeline => set({ timeline })} placeholder="7 days" />
            <Field label="Badge (optional)" value={s.badge ?? ''} onChange={badge => set({ badge })} placeholder="Most chosen" />
            <Field label="After the price (optional)" value={s.unit ?? ''} onChange={unit => set({ unit })} placeholder="per page" />
            {s.tier && <Field label="Best for (optional)" value={s.bestFor ?? ''} onChange={bestFor => set({ bestFor })} placeholder="Growing teams" />}
          </div>

          <div>
            <p className="text-sm text-mist">Optional extras a client can tick</p>
            {s.options?.map((o, i) => (
              <div key={o.id} className="mt-2 grid gap-3 rounded-2xl border border-line p-4">
                <Field label="Extra" value={o.label} onChange={label => setOption(i, { label })} placeholder="Add a custom graphic" />
                <div className="grid gap-3 sm:grid-cols-2">
                  <PriceFields name="Adds" currency="NGN" value={o.priceAdjustmentNGN ?? 0} onChange={priceAdjustmentNGN => setOption(i, { priceAdjustmentNGN })} />
                  <PriceFields name="Adds" currency="USD" value={extraIn(o, 'USD', rate)} onChange={priceAdjustmentUSD => setOption(i, { priceAdjustmentUSD })} />
                </div>
                <ConfirmButton label="Remove this extra" confirm="Tap again to remove" className="justify-self-start" onConfirm={() => set({ options: removeAt(s.options!, i) })} />
              </div>
            ))}
            <button type="button" className="btn btn-ghost mt-2 px-4 py-2 text-sm" onClick={() => set({ options: [...(s.options ?? []), { id: newId('opt'), label: '', priceAdjustmentNGN: 0 }] })}>Add an extra</button>
          </div>
          <ConfirmButton label={`Delete this ${s.tier ? 'package' : 'service'}`} confirm="Tap again to delete it" className="justify-self-start" onConfirm={onRemove} />
        </div>
      )}
    </>
  );
}
