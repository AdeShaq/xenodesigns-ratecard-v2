/** A fixed price or an inclusive [min, max] range. */
export type Price = number | [number, number];

export interface ServiceOption {
  id: string;
  label: string;
  priceAdjustmentNGN?: Price;
  priceAdjustmentUSD?: Price;
}

export type Tier = 'bronze' | 'silver' | 'gold' | 'diamond';

export interface Service {
  id: string;
  name: string;
  /** One sentence on what the client walks away with. */
  pitch: string;
  /** What's delivered, one item per entry. */
  includes?: string[];
  /** Who this is the right pick for. */
  bestFor?: string;
  timeline?: string;
  /** Short flag shown on the card, e.g. "Most chosen". */
  badge?: string;
  /** Shown after the price, e.g. "per slide". */
  unit?: string;
  /** For clients in Nigeria. */
  priceNGN: Price;
  /** For everyone else. Worked out from naira until it is set. */
  priceUSD?: Price;
  options?: ServiceOption[];
  /** Kept in the admin but left off the public page. */
  hidden?: boolean;
  /** Shown on the home page as a recommended pick. */
  featured?: boolean;
  tier?: Tier;
}

/** The two doors a visitor can walk through. */
export type Track = 'design' | 'dev';

export interface Category {
  id: string;
  title: string;
  /** One-line case for the category, shown under its heading. */
  intro: string;
  /** Which door leads here. Older saved content has none; see trackOf(). */
  track?: Track;
  services: Service[];
}

/** One line of the client's order. Prices are resolved at read time from the catalog. */
export interface OrderLine {
  serviceId: string;
  quantity: number;
  optionIds: string[];
  note: string;
  /** Quote mode only: agreed unit price per currency, overriding the catalog. */
  agreed?: Partial<Record<'NGN' | 'USD', number>>;
  /** Quote mode only: edited list of what's included, one per line, printed on the invoice. */
  contents?: string;
}

export interface ClientInfo {
  name: string;
  company: string;
  email: string;
  phone: string;
}
