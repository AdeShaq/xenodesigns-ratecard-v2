import { ArrowDown01Icon, ArrowUp01Icon, Delete02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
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

export const move = <T,>(list: T[], from: number, to: number) => {
  const next = list.slice();
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};
export const replaceAt = <T,>(list: T[], i: number, item: T) => list.map((x, j) => (j === i ? item : x));
export const removeAt = <T,>(list: T[], i: number) => list.filter((_, j) => j !== i);

export interface Draft<T> {
  draft: T;
  edit: (d: T | ((d: T) => T)) => void;
  dirty: boolean;
  /** Set when the live copy changed elsewhere while this draft has edits. */
  conflict: boolean;
  publish: () => Promise<void>;
  discard: () => void;
}

/** A local draft of live content: follows remote changes until edited, then waits to be published. */
export function useDraft<T>(live: T, tidy: (d: T) => T, save: (d: T) => Promise<void>): Draft<T> {
  const [draft, setDraft] = useState<T>(live);
  const [conflict, setConflict] = useState(false);
  const base = useRef(live);
  const same = (a: T, b: T) => JSON.stringify(tidy(a)) === JSON.stringify(tidy(b));
  const dirty = !same(draft, live);

  useEffect(() => {
    if (base.current === live) return;
    const untouched = same(draft, base.current);
    base.current = live;
    if (untouched) setDraft(live);
    else if (!same(draft, live)) setConflict(true);
    // Only a new live copy should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  return {
    draft, edit: setDraft, dirty, conflict,
    publish: async () => { const clean = tidy(draft); await save(clean); setDraft(clean); setConflict(false); },
    discard: () => { setDraft(live); setConflict(false); },
  };
}

/** An ordered list of short texts: Enter adds the next line, pasting several lines adds them all. */
export function ListEditor({ label, items, onChange, addLabel, placeholder }: { label: string; items: string[]; onChange: (v: string[]) => void; addLabel: string; placeholder?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const focus = useRef<number | null>(null);
  useEffect(() => {
    if (focus.current === null) return;
    box.current?.querySelectorAll('input')[focus.current]?.focus();
    focus.current = null;
  });
  const insert = (at: number, texts: string[]) => { focus.current = at + texts.length - 1; onChange([...items.slice(0, at), ...texts, ...items.slice(at)]); };

  return (
    <fieldset className="text-sm">
      <legend className="text-mist">{label}</legend>
      <div ref={box} className="mt-1 space-y-2">
        {items.map((it, i) => (
          <div key={i} className="flex items-center gap-1">
            <input className="field min-w-0 flex-1 py-2 text-base" value={it} placeholder={placeholder} aria-label={`${label}, item ${i + 1}`}
              onChange={e => onChange(replaceAt(items, i, e.target.value))}
              onPaste={e => {
                const lines = e.clipboardData.getData('text').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
                if (lines.length < 2) return;
                e.preventDefault();
                onChange([...items.slice(0, i), ...(it ? [it] : []), ...lines, ...items.slice(i + 1)]);
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') { e.preventDefault(); insert(i + 1, ['']); }
                if (e.key === 'Backspace' && it === '') { e.preventDefault(); focus.current = Math.max(0, i - 1); onChange(removeAt(items, i)); }
              }} />
            <IconButton icon={ArrowUp01Icon} label={`Move item ${i + 1} up`} disabled={i === 0} onClick={() => onChange(move(items, i, i - 1))} />
            <IconButton icon={ArrowDown01Icon} label={`Move item ${i + 1} down`} disabled={i === items.length - 1} onClick={() => onChange(move(items, i, i + 1))} />
            <IconButton icon={Delete02Icon} label={`Remove item ${i + 1}`} onClick={() => onChange(removeAt(items, i))} />
          </div>
        ))}
      </div>
      <button type="button" className="btn btn-ghost mt-2 px-4 py-2 text-sm" onClick={() => insert(items.length, [''])}>{addLabel}</button>
    </fieldset>
  );
}

export const Switch = ({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-bright' : 'bg-white/20'}`}>
    <span className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} />
  </button>
);

export const IconButton = ({ icon, label, onClick, disabled, danger }: { icon: IconSvgElement; label: string; onClick: () => void; disabled?: boolean; danger?: boolean }) => (
  <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick}
    className={`grid size-9 shrink-0 place-items-center rounded-full hover:bg-white/10 disabled:opacity-25 ${danger ? 'text-alert' : 'text-mist hover:text-snow'}`}>
    <HugeiconsIcon icon={icon} size={18} strokeWidth={1.8} />
  </button>
);

/** Two taps to delete: the first arms it for three seconds. */
export function ConfirmButton({ label, confirm, onConfirm, className = '' }: { label: string; confirm: string; onConfirm: () => void; className?: string }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return <button type="button" className={`text-sm text-alert ${className}`} onClick={() => (armed ? onConfirm() : setArmed(true))}>{armed ? confirm : label}</button>;
}

export const Panel = ({ title, hint, children, className = '' }: { title?: string; hint?: string; children: ReactNode; className?: string }) => (
  <section className={`card !rounded-2xl p-5 ${className}`}>
    {title && <h2 className="text-lg font-semibold">{title}</h2>}
    {hint && <p className="mt-0.5 text-sm text-mist">{hint}</p>}
    <div className={title ? 'mt-4' : ''}>{children}</div>
  </section>
);
