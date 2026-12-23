import { countryName } from '../../lib/country';
import { useStore } from '../../lib/store';

/** Says which price list is showing and why, so nobody wonders whether they see the right one. */
export default function PriceListNote({ className = '' }: { className?: string }) {
  const { currency, country } = useStore();
  return (
    <p className={`text-sm text-mist ${className}`}>
      {currency === 'NGN' ? 'Prices for clients in Nigeria, in naira.' : country ? `International prices for ${countryName(country)}, in US dollars.` : 'International prices, in US dollars.'} You confirm your country at checkout.
    </p>
  );
}
