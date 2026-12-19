import { useRef, useState } from 'react';
import { useStore } from '../../lib/store';
import type { Category, Price, Service } from '../../lib/types';

const toPrice = (min: number, max: number): Price => (min === max ? min : [Math.min(min, max), Math.max(min, max)]);
const lo = (p: Price) => (Array.isArray(p) ? p[0] : p);
const hi = (p: Price) => (Array.isArray(p) ? p[1] : p);

function isCatalog(x: unknown): x is Category[] {
  return Array.isArray(x) && x.every(c => c && typeof c.id === 'string' && typeof c.title === 'string' && Array.isArray(c.services)
    && c.services.every((s: Service) => typeof s.id === 'string' && typeof s.name === 'string' && s.priceNGN !== undefined));
}

export default function CatalogEditor({ onLock }: { onLock: () => void }) {
  const { catalog, saveCatalog, resetCatalog, catalogIsCustom, catalogOutdated, quoteMode, setQuoteMode } = useStore();
  const [draft, setDraft] = useState<Category[]>(() => structuredClone(catalog));
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(catalog);

  const edit = (ci: number, si: number, patch: Partial<Service>) =>
    setDraft(d => d.map((c, i) => i !== ci ? c : { ...c, services: c.services.map((s, j) => j !== si ? s : { ...s, ...patch }) }));

  const num = (v: string) => Math.max(0, Number(v) || 0);

  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-4xl">Services and prices</h1>
        <div className="flex gap-3">
          <a href="#/" className="btn btn-ghost">View rate card</a>
          <button className="btn btn-ghost" onClick={onLock}>Lock</button>
        </div>
      </div>

      <section className="mt-8 card !rounded-2xl p-5 grid gap-4 sm:grid-cols-2">
        <div>
          <h2 className="font-semibold">Quote mode</h2>
          <p className="text-sm text-mist">For pricing with a client: each picked service gets an agreed-price field and an editable contents list. Lasts until this tab closes.</p>
          <button className="btn btn-pink mt-3" onClick={() => { setQuoteMode(!quoteMode); if (!quoteMode) location.hash = '#/'; }}>
            {quoteMode ? 'Turn quote mode off' : 'Turn on and open rate card'}
          </button>
        </div>
        <div>
          <h2 className="font-semibold">Catalog</h2>
          <p className="text-sm text-mist">
            {catalogIsCustom ? 'This browser uses your edited catalog.' : 'Using the built-in catalog.'}
            {catalogOutdated && ' A newer built-in catalog has shipped since you edited; reset to pick it up.'}
            {' '}Edits save to this browser only; export to move them.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn btn-ghost py-2" onClick={() => {
              const url = URL.createObjectURL(new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' }));
              const a = document.createElement('a'); a.href = url; a.download = 'xeno-catalog.json'; a.click();
            }}>Export JSON</button>
            <button className="btn btn-ghost py-2" onClick={() => fileRef.current?.click()}>Import JSON</button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={async e => {
              const f = e.target.files?.[0]; if (!f) return;
              try {
                const data = JSON.parse(await f.text());
                if (!isCatalog(data)) throw new Error();
                setDraft(data); setMsg('Imported. Review, then save.');
              } catch { setMsg('That file is not a catalog export. Nothing was changed.'); }
              e.target.value = '';
            }} />
            {catalogIsCustom && <button className="btn btn-ghost py-2" onClick={() => { resetCatalog(); setDraft([]); setTimeout(() => location.reload(), 0); }}>Reset to built-in</button>}
          </div>
        </div>
      </section>

      <div className="sticky top-0 z-10 bg-night py-3 mt-6 flex items-center justify-between gap-4 border-b-2 border-line">
        <p className="text-sm text-mist" role="status">{msg || (dirty ? 'Unsaved changes' : 'All changes saved')}</p>
        <div className="flex gap-2">
          <button className="btn btn-ghost py-2" disabled={!dirty} onClick={() => setDraft(structuredClone(catalog))}>Discard</button>
          <button className="btn btn-pink py-2" disabled={!dirty} onClick={() => { saveCatalog(draft); setMsg('Saved.'); }}>Save changes</button>
        </div>
      </div>

      {draft.map((c, ci) => (
        <section key={ci} className="mt-10">
          <div className="flex items-center gap-3">
            <input aria-label="Category name" className="field display text-2xl !bg-transparent !border-transparent hover:!border-line-faint px-1" value={c.title}
              onChange={e => setDraft(d => d.map((x, i) => i === ci ? { ...x, title: e.target.value } : x))} />
            <button className="text-sm text-alert underline shrink-0" onClick={() => setDraft(d => d.filter((_, i) => i !== ci))}>Delete category</button>
          </div>
          <div className="mt-3 space-y-3">
            {c.services.map((s, si) => (
              <div key={s.id} className="card !rounded-2xl p-4 grid gap-3 sm:grid-cols-[1fr_auto]">
                <div className="grid gap-2">
                  <input aria-label="Service name" className="field font-semibold" value={s.name} onChange={e => edit(ci, si, { name: e.target.value })} />
                  <textarea aria-label="Pitch" rows={2} className="field text-sm" value={s.pitch} onChange={e => edit(ci, si, { pitch: e.target.value })} />
                  <textarea aria-label="What's included, one per line" placeholder="What's included, one per line" rows={Math.min(8, (s.includes?.length ?? 0) + 1)} className="field text-sm" value={(s.includes ?? []).join('\n')}
                    onChange={e => edit(ci, si, { includes: e.target.value ? e.target.value.split('\n') : undefined })} />
                </div>
                <div className="grid grid-cols-2 gap-2 content-start sm:w-64 text-sm">
                  {(['min', 'max'] as const).map(end => (
                    <label key={end}>
                      <span className="text-mist">Naira {end}</span>
                      <input type="number" min={0} className="field py-1.5" value={end === 'min' ? lo(s.priceNGN) : hi(s.priceNGN)}
                        onChange={e => edit(ci, si, { priceNGN: end === 'min' ? toPrice(num(e.target.value), hi(s.priceNGN)) : toPrice(lo(s.priceNGN), num(e.target.value)) })} />
                    </label>
                  ))}
                  <p className="col-span-2 text-xs text-mist">Dollars are worked out automatically.</p>
                  <button className="col-span-2 text-left text-alert underline" onClick={() => setDraft(d => d.map((x, i) => i !== ci ? x : { ...x, services: x.services.filter((_, j) => j !== si) }))}>Delete service</button>
                </div>
              </div>
            ))}
            <button className="btn btn-ghost py-2" onClick={() => setDraft(d => d.map((x, i) => i !== ci ? x : {
              ...x, services: [...x.services, { id: `svc-${Date.now().toString(36)}`, name: 'New service', pitch: '', priceNGN: 0 }],
            }))}>Add service</button>
          </div>
        </section>
      ))}
      <button className="btn btn-pink mt-10" onClick={() => setDraft(d => [...d, { id: `cat-${Date.now().toString(36)}`, title: 'New category', intro: '', layout: 'grid', services: [] }])}>Add category</button>
    </div>
  );
}
