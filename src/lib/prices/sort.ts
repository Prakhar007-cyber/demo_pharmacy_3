import { AVAILABILITIES, type Medicine } from "./types";

export type SortColumn = "brand" | "generic" | "manufacturer" | "pack" | "ptr" | "ptc" | "mrp" | "availability";
export const SORT_COLUMNS: readonly SortColumn[] = ["brand", "generic", "manufacturer", "pack", "ptr", "ptc", "mrp", "availability"];
export interface Sort {
  column: SortColumn;
  descending: boolean;
}

const collator = new Intl.Collator("en", { numeric: true });
/** Prices always have two decimals, so without the dot they are whole paise. Exact, and quick to compare. */
const paise = (price: string) => Number(price.replace(".", ""));

export function sortMedicines(items: readonly Medicine[], { column, descending }: Sort): Medicine[] {
  const direction = descending ? -1 : 1;
  const compare = (a: Medicine, b: Medicine): number => {
    switch (column) {
      case "ptr": case "ptc": case "mrp": return paise(a[column]) - paise(b[column]);
      case "availability": return AVAILABILITIES.indexOf(a.availability) - AVAILABILITIES.indexOf(b.availability);
      case "brand": return collator.compare(a.brand, b.brand) || collator.compare(a.strength, b.strength);
      default: return collator.compare(a[column], b[column]);
    }
  };
  return [...items].sort((a, b) => direction * compare(a, b));
}

/** "ptc.desc" in the address bar. Anything unknown means the normal order. */
export function parseSort(value: string | null): Sort | null {
  const [column, dir] = (value ?? "").split(".");
  const known = SORT_COLUMNS.find((c) => c === column);
  return known ? { column: known, descending: dir === "desc" } : null;
}
export const sortValue = (s: Sort) => `${s.column}.${s.descending ? "desc" : "asc"}`;
