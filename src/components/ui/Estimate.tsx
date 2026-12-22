import { ngn, isRange, lo, priceLabel, usd } from '../../lib/money';
import { useStore } from '../../lib/store';
import type { Service } from '../../lib/types';

/** Marks a price as an estimate. Quotes agreed with the owner are not estimates, so it steps aside there. */
export const EstimateTag = ({ className = '' }: { className?: string }) => {
  const { quoteMode } = useStore();
  if (quoteMode) return null;
  return <span className={`inline-flex items-center rounded-md border border-dashed border-current px-1.5 py-0.5 font-sans text-xs font-semibold leading-none tracking-normal ${className}`}>Estimate</span>;
};

/** A service's price, always shown with its estimate mark, dollars and what can change it. */
export function ServicePrice({ s, big = false }: { s: Service; big?: boolean }) {
  const { toUSD } = useStore();
  const free = lo(s.priceNGN) === 0 && !isRange(s.priceNGN);
  const dollars = Array.isArray(s.priceNGN) ? priceLabel([toUSD(s.priceNGN[0]), toUSD(s.priceNGN[1])], n => usd(Math.round(n))) : usd(Math.round(toUSD(s.priceNGN)));
  return (
    <div>
      {!free && <EstimateTag className="mb-2 text-sky" />}
      <p className={`figure leading-none ${big ? 'text-[clamp(1.75rem,4.5vw,3rem)]' : 'text-[clamp(1rem,7.2cqi,1.5rem)]'}`}>
        <span className="whitespace-nowrap">{priceLabel(s.priceNGN, ngn).replace('–', ' – ')}</span>{s.unit && <span className="ml-1.5 inline-block font-sans text-sm font-normal text-mist">{s.unit}</span>}
      </p>
      {!free && <p className="mt-1.5 text-sm text-mist">about {dollars}</p>}
    </div>
  );
}
