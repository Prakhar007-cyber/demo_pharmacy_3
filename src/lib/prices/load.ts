import { unpackList } from "./packed";
import type { PackedHistory } from "./timeline";
import type { PackedList, PriceList } from "./types";

const cache = new Map<string, Promise<PriceList>>();

/** Browser only. Each list is fetched once per visit; a failed fetch can be tried again. */
export function loadPriceList(date: string): Promise<PriceList> {
  let list = cache.get(date);
  if (!list) {
    list = fetch(`/data/${date}.json`).then(async (r) => {
      if (!r.ok) throw new Error(`Price list ${date}: ${r.status}`);
      return unpackList((await r.json()) as PackedList);
    });
    list.catch(() => cache.delete(date));
    cache.set(date, list);
  }
  return list;
}

let history: Promise<PackedHistory> | null = null;

/** Every medicine's prices over the last lists, fetched once, when a panel first opens. */
export function loadHistory(): Promise<PackedHistory> {
  if (!history) {
    history = fetch("/data/history.json").then(async (r) => {
      if (!r.ok) throw new Error(`Price history: ${r.status}`);
      return (await r.json()) as PackedHistory;
    });
    history.catch(() => (history = null));
  }
  return history;
}
