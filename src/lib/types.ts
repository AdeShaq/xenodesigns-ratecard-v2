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
  description: string;
  /** Newline-separated contents. A line starting with `*` is a timeline footnote. */
  shortDescription: string;
  priceNGN: Price;
  priceUSD: Price;
  options?: ServiceOption[];
  tier?: Tier;
}

export interface Category {
  category: string;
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
  /** Quote mode only: edited contents list printed on the invoice. */
  contents?: string;
}

export interface ClientInfo {
  name: string;
  company: string;
  email: string;
}
