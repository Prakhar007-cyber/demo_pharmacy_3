export type Availability = "in-stock" | "low-stock" | "out-of-stock";
export const AVAILABILITIES: readonly Availability[] = ["in-stock", "low-stock", "out-of-stock"];

/** Prices are decimal strings with exactly two decimals. */
export interface Medicine {
  id: string;
  brand: string;
  generic: string;
  manufacturer: string;
  form: string;
  strength: string;
  pack: string;
  ptr: string;
  ptc: string;
  mrp: string;
  availability: Availability;
  rx: boolean;
}

export interface PriceList {
  date: string;
  items: Medicine[];
}

/** Compact JSON sent to the browser. The id is rebuilt from the row. */
export type PackedRow = [brand: string, generic: string, manufacturer: string, form: string, strength: string, pack: string, ptr: string, ptc: string, mrp: string, availability: number, rx: 0 | 1];

export interface PackedList {
  date: string;
  rows: PackedRow[];
}
