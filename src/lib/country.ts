import type { Currency } from './money';

/** One rule for the whole site: based in Nigeria pays from the naira list, everyone else from the dollar list. */
export const currencyFor = (country: string): Currency => (country === 'NG' ? 'NGN' : 'USD');

export const isCountry = (v: unknown): v is string => typeof v === 'string' && /^[A-Z]{2}$/.test(v);

/** Only a stand-in for when the connection's country can't be read. */
export const guessCountry = (): string | null => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Africa/Lagos' ? 'NG' : null; } catch { return null; }
};

export async function fetchCountry(): Promise<string | null> {
  try {
    const res = await fetch('/api/where', { signal: AbortSignal.timeout(2500) });
    const { country } = await res.json();
    return isCountry(country) ? country : null;
  } catch { return null; }
}

const names = new Intl.DisplayNames(['en'], { type: 'region' });
export const countryName = (code: string) => { try { return names.of(code) ?? code; } catch { return code; } };

const CODES = 'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
export const COUNTRIES = CODES.map(code => ({ code, name: countryName(code) })).sort((a, b) => a.name.localeCompare(b.name));

/** True when an order's stated country and where it was sent from belong to different price lists. */
export const priceListMismatch = (o: { country: string | null; seen_country: string | null }) =>
  !!o.country && !!o.seen_country && currencyFor(o.country) !== currencyFor(o.seen_country);
