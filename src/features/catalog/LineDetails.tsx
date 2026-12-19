import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { hi, isRange, lo, ngn } from '../../lib/money';
import { prefersReducedMotion } from '../../lib/motion';
import { useStore } from '../../lib/store';
import type { OrderLine, Service } from '../../lib/types';

/** Opens under a picked service: add-ons, a brief for the studio, or (quote mode) the agreed price. */
export default function LineDetails({ service, line }: { service: Service; line: OrderLine }) {
  const { dispatch, quoteMode } = useStore();
  const box = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (!prefersReducedMotion()) gsap.from(box.current, { height: 0, opacity: 0, duration: 0.4, ease: 'power3.out' });
  });
  const id = service.id;

  return (
    <div ref={box} className="overflow-hidden">
      <div className="pl-5 pb-6 grid gap-4 sm:max-w-[38rem]">
        {service.options?.map(o => (
          <label key={o.id} className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              className="size-5 accent-[var(--color-ink)]"
              checked={line.optionIds.includes(o.id)}
              onChange={() => dispatch({ type: 'toggleOption', serviceId: id, optionId: o.id })}
            />
            <span>
              {o.label}
              {o.priceAdjustmentNGN !== undefined && (
                <span className="text-ink-soft"> (+{ngn(lo(o.priceAdjustmentNGN))}{isRange(o.priceAdjustmentNGN) ? `–${ngn(hi(o.priceAdjustmentNGN))}` : ''})</span>
              )}
            </span>
          </label>
        ))}

        {quoteMode ? (
          <>
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor={`agreed-${id}`} className="font-medium">Agreed price per unit</label>
                {isRange(service.priceNGN) && (
                  <div className="flex gap-2 text-sm">
                    {[lo(service.priceNGN), hi(service.priceNGN)].map(v => (
                      <button key={v} className="px-2 py-0.5 rounded-full border border-ink-faint hover:border-ink" onClick={() => dispatch({ type: 'agreed', serviceId: id, value: v })}>
                        {ngn(v)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="relative mt-1.5">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft">₦</span>
                <input
                  id={`agreed-${id}`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  className="field pl-7"
                  placeholder={String(lo(service.priceNGN))}
                  value={line.agreedNGN ?? ''}
                  onChange={e => dispatch({ type: 'agreed', serviceId: id, value: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)) })}
                />
              </div>
            </div>
            <div>
              <label htmlFor={`contents-${id}`} className="font-medium">What's included, as printed on the invoice</label>
              <textarea
                id={`contents-${id}`}
                rows={4}
                className="field mt-1.5"
                value={line.contents ?? service.shortDescription}
                onChange={e => dispatch({ type: 'contents', serviceId: id, value: e.target.value })}
              />
            </div>
          </>
        ) : (
          <div>
            <label htmlFor={`note-${id}`} className="font-medium">Anything specific? <span className="font-normal text-ink-soft">(optional)</span></label>
            <textarea
              id={`note-${id}`}
              rows={2}
              className="field mt-1.5"
              placeholder="A style, a deadline, a reference you like"
              value={line.note}
              onChange={e => dispatch({ type: 'note', serviceId: id, note: e.target.value })}
            />
            {line.note.trim() && (
              <p className="mt-1.5 text-sm text-alert">We'll price this one with you after a quick chat, so it's left out of the total for now.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
