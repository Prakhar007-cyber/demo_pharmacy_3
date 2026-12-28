import { comparePrices } from "@/lib/money";
import type { Medicine } from "./types";

export interface Change {
  before: Medicine;
  after: Medicine;
}

/** "Up" and "down" mean PTC, the price a patient pays. Lists where only PTR or MRP moved are kept apart. */
export interface ListDiff {
  up: Change[];
  down: Change[];
  added: Medicine[];
  removed: Medicine[];
  otherPrice: Change[];
  total: number;
}

export function diffLists(before: readonly Medicine[], after: readonly Medicine[]): ListDiff {
  const old = new Map(before.map((m) => [m.id, m]));
  const ids = new Set(after.map((m) => m.id));
  const d: ListDiff = { up: [], down: [], added: [], removed: before.filter((m) => !ids.has(m.id)), otherPrice: [], total: 0 };
  for (const m of after) {
    const prev = old.get(m.id);
    if (!prev) {
      d.added.push(m);
      continue;
    }
    const c = comparePrices(m.ptc, prev.ptc);
    if (c > 0) d.up.push({ before: prev, after: m });
    else if (c < 0) d.down.push({ before: prev, after: m });
    else if (prev.ptr !== m.ptr || prev.mrp !== m.mrp) d.otherPrice.push({ before: prev, after: m });
  }
  d.total = d.up.length + d.down.length + d.added.length + d.removed.length + d.otherPrice.length;
  return d;
}
