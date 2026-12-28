"use client";

import { useCallback, useEffect, useState } from "react";
import { loadPriceList } from "./prices/load";
import type { SearchIndex } from "./prices/search";
import type { Medicine } from "./prices/types";

export interface LoadedList {
  date: string;
  items: Medicine[];
  byId: ReadonlyMap<string, Medicine>;
  index: SearchIndex;
}

/** Fetches the list and the search code together, only while `wanted` is true. */
export function usePriceList(date: string, wanted = true): { list: LoadedList | null; failed: boolean; retry: () => void } {
  const [list, setList] = useState<LoadedList | null>(null);
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!wanted) return;
    let current = true;
    Promise.all([loadPriceList(date), import("./prices/search")])
      .then(([{ items }, { createSearchIndex }]) => {
        if (!current) return;
        setFailedFor(null);
        setList({ date, items, byId: new Map(items.map((m) => [m.id, m])), index: createSearchIndex(items) });
      })
      .catch(() => current && setFailedFor(date));
    return () => {
      current = false;
    };
  }, [date, wanted, attempt]);

  const retry = useCallback(() => {
    setFailedFor(null);
    setAttempt((n) => n + 1);
  }, []);
  return { list: list?.date === date ? list : null, failed: failedFor === date, retry };
}
