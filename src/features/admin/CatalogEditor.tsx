import { useRef } from 'react';
import { isCatalog, tidyCatalog } from '../../lib/content';
import { hi, lo } from '../../lib/money';
import { useStore } from '../../lib/store';
import type { Category, Price, Service, ServiceOption, Tier } from '../../lib/types';
import { Area, Field, move, NumberField, RowTools, removeAt, replaceAt, useDraft } from './fields';

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

const PriceFields = ({ value, onChange, prefix = 'Price' }: { value: Price; onChange: (p: Price) => void; prefix?: string }) => (
  <>
    <NumberField label={`${prefix} from (₦)`} value={lo(value)} onChange={n => onChange(Array.isArray(value) ? [n, hi(value)] : n)} />
    {Array.isArray(value)
      ? <NumberField label={`${prefix} up to (₦)`} value={hi(value)} onChange={n => onChange([lo(value), n])} />
      : <button type="button" className="btn btn-ghost self-end py-2 text-sm" onClick={() => onChange([value, value])}>Make it a range</button>}
  </>
);

export default function CatalogEditor() {
  const { catalog, save } = useStore();
  const { draft, edit, bar, setMsg } = useDraft<Category[]>(catalog, tidyCatalog, d => save('catalog', d));
  const file = useRef<HTMLInputElement>(null);

  const setCat = (ci: number, patch: Partial<Category>) => edit(d => replaceAt(d, ci, { ...d[ci], ...patch }));
  const setServices = (ci: number, fn: (s: Service[]) => Service[]) => edit(d => replaceAt(d, ci, { ...d[ci], services: fn(d[ci].services) }));

  return (
    <>
      {bar(
        <>
          <button className="btn btn-ghost py-2" onClick={() => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([JSON.stringify(tidyCatalog(draft), null, 2)], { type: 'application/json' }));
            a.download = 'xeno-catalog.json'; a.click(); URL.revokeObjectURL(a.href);
          }}>Export</button>
          <button className="btn btn-ghost py-2" onClick={() => file.current?.click()}>Import</button>
          <input ref={file} type="file" accept="application/json" hidden onChange={async e => {
            const f = e.target.files?.[0]; e.target.value = '';
            if (!f) return;
            try {
              const data: unknown = JSON.parse(await f.text());
              if (!isCatalog(data)) throw new Error();
              edit(data); setMsg('Imported. Check it, then save.');
            } catch { setMsg('That file is not a rate card export. Nothing was changed.'); }
          }} />
        </>,
      )}

      {draft.map((c, ci) => (
        <section key={c.id} className="mt-10" aria-label={c.title}>
          <div className="flex items-end gap-3">
            <Field label="Section title" className="flex-1" value={c.title} onChange={title => setCat(ci, { title })} />
            <RowTools name={c.title} index={ci} count={draft.length} onMove={to => edit(d => move(d, ci, to))} onRemove={() => edit(d => removeAt(d, ci))} />
          </div>
          <Area label="Section intro" className="mt-3" value={c.intro} onChange={intro => setCat(ci, { intro })} />

          <div className="mt-4 space-y-2">
            {c.services.map((s, si) => (
              <ServiceForm key={s.id} s={s} index={si} count={c.services.length} packages={c.layout === 'stack'}
                onChange={next => setServices(ci, l => replaceAt(l, si, next))}
                onMove={to => setServices(ci, l => move(l, si, to))}
                onRemove={() => setServices(ci, l => removeAt(l, si))} />
            ))}
          </div>
          <button className="btn btn-ghost mt-3 py-2" onClick={() => setServices(ci, l => [...l, { id: newId('svc'), name: 'New service', pitch: '', priceNGN: 0 }])}>Add a service</button>
        </section>
      ))}
      <button className="btn btn-ghost mt-10" onClick={() => edit(d => [...d, { id: newId('cat'), title: 'New section', intro: '', layout: 'grid', services: [] }])}>Add a section</button>
    </>
  );
}

function ServiceForm({ s, index, count, packages, onChange, onMove, onRemove }: {
  s: Service; index: number; count: number; packages: boolean;
  onChange: (s: Service) => void; onMove: (to: number) => void; onRemove: () => void;
}) {
  const set = (patch: Partial<Service>) => onChange({ ...s, ...patch });
  const setOption = (i: number, patch: Partial<ServiceOption>) => set({ options: replaceAt(s.options!, i, { ...s.options![i], ...patch }) });
  const amount = lo(s.priceNGN) === 0 && hi(s.priceNGN) === 0 ? 'Free' : `₦${lo(s.priceNGN).toLocaleString()}${hi(s.priceNGN) !== lo(s.priceNGN) ? ` – ₦${hi(s.priceNGN).toLocaleString()}` : ''}`;

  return (
    <details className="card !rounded-2xl">
      <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4">
        <span className="font-semibold">{s.name || 'Untitled'}</span>
        <span className="figure text-sm text-mist">{amount}</span>
      </summary>
      <div className="grid gap-3 border-t border-line p-5 sm:grid-cols-2">
        <Field label="Name" value={s.name} onChange={name => set({ name })} />
        <Field label="Badge (optional)" value={s.badge ?? ''} onChange={badge => set({ badge })} placeholder="Most chosen" />
        <Area label="Pitch" className="sm:col-span-2" value={s.pitch} onChange={pitch => set({ pitch })} />
        <PriceFields value={s.priceNGN} onChange={priceNGN => set({ priceNGN })} />
        <Field label="Shown after the price (optional)" value={s.unit ?? ''} onChange={unit => set({ unit })} placeholder="per page" />
        <Field label="Delivery time (optional)" value={s.timeline ?? ''} onChange={timeline => set({ timeline })} placeholder="7 days" />
        <Area label="What's included, one per line" className="sm:col-span-2" rows={Math.max(3, (s.includes?.length ?? 0) + 1)} value={(s.includes ?? []).join('\n')} onChange={v => set({ includes: v ? v.split('\n') : undefined })} />
        {packages && (
          <>
            <Field label="Best for (package cards only)" value={s.bestFor ?? ''} onChange={bestFor => set({ bestFor })} />
            <label className="block text-sm">
              <span className="text-mist">Shown as</span>
              <select className="field mt-1 text-base [&>option]:text-black" value={s.tier ?? ''} onChange={e => set({ tier: (e.target.value || undefined) as Tier | undefined })}>
                <option value="">Small card</option>
                <option value="bronze">Package, black</option>
                <option value="silver">Package, slate</option>
                <option value="gold">Package, blue</option>
                <option value="diamond">Package, white</option>
              </select>
            </label>
          </>
        )}
        {s.options?.map((o, i) => (
          <div key={o.id} className="grid gap-3 rounded-xl border border-line p-4 sm:col-span-2 sm:grid-cols-3">
            <Field label="Optional extra" value={o.label} onChange={label => setOption(i, { label })} />
            <PriceFields prefix="Adds" value={o.priceAdjustmentNGN ?? 0} onChange={priceAdjustmentNGN => setOption(i, { priceAdjustmentNGN })} />
            <button type="button" className="justify-self-start text-sm text-alert underline" onClick={() => set({ options: removeAt(s.options!, i) })}>Remove extra</button>
          </div>
        ))}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
          <button type="button" className="btn btn-ghost py-2 text-sm" onClick={() => set({ options: [...(s.options ?? []), { id: newId('opt'), label: 'New extra', priceAdjustmentNGN: 0 }] })}>Add an optional extra</button>
          <RowTools name={s.name} index={index} count={count} onMove={onMove} onRemove={onRemove} />
        </div>
      </div>
    </details>
  );
}
