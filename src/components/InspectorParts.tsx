"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { ageInDays, isOnDuty } from "@/lib/dates";
import { plural } from "@/lib/i18n/fill";

/** Changes only while someone is looking, so a view left open passes from one shift to the next. */
const everyMinute = (onChange: () => void) => {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
};

export function DutyNow({ hours, label }: { hours: { from: string; to: string }; label: string }) {
  const on = useSyncExternalStore(everyMinute, () => isOnDuty(hours), () => false);
  return on ? <span className="inline-block bg-teal px-2 text-sm font-semibold text-white print:border print:border-ink print:bg-white print:text-ink">{label}</span> : null;
}

export function ListAge({ date, today, age }: { date: string; today: string; age: { one: string; other: string } }) {
  const days = useSyncExternalStore(everyMinute, () => ageInDays(date), () => null);
  return days === null || days < 0 ? null : <>{days === 0 ? today : plural(days, age)}</>;
}

/** Escape leaves the inspector view. */
export function ExitOnEscape({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("[role=dialog]")) router.push(to);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, to]);
  return null;
}
