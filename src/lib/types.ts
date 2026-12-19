/** A fixed price or an inclusive [min, max] range, in naira. */
export type Price = number | [number, number];

export interface ServiceOption {
  id: string;
  label: string;
  priceAdjustmentNGN?: Price;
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
  priceNGN: Price;
  options?: ServiceOption[];
  tier?: Tier;
}

export interface Category {
  id: string;
  title: string;
  /** One-line case for the category, shown under its heading. */
  intro: string;
  /** 'stack' = full-width pinned package cards; 'grid' = card grid. */
  layout: 'stack' | 'grid';
  services: Service[];
}

/** One line of the client's order. Prices are resolved at read time from the catalog. */
export interface OrderLine {
  serviceId: string;
  quantity: number;
  optionIds: string[];
  note: string;
  /** Quote mode only: agreed NGN unit price that overrides the catalog. */
  agreedNGN?: number;
  /** Quote mode only: edited list of what's included, one per line, printed on the invoice. */
  contents?: string;
}

export interface ClientInfo {
  name: string;
  company: string;
  email: string;
}
