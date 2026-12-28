"use client";

import { useState } from "react";
import { formatDate, formatDay } from "@/lib/dates";
import { fill, plural } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/lang";
import type { UiText } from "@/lib/i18n/ui";
import type { Slot } from "@/lib/prices/timeline";
import { WeekSlider } from "./WeekSlider";

export interface WeekGroup {
  title: string;
  count: number;
  /** The first few, ready to read. */
  items: { name: string; detail: string }[];
}
export interface WeekSummary {
  total: number;
  /** Null for the first list. */
  groups: WeekGroup[] | null;
}

/** The same slider as a medicine's, moving through whole lists. `weeks` has null where a week was missed. */
export function HistoryMachine({ slots, weeks, t }: { slots: Slot[]; weeks: (WeekSummary | null)[]; t: UiText }) {
  const [index, setIndex] = useState(slots.length - 1);
  const week = weeks[index]!;
  const { date } = slots[index]!;
  const most = Math.max(1, ...weeks.map((w) => w?.total ?? 0));
  const n = slots.length;
  const changes = week.groups ? plural(week.total, t.time.changesCount) : t.time.firstList;
  const missed = slots.filter((s) => s.missed);
  return (
    <section aria-labelledby="machine" className="needs-js no-print mb-12 grid gap-x-12 gap-y-6 border-b border-rule pb-9 lg:grid-cols-2" data-testid="history-machine">
      <div>
        <h2 id="machine">{t.time.history}</h2>
        <p className="mt-1 mb-4 text-soft">{t.time.historyHint}</p>
        <div className="weeks-chart" aria-hidden="true">
          <div className="weeks-now" style={{ width: `${100 / n}%`, transform: `translateX(${index * 100}%)` }} />
          {slots.map((s, i) => {
            const at = { left: `${(i * 100) / n}%`, width: `${100 / n}%` };
            if (s.missed) return <div key={s.date} data-testid="missed-week" className="weeks-gap" style={at}><span>{t.time.missed}</span></div>;
            const total = weeks[i]!.total;
            return (
              <button key={s.date} type="button" tabIndex={-1} className="absolute inset-y-0 flex flex-col items-center justify-end" style={at} onClick={() => setIndex(i)}>
                <span className="figures text-sm">{weeks[i]!.groups ? total : ""}</span>
                <span className={`w-3/5 transition-colors ${i === index ? "bg-teal" : "bg-teal/35"}`} style={{ height: `${(total * 74) / most}%` }} />
              </button>
            );
          })}
        </div>
        <WeekSlider slots={slots} index={index} onChange={setIndex} valueText={`${fill(t.time.listOf, { date: formatDay(date, t.lang) })}. ${changes}`} t={t} />
        {missed.map((s) => <p key={s.date} className="mt-2 text-sm text-amber">{fill(t.time.missedNote, { date: formatDay(s.date, t.lang) })}</p>)}
      </div>
      <div>
        <h3 className="text-xl">{fill(t.time.listOf, { date: formatDate(date, t.lang) })}</h3>
        <p className="mb-3 text-soft">{changes}</p>
        <div key={date} className="h-80 animate-[fade_150ms_ease-out] overflow-y-auto border-t border-rule pr-2" tabIndex={0} role="region" aria-label={fill(t.time.listOf, { date: formatDate(date, t.lang) })}>
          {week.groups?.map((g) => (
            <div key={g.title} className="border-b border-rule py-2.5">
              <h4 className="font-semibold text-teal">{g.title}: <span className="figures">{g.count}</span></h4>
              {g.count === 0 && <p className="text-soft">{t.time.nothing}</p>}
              <ul>{g.items.map((m) => <li key={m.name + m.detail} className="flex justify-between gap-4"><span>{m.name}</span><span className="figures">{m.detail}</span></li>)}</ul>
              {g.count > g.items.length && <p className="text-soft">{fill(t.time.more, { n: g.count - g.items.length })}</p>}
            </div>
          ))}
        </div>
        <p><a className="inline-flex min-h-11 items-center font-semibold" href={href(t.lang, `/prices/${date}${week.groups ? "/changes" : ""}`)}>{week.groups ? t.time.all : fill(t.time.listOf, { date: formatDate(date, t.lang) })}</a></p>
      </div>
    </section>
  );
}
