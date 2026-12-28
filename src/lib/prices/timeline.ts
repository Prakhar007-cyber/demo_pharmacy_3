import { addDays, missedWeeks } from "@/lib/dates";
import { comparePrices, difference, percentOf } from "@/lib/money";
import type { PriceKey, Prices } from "./scale";
import type { PriceList } from "./types";

export interface Slot {
  date: string;
  /** No list was published this week. */
  missed: boolean;
}

/** One slot a week, oldest first. A week without a list keeps its own empty place. */
export function buildSlots(dates: readonly string[]): Slot[] {
  return dates.flatMap((date, i) => {
    const previous = dates[i - 1];
    const gap = previous ? missedWeeks(previous, date) : 0;
    return [...Array.from({ length: gap }, (_, k) => ({ date: addDays(previous!, 7 * (k + 1)), missed: true })), { date, missed: false }];
  });
}

/** Where a slider lands when moved from one slot towards another. Missed weeks are stepped over. */
export function nearestStop(slots: readonly Slot[], from: number, to: number): number {
  const step = to >= from ? 1 : -1;
  let i = to;
  while (slots[i]?.missed) i += step;
  return slots[i] ? i : from;
}

type PackedPrices = [ptr: string, ptc: string, mrp: string];
/** 0 means "same as the list before". null means "not in this list". */
type PackedWeek = PackedPrices | 0 | null;
export interface PackedHistory {
  dates: string[];
  items: Record<string, PackedWeek[]>;
}

/** Lists must be oldest first. */
export function packHistory(lists: readonly PriceList[]): PackedHistory {
  const items: PackedHistory["items"] = {};
  const last = new Map<string, string>();
  lists.forEach((list, i) => {
    for (const m of list.items) {
      const weeks = (items[m.id] ??= Array<PackedWeek>(lists.length).fill(null));
      const key = `${m.ptr}|${m.ptc}|${m.mrp}`;
      const same = i > 0 && weeks[i - 1] !== null && last.get(m.id) === key;
      weeks[i] = same ? 0 : [m.ptr, m.ptc, m.mrp];
      last.set(m.id, key);
    }
  });
  return { dates: lists.map((l) => l.date), items };
}

/** One entry for each slot. null where there is no price, for either reason. */
export function readHistory(packed: PackedHistory, id: string): (Prices | null)[] | null {
  const weeks = packed.items[id];
  if (!weeks) return null;
  let current: Prices | null = null;
  const byList = weeks.map((w) => (current = w === 0 ? current : w && { ptr: w[0], ptc: w[1], mrp: w[2] }));
  let i = 0;
  return buildSlots(packed.dates).map((s) => (s.missed ? null : byList[i++] ?? null));
}

export type WeekChange =
  | { kind: "latest" | "same" | "absent"; amount: null }
  | { kind: "lower" | "higher" | "only"; amount: string };

/** A week's PTC against the latest list. "only" means the latest list no longer has this medicine. */
export function compareWeek(prices: readonly (Prices | null)[], index: number): WeekChange {
  const then = prices[index];
  const now = prices.at(-1);
  if (!then) return { kind: "absent", amount: null };
  if (index === prices.length - 1) return { kind: "latest", amount: null };
  if (!now) return { kind: "only", amount: then.ptc };
  const c = comparePrices(then.ptc, now.ptc);
  if (c === 0) return { kind: "same", amount: null };
  return c < 0 ? { kind: "lower", amount: difference(now.ptc, then.ptc) } : { kind: "higher", amount: difference(then.ptc, now.ptc) };
}

export interface StepChart {
  /** SVG paths in a box one unit wide per slot and 100 units high. */
  paths: Record<PriceKey, string>;
  /** Height of a price in the same box, from the top. */
  y: (price: string) => number;
  low: string;
  high: string;
}

/** A price holds for its whole week, so lines are steps. A slot without a price breaks the line. */
export function chartOf(prices: readonly (Prices | null)[]): StepChart {
  const all = prices.flatMap((p) => (p ? [p.ptr, p.ptc, p.mrp] : []));
  const low = all.reduce((a, b) => (comparePrices(b, a) < 0 ? b : a));
  const high = all.reduce((a, b) => (comparePrices(b, a) > 0 ? b : a));
  const range = difference(high, low);
  const y = (price: string) => (range === "0.00" ? 50 : Math.round((92 - percentOf(difference(price, low), range) * 0.84) * 100) / 100);
  const path = (key: PriceKey) =>
    prices.map((p, i) => (p ? `${prices[i - 1] ? "V" : `M${i} `}${y(p[key])}H${i + 1}` : "")).join("");
  return { paths: { ptr: path("ptr"), ptc: path("ptc"), mrp: path("mrp") }, y, low, high };
}
