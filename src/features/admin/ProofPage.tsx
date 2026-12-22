import { useRef, useState } from 'react';
import { ArrowDown01Icon, ArrowUp01Icon } from '@hugeicons/core-free-icons';
import type { SiteContent } from '../../data/site';
import { useStore } from '../../lib/store';
import { getSupabase } from '../../lib/supabase';
import { PageTitle } from './Dashboard';
import { Area, ConfirmButton, Field, IconButton, move, Panel, removeAt, replaceAt, type Draft } from './fields';

/** Shrinks a photo in the browser before upload, so phone pictures don't slow the site down. */
async function upload(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/webp', 0.85));
  if (!blob) throw new Error();
  const bucket = (await getSupabase()).storage.from('work');
  const path = `${crypto.randomUUID()}.${blob.type === 'image/webp' ? 'webp' : 'png'}`;
  const { error } = await bucket.upload(path, blob, { contentType: blob.type, cacheControl: '31536000' });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}

export default function ProofPage({ draft: d, edit }: Draft<SiteContent>) {
  const { fullCatalog } = useStore();
  const [msg, setMsg] = useState('');
  const picker = useRef<HTMLInputElement>(null);
  const target = useRef<number | null>(null);

  const setWork = (fn: (w: SiteContent['work']) => SiteContent['work']) => edit(c => ({ ...c, work: fn(c.work) }));
  const setReviews = (fn: (r: SiteContent['reviews']) => SiteContent['reviews']) => edit(c => ({ ...c, reviews: fn(c.reviews) }));
  const Section = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
    <label className="block text-sm"><span className="text-mist">Show on</span>
      <select className="field mt-1 text-base" value={value} onChange={e => onChange(e.target.value)}>
        <option value="">Every page</option>
        {fullCatalog.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>
    </label>
  );
  const tools = (name: string, i: number, count: number, to: (n: number) => void, remove: () => void) => (
    <div className="flex items-center">
      <IconButton icon={ArrowUp01Icon} label={`Move ${name} up`} disabled={i === 0} onClick={() => to(i - 1)} />
      <IconButton icon={ArrowDown01Icon} label={`Move ${name} down`} disabled={i === count - 1} onClick={() => to(i + 1)} />
      <ConfirmButton label="Remove" confirm="Tap again to remove" className="ml-auto" onConfirm={remove} />
    </div>
  );

  return (
    <>
      <PageTitle title="Work and reviews" intro="Proof that you deliver. Everything here also appears on the home page, in this order." />
      <input ref={picker} type="file" accept="image/*" hidden onChange={async e => {
        const f = e.target.files?.[0]; e.target.value = '';
        if (!f) return;
        setMsg('Uploading…');
        try {
          const image = await upload(f);
          const at = target.current;
          setWork(w => at === null ? [{ title: '', kind: '', section: '', link: '', image }, ...w] : w.map((x, i) => (i === at ? { ...x, image } : x)));
          setMsg('Uploaded. Add a title, then publish.');
        } catch { setMsg('That picture did not upload. Use a JPG, PNG or WebP and check your connection.'); }
      }} />
      <div className="space-y-4">
        <Panel title="Work">
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn btn-accent px-4 py-2.5" onClick={() => { target.current = null; picker.current?.click(); }}>Add a picture</button>
            <p className="text-sm text-mist" role="status">{msg}</p>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {d.work.map((w, i) => {
              const set = (patch: Partial<typeof w>) => setWork(l => replaceAt(l, i, { ...l[i], ...patch }));
              return (
                <div key={i} className="space-y-3 rounded-2xl border border-line p-4">
                  <button className="block h-40 w-full overflow-hidden rounded-xl bg-black/40" aria-label={`Change the picture for ${w.title || 'this work'}`} onClick={() => { target.current = i; picker.current?.click(); }}>
                    {w.image ? <img src={w.image} alt="" loading="lazy" className="h-full w-full object-contain" /> : <span className="text-mist">Choose a picture</span>}
                  </button>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Title" value={w.title} onChange={title => set({ title })} />
                    <Field label="What it is" value={w.kind} onChange={kind => set({ kind })} placeholder="Party flyer" />
                    {Section({ value: w.section, onChange: section => set({ section }) })}
                    <Field label="Link (optional)" type="url" value={w.link} onChange={link => set({ link })} placeholder="https://" />
                  </div>
                  {tools(w.title || `work ${i + 1}`, i, d.work.length, n => setWork(l => move(l, i, n)), () => setWork(l => removeAt(l, i)))}
                </div>
              );
            })}
          </div>
        </Panel>
        <Panel title="Reviews" hint="Only add words a client really gave you.">
          <div className="space-y-3">
            {d.reviews.map((r, i) => {
              const set = (patch: Partial<typeof r>) => setReviews(l => replaceAt(l, i, { ...l[i], ...patch }));
              return (
                <div key={i} className="space-y-3 rounded-2xl border border-line p-4">
                  <Area label="What they said" rows={4} value={r.quote} onChange={quote => set({ quote })} />
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Field label="Name" value={r.name} onChange={name => set({ name })} />
                    <Field label="Who they are" value={r.role} onChange={role => set({ role })} />
                    {Section({ value: r.section, onChange: section => set({ section }) })}
                  </div>
                  {tools(r.name || `review ${i + 1}`, i, d.reviews.length, n => setReviews(l => move(l, i, n)), () => setReviews(l => removeAt(l, i)))}
                </div>
              );
            })}
            <button className="btn btn-ghost px-4 py-2 text-sm" onClick={() => setReviews(l => [...l, { name: '', role: '', quote: '', section: '' }])}>Add a review</button>
          </div>
        </Panel>
        <Panel title="Headings">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Work" value={d.proof.workHeading} onChange={workHeading => edit(c => ({ ...c, proof: { ...c.proof, workHeading } }))} />
            <Field label="Reviews" value={d.proof.reviewsHeading} onChange={reviewsHeading => edit(c => ({ ...c, proof: { ...c.proof, reviewsHeading } }))} />
          </div>
        </Panel>
      </div>
    </>
  );
}
