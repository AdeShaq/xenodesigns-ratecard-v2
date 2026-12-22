import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>;

export const Field = ({ label, value, onChange, className = '', ...rest }: InputProps & { label: string; value: string; onChange: (v: string) => void }) => (
  <label className={`block text-sm ${className}`}>
    <span className="text-mist">{label}</span>
    <input className="field mt-1 text-base" value={value} onChange={e => onChange(e.target.value)} {...rest} />
  </label>
);

export const Area = ({ label, value, onChange, rows = 2, className = '' }: { label: string; value: string; onChange: (v: string) => void; rows?: number; className?: string }) => (
  <label className={`block text-sm ${className}`}>
    <span className="text-mist">{label}</span>
    <textarea className="field mt-1 text-base" rows={rows} value={value} onChange={e => onChange(e.target.value)} />
  </label>
);

export const NumberField = ({ label, value, onChange, ...rest }: InputProps & { label: string; value: number; onChange: (n: number) => void }) => (
  <Field label={label} type="number" min={0} inputMode="decimal" value={value === 0 ? '' : String(value)} placeholder="0" onChange={v => onChange(Math.max(0, Number(v) || 0))} {...rest} />
);

/** Move up / move down / remove, shared by every list in the editor. Remove asks for a second tap. */
export function RowTools({ name, index, count, onMove, onRemove }: { name: string; index: number; count: number; onMove: (to: number) => void; onRemove: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  const b = 'rounded-full px-2.5 py-1 text-sm hover:bg-white/10 disabled:opacity-30';
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" className={b} disabled={index === 0} onClick={() => onMove(index - 1)} aria-label={`Move ${name} up`}>↑</button>
      <button type="button" className={b} disabled={index === count - 1} onClick={() => onMove(index + 1)} aria-label={`Move ${name} down`}>↓</button>
      <button type="button" className={`${b} text-alert`} onClick={() => (armed ? onRemove() : setArmed(true))} aria-label={`Remove ${name}`}>{armed ? 'Tap again to remove' : 'Remove'}</button>
    </div>
  );
}

export const move = <T,>(list: T[], from: number, to: number) => {
  const next = list.slice();
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};
export const replaceAt = <T,>(list: T[], i: number, item: T) => list.map((x, j) => (j === i ? item : x));
export const removeAt = <T,>(list: T[], i: number) => list.filter((_, j) => j !== i);

/** A local draft of live content: follows remote changes until edited, then waits for a save. */
export function useDraft<T>(live: T, tidy: (d: T) => T, save: (d: T) => Promise<void>) {
  const [draft, setDraft] = useState<T>(live);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const base = useRef(live);
  const same = (a: T, b: T) => JSON.stringify(tidy(a)) === JSON.stringify(tidy(b));
  const dirty = !same(draft, live);

  useEffect(() => {
    if (base.current === live) return;
    const untouched = same(draft, base.current);
    base.current = live;
    if (untouched) setDraft(live);
    else if (!same(draft, live)) setMsg('The live version changed in another window. Saving here replaces it.');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const edit = (d: T | ((d: T) => T)) => { setMsg(''); setDraft(d); };
  const commit = async () => {
    setBusy(true); setMsg('');
    try {
      const clean = tidy(draft);
      await save(clean);
      setDraft(clean);
      setMsg('Saved. The live site is updated.');
    } catch {
      setMsg('Not saved. Check your connection, or sign out and back in, then try again. Your edits are still here.');
    } finally { setBusy(false); }
  };
  const bar = (extra?: ReactNode) => (
    <div className="sticky top-0 z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-night/95 py-3 backdrop-blur">
      <p className="text-sm text-mist" role="status">{msg || (dirty ? 'You have unsaved changes' : 'Everything is saved')}</p>
      <div className="flex flex-wrap gap-2">
        {extra}
        <button className="btn btn-ghost py-2" disabled={!dirty || busy} onClick={() => edit(live)}>Discard</button>
        <button className="btn btn-accent py-2" disabled={!dirty || busy} onClick={() => void commit()}>{busy ? 'Saving…' : 'Save and publish'}</button>
      </div>
    </div>
  );
  return { draft, edit, bar, setMsg };
}
