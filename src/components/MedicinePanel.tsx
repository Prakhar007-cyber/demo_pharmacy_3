"use client";

import { useEffect, useMemo, useState } from "react";
import { formatDate } from "@/lib/dates";
import { formatRupees } from "@/lib/format";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/lang";
import { formLabel, packLabel, unitLabel, type UiText } from "@/lib/i18n/ui";
import { difference, perUnitPrice } from "@/lib/money";
import { loadHistory } from "@/lib/prices/load";
import { parsePack } from "@/lib/prices/pack";
import { buildSlots, readHistory, type PackedHistory } from "@/lib/prices/timeline";
import type { Medicine } from "@/lib/prices/types";
import { PriceScale } from "./PriceScale";
import { Qr } from "./Qr";
import { TimeMachine } from "./TimeMachine";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "./ui/sheet";

interface Props {
  /** Undefined closes the panel. */
  medicine: Medicine | undefined;
  date: string;
  siteUrl: string;
  t: UiText;
  onClose: () => void;
}

export function MedicinePanel({ medicine, date, siteUrl, t, onClose }: Props) {
  // The last medicine stays on the panel while it slides away.
  const [shown, setShown] = useState(medicine);
  if (medicine && medicine !== shown) setShown(medicine);
  return (
    <Sheet open={!!medicine} onOpenChange={(open) => !open && onClose()}>
      {shown && (
        <SheetContent aria-describedby={undefined}>
          <PanelBody key={shown.id} medicine={shown} date={date} siteUrl={siteUrl} t={t} />
        </SheetContent>
      )}
    </Sheet>
  );
}

function PanelBody({ medicine: m, date, siteUrl, t }: Omit<Props, "medicine" | "onClose"> & { medicine: Medicine }) {
  const [history, setHistory] = useState<PackedHistory | "failed" | null>(null);
  const [week, setWeek] = useState<number | null>(null);
  // The chart and the QR code are drawn once the panel has slid in, so a slow phone does not stutter.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), 260);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    let current = true;
    loadHistory().then((h) => current && setHistory(h), () => current && setHistory("failed"));
    return () => {
      current = false;
    };
  }, []);

  const past = useMemo(() => {
    if (!history || history === "failed") return null;
    const slots = buildSlots(history.dates);
    const prices = readHistory(history, m.id);
    const here = slots.findIndex((s) => s.date === date);
    return prices && here >= 0 ? { slots, prices, here } : null;
  }, [history, m.id, date]);
  const index = week ?? past?.here ?? 0;
  const prices = past ? past.prices[index] ?? null : m;
  const shownDate = past ? past.slots[index]!.date : date;

  const name = `${m.brand} ${m.strength}`.trim();
  const pack = parsePack(m.pack);
  const unit = prices && pack && pack.count > 1 ? perUnitPrice(prices.ptc, pack.count) : null;
  const facts: [string, string][] = [
    [t.columns.generic, m.generic],
    [t.columns.manufacturer, m.manufacturer],
    [t.columns.form, formLabel(m.form, t)],
    ...(m.strength ? [[t.columns.strength, m.strength] as [string, string]] : []),
    [t.columns.pack, packLabel(m.pack, t)],
    [t.columns.availability, t.availability[m.availability]],
    [t.columns.rx, m.rx ? t.rx : t.noRx],
  ];
  // A phone can open the address this page came from. "localhost" means nothing to it.
  const origin = ["localhost", "127.0.0.1"].includes(location.hostname) ? siteUrl : location.origin;
  const link = `${origin}${href(t.lang, "/prices")}?item=${encodeURIComponent(m.id)}`;

  return (
    <>
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-rule bg-white px-5 py-3 sm:px-8">
        <div>
          <SheetTitle className="text-2xl leading-tight">{name}</SheetTitle>
          <p className="text-soft">{m.generic}, {packLabel(m.pack, t)}</p>
        </div>
        <SheetClose className="-mr-3 min-h-11 shrink-0 px-3 font-semibold text-teal underline">{t.detail.close}</SheetClose>
      </div>
      <div className="space-y-8 px-5 pt-4 pb-10 sm:px-8">
        <section>
          <p className="mb-1 font-semibold" data-testid="prices-on">{fill(t.time.pricesOn, { date: formatDate(shownDate, t.lang) })}</p>
          <div className="relative">
            <div className={prices ? "" : "invisible"}><PriceScale prices={prices ?? m} name={name} t={t} /></div>
            {!prices && <p className="absolute inset-0 flex items-center justify-center border border-dashed border-amber px-6 text-center text-lg">{fill(t.time.absent, { date: formatDate(shownDate, t.lang) })}</p>}
          </div>
        </section>

        <div className="min-h-[22.5rem]">
          {past && settled ? <TimeMachine {...past} index={index} onChange={setWeek} t={t} /> : <p className="text-soft">{history === "failed" ? t.time.failed : t.time.loading}</p>}
        </div>

        <section className="border-t border-rule">
          {prices && unit && pack && (
            <p className="flex justify-between gap-4 border-b border-rule py-2">
              <span>{fill(t.detail.perUnit, { unit: unitLabel(pack.unit, t) })}{!unit.exact && <span className="text-soft"> ({t.detail.rounded})</span>}</span>
              <span className="figures font-semibold">{formatRupees(unit.amount)}</span>
            </p>
          )}
          {prices && (prices.ptc === prices.mrp
            ? <p className="border-b border-rule py-2">{t.detail.sameAsMrp}</p>
            : <p className="flex justify-between gap-4 border-b border-rule py-2"><span>{t.detail.belowMrp}</span><span className="figures font-semibold">{formatRupees(difference(prices.mrp, prices.ptc))}</span></p>)}
          {!pack && <p className="border-b border-rule py-2 text-soft">{t.detail.unclearPack}</p>}
        </section>

        <dl>
          {facts.map(([k, v]) => <div key={k} className="grid grid-cols-[9rem_minmax(0,1fr)] gap-3 py-1"><dt className="text-soft">{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p><a className="btn" href={`${href(t.lang, "/bill-check")}?date=${date}&add=${encodeURIComponent(m.id)}`}>{t.detail.billCheck}</a></p>
        <section className="flex items-center gap-4 border-t border-rule pt-6">
          <div className="-ml-2 aspect-square w-36 shrink-0" data-testid="medicine-qr" data-url={link}>{settled && <Qr url={link} label={fill(t.qr.alt, { name })} />}</div>
          <h3>{t.qr.title}</h3>
        </section>
        <p className="text-sm text-soft">{fill(t.detail.list, { date: formatDate(date, t.lang) })}</p>
      </div>
    </>
  );
}
