import { useRef, type MouseEvent } from 'react';
import Stepper from '../../components/ui/Stepper';
import { hi, isRange, lo, ngn, priceLabel, usd } from '../../lib/money';
import { toUSD } from '../../lib/pricing';
import { useStore } from '../../lib/store';
import type { Service } from '../../lib/types';
import { Tick } from './Hero';

/** A service as a card: a soft light follows the cursor, and picking it lights the edge pink. */
export default function ServiceCard({ s }: { s: Service }) {
  const { lineFor, dispatch, quoteMode } = useStore();
  const line = lineFor(s.id);
  const qty = line?.quantity ?? 0;
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: MouseEvent) => {
    const r = ref.current!.getBoundingClientRect();
    ref.current!.style.setProperty('--mx', `${e.clientX - r.left}px`);
    ref.current!.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  const usdLabel = lo(s.priceNGN) === 0 ? '' : isRange(s.priceNGN)
    ? `${usd(Math.round(toUSD(lo(s.priceNGN))))}–${usd(Math.round(toUSD(hi(s.priceNGN))))}`
    : usd(Math.round(toUSD(lo(s.priceNGN))));

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className={`group card relative flex flex-col overflow-hidden p-6 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] ${qty ? '!border-pink/70 shadow-[0_0_0_1px_var(--color-pink),0_20px_60px_-25px_rgba(255,79,163,0.55)]' : ''}`}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: 'radial-gradient(380px circle at var(--mx) var(--my), rgb(142 162 255 / 0.14), transparent 60%)' }} />
      <div className="relative flex items-start justify-between gap-3">
        <h3 className="display text-xl leading-tight">{s.name}</h3>
        {s.badge && <span className="chip shrink-0 bg-pink/15 text-pink">{s.badge}</span>}
      </div>
      <p className="relative mt-3 text-mist">{s.pitch}</p>
      {s.includes && (
        <ul className="relative mt-4 space-y-1.5 text-sm">
          {s.includes.map(i => <li key={i} className="flex gap-2"><Tick />{i}</li>)}
        </ul>
      )}
      <div className="relative mt-auto pt-6">
        <p className="figure whitespace-nowrap text-2xl leading-none">{priceLabel(s.priceNGN, ngn).replace('–', ' – ')}{s.unit && <span className="ml-1.5 font-sans text-sm font-normal text-mist">{s.unit}</span>}</p>
        <div className="mt-3 flex items-end justify-between gap-4">
          <div className="text-xs text-mist">
            {usdLabel && <p>about {usdLabel}{isRange(s.priceNGN) ? ', depending on scope' : ''}</p>}
            {s.timeline && <p className="mt-0.5">Ready in {s.timeline}</p>}
          </div>
          <Stepper value={qty} label={s.name} onChange={n => dispatch({ type: 'qty', serviceId: s.id, quantity: n })} />
        </div>
      </div>

      {line && (s.options?.length || !quoteMode) ? (
        <div className="relative mt-5 space-y-3 border-t border-line pt-4">
          {s.options?.map(o => (
            <label key={o.id} className="flex items-center gap-3 text-sm cursor-pointer">
              <input type="checkbox" className="size-4 accent-[var(--color-pink)]" checked={line.optionIds.includes(o.id)}
                onChange={() => dispatch({ type: 'toggleOption', serviceId: s.id, optionId: o.id })} />
              <span>{o.label}{o.priceAdjustmentNGN !== undefined && <span className="text-mist"> (+{priceLabel(o.priceAdjustmentNGN, ngn)})</span>}</span>
            </label>
          ))}
          {!quoteMode && (
            <details className="text-sm" open={!!line.note}>
              <summary className="cursor-pointer text-mist hover:text-snow">Add a note for us</summary>
              <textarea rows={2} className="field mt-2 text-sm" placeholder="Style, deadline, a reference you like" value={line.note}
                onChange={e => dispatch({ type: 'note', serviceId: s.id, note: e.target.value })} />
              {line.note.trim() && <p className="mt-1.5 text-alert">We'll price this with you after a short chat, so it's left out of the total for now.</p>}
            </details>
          )}
        </div>
      ) : null}
    </div>
  );
}
