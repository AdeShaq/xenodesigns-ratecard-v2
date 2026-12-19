import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import Stepper from '../../components/ui/Stepper';
import { ngn, priceLabel, usd } from '../../lib/money';
import { prefersReducedMotion } from '../../lib/motion';
import { useStore } from '../../lib/store';
import type { Service } from '../../lib/types';
import LineDetails from './LineDetails';

export const splitContents = (text: string) =>
  text.split('\n').filter(Boolean).map(l => ({ text: l.replace(/\*/g, ''), footnote: l.startsWith('*') }));

export default function ServiceRow({ service }: { service: Service }) {
  const { lineFor, dispatch } = useStore();
  const line = lineFor(service.id);
  const qty = line?.quantity ?? 0;
  const swipe = useRef<HTMLDivElement>(null);

  // A pink highlighter pass marks the row as picked.
  useGSAP(() => {
    const on = qty > 0;
    if (prefersReducedMotion()) { gsap.set(swipe.current, { scaleX: on ? 1 : 0 }); return; }
    gsap.to(swipe.current, { scaleX: on ? 1 : 0, duration: on ? 0.5 : 0.3, ease: on ? 'expo.out' : 'power2.in' });
  }, { dependencies: [qty > 0] });

  const contents = splitContents(service.shortDescription);

  return (
    <li className="relative border-t border-ink-faint first:border-t-0">
      <div ref={swipe} aria-hidden className="absolute left-0 top-3 bottom-3 w-1.5 origin-left bg-pink scale-x-0" />
      <div className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-3 py-5 pl-5 sm:grid-cols-[1fr_11rem_auto] sm:items-start">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold leading-snug">{service.description}</h3>
          <p className="mt-1 text-ink-soft max-w-prose">{contents.map(c => c.text).join(' ')}</p>
        </div>
        <div className="col-start-1 row-start-2 sm:col-start-2 sm:row-start-1 sm:text-right">
          <p className="figure text-2xl leading-none">{priceLabel(service.priceNGN, ngn)}</p>
          {(Array.isArray(service.priceUSD) || service.priceUSD > 0) && (
            <p className="mt-1 text-sm text-ink-soft">{priceLabel(service.priceUSD, usd)}</p>
          )}
        </div>
        <div className="col-start-2 row-start-1 row-span-2 sm:col-start-3 sm:row-span-1 justify-self-end">
          <Stepper value={qty} label={service.description} onChange={n => dispatch({ type: 'qty', serviceId: service.id, quantity: n })} />
        </div>
      </div>
      {line && <LineDetails service={service} line={line} />}
    </li>
  );
}
