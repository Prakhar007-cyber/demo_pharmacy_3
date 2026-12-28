import { daysBetween, missedWeeks } from "./dates";
import { diffLists, type ListDiff } from "./prices/diff";
import { priceLists } from "./prices/repository";

export interface HistoryEntry {
  date: string;
  count: number;
  previous: string | null;
  /** Null for the first list. */
  diff: ListDiff | null;
  daysSincePrevious: number | null;
  missed: number;
}

let history: Promise<HistoryEntry[]> | null = null;

/** Every published list, newest first. Worked out once per build worker. */
export function getHistory(): Promise<HistoryEntry[]> {
  history ??= (async () => {
    const dates = await priceLists.listDates();
    return Promise.all(
      dates.map(async (date, i) => {
        const list = (await priceLists.getList(date))!;
        const previous = dates[i + 1] ?? null;
        const before = previous ? await priceLists.getList(previous) : null;
        return {
          date, count: list.items.length, previous,
          diff: before ? diffLists(before.items, list.items) : null,
          daysSincePrevious: previous ? daysBetween(previous, date) : null,
          missed: previous ? missedWeeks(previous, date) : 0,
        };
      }),
    );
  })();
  return history;
}

export const PAGE_SIZE = 50;
export const pageCount = (items: number) => Math.max(1, Math.ceil(items / PAGE_SIZE));
