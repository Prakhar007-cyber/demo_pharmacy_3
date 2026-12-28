"use client";

import { useSyncExternalStore } from "react";
import { ageInDays } from "@/lib/dates";

const noop = () => () => {};

/** Pages are static, so the age is worked out here, in the reader's browser, by the Indian date. */
export function Freshness({ date, template }: { date: string; template: string }) {
  const age = useSyncExternalStore(noop, () => ageInDays(date), () => 0);
  if (age <= 7) return null;
  return <p role="status" data-testid="stale" className="my-4 max-w-3xl border-l-4 border-amber py-1 pl-3 font-semibold text-amber">{template.replace("{n}", String(age))}</p>;
}
