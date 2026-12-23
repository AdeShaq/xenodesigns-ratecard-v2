import { SYMBOL, type Currency } from '../../lib/money';
import { useStore } from '../../lib/store';

const OPTIONS: [Currency, string][] = [['NGN', 'Nigeria'], ['USD', 'International']];

/** Chooses the price list for a quote. Visitors never see this: their country decides. */
export default function CurrencySwitch() {
  const { currency, setQuoteCurrency } = useStore();
  return (
    <div role="group" aria-label="Price list" className="inline-flex rounded-full bg-night/40 p-1 text-sm">
      {OPTIONS.map(([c, label]) => (
        <button key={c} type="button" aria-pressed={currency === c} aria-label={`${label} prices, ${c === 'NGN' ? 'naira' : 'US dollars'}`} onClick={() => setQuoteCurrency(c)}
          className={`rounded-full font-semibold transition-colors px-3.5 py-1.5 ${currency === c ? 'bg-snow text-night' : 'text-white'}`}>
          {label} {SYMBOL[c]}
        </button>
      ))}
    </div>
  );
}
