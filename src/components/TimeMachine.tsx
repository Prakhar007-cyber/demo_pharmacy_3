"use client";

import { formatDay } from "@/lib/dates";
import { formatRupees } from "@/lib/format";
import { fill } from "@/lib/i18n/fill";
import type { UiText } from "@/lib/i18n/ui";
import type { Prices } from "@/lib/prices/scale";
import { chartOf, compareWeek, type Slot } from "@/lib/prices/timeline";
import { RollingPrice } from "./RollingPrice";
import { WeekSlider } from "./WeekSlider";

export function weekSentence(prices: readonly (Prices | null)[], slots: readonly Slot[], index: number, t: UiText): string {
  const { kind, amount } = compareWeek(prices, index);
  return fill(t.time[kind], { date: formatDay(slots[index]!.date, t.lang), amount: amount ? formatRupees(amount) : "" });
}

export function TimeMachine({ slots, prices, index, onChange, t }: { slots: Slot[]; prices: (Prices | null)[]; index: number; onChange: (i: number) => void; t: UiText }) {
  const n = slots.length;
  const chart = chartOf(prices);
  const sentence = weekSentence(prices, slots, index, t);
  const at = prices[index];
  const missed = slots.filter((s) => s.missed);
  return (
    <section aria-labelledby="weeks-title" data-testid="time-machine">
      <h3 id="weeks-title">{t.time.title}</h3>
      <p className="mt-1 mb-3 min-h-12 text-lg leading-snug" data-testid="week-sentence">{sentence}</p>
      <div className="weeks">
        <div className="weeks-chart" role="img" aria-label={fill(t.time.chart, { low: formatRupees(chart.low), high: formatRupees(chart.high) })}>
          <div className="weeks-now" style={{ width: `${100 / n}%`, transform: `translateX(${index * 100}%)` }} />
          <svg viewBox={`0 0 ${n} 100`} preserveAspectRatio="none">
            <path className="is-mrp" d={chart.paths.mrp} /><path className="is-ptr" d={chart.paths.ptr} /><path className="is-ptc" d={chart.paths.ptc} />
          </svg>
          {slots.map((s, i) => s.missed && <div key={s.date} data-testid="missed-week" className="weeks-gap" style={{ left: `${(i * 100) / n}%`, width: `${100 / n}%` }}><span>{t.time.missed}</span></div>)}
        </div>
        {/* The prices sit here too, because on a phone the scale is off the screen while the slider moves. */}
        <p aria-hidden="true" className="flex min-h-7 flex-wrap justify-between gap-x-2 pt-1 text-sm">
          <span><i className="mr-1.5 inline-block w-4 border-t-2 border-dashed border-ink align-middle" />MRP {at && <RollingPrice amount={at.mrp} />}</span>
          <span className="font-semibold text-teal"><i className="mr-1.5 inline-block w-4 border-t-4 border-teal align-middle" />PTC {at && <RollingPrice amount={at.ptc} />}</span>
          <span><i className="mr-1.5 inline-block w-4 border-t-2 border-ink align-middle" />PTR {at && <RollingPrice amount={at.ptr} />}</span>
        </p>
        <WeekSlider slots={slots} index={index} onChange={onChange} valueText={sentence} t={t} />
      </div>
      {missed.map((s) => <p key={s.date} className="mt-2 text-sm text-amber">{fill(t.time.missedNote, { date: formatDay(s.date, t.lang) })}</p>)}
    </section>
  );
}
