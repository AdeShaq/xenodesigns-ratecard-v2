import { hi, isRange, priceLabel } from '../../lib/money';
import { useStore } from '../../lib/store';
import type { Service } from '../../lib/types';

/** Marks a price as an estimate. Quotes agreed with the owner are not estimates, so it steps aside there. */
export const EstimateTag = ({ className = '' }: { className?: string }) => {
  const { quoteMode } = useStore();
  if (quoteMode) return null;
  return <span className={`inline-flex items-center rounded-md border border-dashed border-current px-1.5 py-0.5 font-sans text-xs font-semibold leading-none tracking-normal ${className}`}>Estimate</span>;
};

/** A service's price, always shown with its estimate mark, in the visitor's currency. */
export function ServicePrice({ s, big = false }: { s: Service; big?: boolean }) {
  const { priceOf, money } = useStore();
  const price = priceOf(s);
  const free = hi(price) === 0;
  return (
    <div>
      {!free && <EstimateTag className="mb-2 text-sky" />}
      <p className={`figure leading-none ${big ? (isRange(price) ? 'text-[clamp(1.1rem,6cqi,2.1rem)]' : 'text-[clamp(1.75rem,8cqi,3rem)]') : 'text-[clamp(1rem,7.2cqi,1.5rem)]'}`}>
        {/* A range may break after the dash, never inside a number. */}
        {priceLabel(price, money).split(/(?<=– )/).map(part => <span key={part} className="inline-block whitespace-pre">{part}</span>)}{s.unit && <span className="ml-1.5 inline-block font-sans text-sm font-normal text-mist">{s.unit}</span>}
      </p>
    </div>
  );
}
