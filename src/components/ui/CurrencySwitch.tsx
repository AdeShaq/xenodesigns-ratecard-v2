import { SYMBOL, type Currency } from '../../lib/money';
import { useStore } from '../../lib/store';

const OPTIONS: [Currency, string][] = [['NGN', 'Nigeria'], ['USD', 'International']];

/** Chooses the price list. `compact` shows only the symbols, for the navigation bar. */
export default function CurrencySwitch({ compact = false }: { compact?: boolean }) {
  const { currency, setCurrency } = useStore();
  return (
    <div role="group" aria-label="Price list" className="inline-flex rounded-full bg-white/10 p-1 text-sm">
      {OPTIONS.map(([c, label]) => (
        <button key={c} type="button" aria-pressed={currency === c} aria-label={`${label} prices, ${c === 'NGN' ? 'naira' : 'US dollars'}`} onClick={() => setCurrency(c)}
          className={`rounded-full font-semibold transition-colors ${compact ? 'min-w-8 px-2.5 py-1' : 'px-3.5 py-1.5'} ${currency === c ? 'bg-snow text-night' : 'text-mist hover:text-snow'}`}>
          {compact ? SYMBOL[c] : `${label} ${SYMBOL[c]}`}
        </button>
      ))}
    </div>
  );
}
