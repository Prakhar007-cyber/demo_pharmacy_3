"use client";

import { formatDay } from "@/lib/dates";
import type { UiText } from "@/lib/i18n/ui";
import { nearestStop, type Slot } from "@/lib/prices/timeline";
import { Slider } from "./ui/slider";

/** One stop a week, lined up under a chart with one column a week. Missed weeks cannot be chosen. */
export function WeekSlider({ slots, index, onChange, valueText, t }: { slots: Slot[]; index: number; onChange: (i: number) => void; valueText: string; t: UiText }) {
  return (
    <div>
      {/* The handle is 24px wide, so its centre travels from the middle of the first column to the middle of the last. */}
      <div style={{ marginInline: `calc(${50 / slots.length}% - 12px)` }}>
        <Slider value={index} max={slots.length - 1} label={t.time.slider} valueText={valueText} onChange={(v) => v !== index && onChange(nearestStop(slots, index, v))} />
      </div>
      <p aria-hidden="true" className="flex justify-between text-sm text-soft"><span>{formatDay(slots[0]!.date, t.lang)}</span><span>{formatDay(slots.at(-1)!.date, t.lang)}</span></p>
    </div>
  );
}
