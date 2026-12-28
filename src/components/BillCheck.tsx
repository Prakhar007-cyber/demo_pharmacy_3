"use client";

import { AnimatePresence, LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { formatDate } from "@/lib/dates";
import { formatRupees } from "@/lib/format";
import { fill, plural } from "@/lib/i18n/fill";
import { packLabel, unitLabel, type UiText } from "@/lib/i18n/ui";
import { sumMoney, comparePrices } from "@/lib/money";
import { checkBill, type BillLine } from "@/lib/prices/bill";
import { parsePack } from "@/lib/prices/pack";
import type { Medicine } from "@/lib/prices/types";
import { usePriceList } from "@/lib/use-price-list";
import { useSearchString } from "@/lib/use-url-state";
import { RollingPrice } from "./RollingPrice";

export interface ListOption {
  date: string;
  label: string;
}
interface Entry extends BillLine {
  key: number;
  /** Kept so the name still shows if the medicine is missing from another list. */
  medicine: Medicine;
}

const loadMotion = () => import("@/lib/motion-features").then((f) => f.default);
const EASE = [0.22, 1, 0.36, 1] as const;

const SAMPLE = ["Ceftriaxone", "Pantoprazole", "Paracetamol", "Sodium chloride injection", "Ondansetron"];
const SAMPLE_EXTRA = "2.00";
const SAMPLE_GAP_MS = 450;

/** Five medicines at the list's own price, except one that is a little higher. */
function sampleBill(items: readonly Medicine[]): Omit<Entry, "key">[] {
  const found = SAMPLE.flatMap((generic) => items.find((x) => x.generic === generic && x.availability !== "out-of-stock") ?? []);
  const five = [...new Set([...found, ...items])].slice(0, 5);
  const higher = five.findIndex((x, i) => i > 0 && comparePrices(sumMoney([x.ptc, SAMPLE_EXTRA]), x.mrp) <= 0);
  return five.map((x, i) => ({ id: x.id, medicine: x, quantity: i === 0 || i === 3 ? "2" : "1", mode: "pack", rate: i === Math.max(higher, 0) ? sumMoney([x.ptc, SAMPLE_EXTRA]) : x.ptc }));
}

const abs = (amount: string) => formatRupees(amount.replace("-", ""));
const isZero = (amount: string) => amount === "0.00";

/** Everything here lives in memory. There is no storage, no form submit and no request except the price list itself. */
export function BillCheck({ lists, t }: { lists: ListOption[]; t: UiText }) {
  const params = new URLSearchParams(useSearchString() ?? "");
  const asked = params.get("date");
  const addId = params.get("add");
  const [chosen, setChosen] = useState<string | null>(null);
  const date = chosen ?? (lists.some((l) => l.date === asked) ? asked! : lists[0]!.date);
  const { list, failed, retry } = usePriceList(date);
  // While another list loads, the receipt keeps the one it already shows, with that list's date.
  const [shown, setShown] = useState(list);
  if (list && list !== shown) setShown(list);
  const still = useReducedMotion();

  const [entries, setEntries] = useState<Entry[]>([]);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const nextKey = useRef(1);
  const input = useRef<HTMLInputElement>(null);
  const deferred = useDeferredValue(query.trim());
  const matches = useMemo(() => (list && deferred ? list.index.search(deferred).slice(0, 6) : null), [list, deferred]);
  const result = useMemo(() => (shown ? checkBill(entries, shown.byId) : null), [entries, shown]);

  const add = (medicine: Medicine) => {
    const key = nextKey.current++;
    setEntries((all) => [...all, { key, id: medicine.id, medicine, quantity: "1", mode: "pack", rate: "" }]);
    setQuery("");
    setNotice(fill(t.bill.added, { name: `${medicine.brand} ${medicine.strength}` }));
    requestAnimationFrame(() => {
      const quantity = document.getElementById(`quantity-${key}`) as HTMLInputElement | null;
      quantity?.focus();
      quantity?.select();
    });
  };
  const [isSample, setIsSample] = useState(false);
  const receipt = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stopSample = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => stopSample, []);
  const trySample = () => {
    if (!list) return;
    stopSample();
    setIsSample(true);
    setQuery("");
    receipt.current?.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 1023px)").matches) receipt.current?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
    const lines = sampleBill(list.items).map((l) => ({ ...l, key: nextKey.current++ }));
    if (still) return setEntries(lines);
    timers.current = lines.map((line, i) => setTimeout(() => setEntries((all) => [...all, line]), i * SAMPLE_GAP_MS));
  };
  const clear = () => {
    stopSample();
    setIsSample(false);
    setEntries([]);
    setNotice("");
    input.current?.focus();
  };
  const step = (key: number, quantity: string, by: number) => {
    const now = /^\d{1,4}$/.test(quantity.trim()) ? Number(quantity) : 0;
    change(key, { quantity: String(Math.min(9999, Math.max(1, now + by))) });
  };
  const change = (key: number, changes: Partial<BillLine>) => setEntries((all) => all.map((e) => (e.key === key ? { ...e, ...changes } : e)));
  const remove = (key: number) => {
    setEntries((all) => all.filter((e) => e.key !== key));
    if (entries.length === 1) setIsSample(false);
    input.current?.focus();
  };

  // Arriving from a medicine's details adds that medicine once.
  const arrived = useRef(false);
  useEffect(() => {
    const medicine = addId && !arrived.current ? list?.byId.get(addId) : undefined;
    if (!medicine) return;
    arrived.current = true;
    setEntries((all) => [...all, { key: nextKey.current++, id: medicine.id, medicine, quantity: "1", mode: "pack", rate: "" }]);
  }, [addId, list]);

  const uncounted = result ? result.lines.length - result.countedLines : 0;
  const count = entries.length;
  const slide = { duration: still ? 0 : 0.3, ease: EASE };
  return (
    <LazyMotion features={loadMotion} strict>
    <MotionConfig transition={slide}>
    <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] print:block">
      <div className="no-print min-w-0 lg:sticky lg:top-6">
      <div className="no-print">
        <label htmlFor="list" className="block font-semibold">{t.bill.listLabel}</label>
        <p id="list-hint" className="text-[0.9375rem] text-soft">{t.bill.listHint}</p>
        <select id="list" aria-describedby="list-hint" className="field mt-1 w-full" value={date} onChange={(e) => setChosen(e.target.value)}>
          {lists.map((l) => <option key={l.date} value={l.date}>{l.label}</option>)}
        </select>

        <label htmlFor="add" className="mt-6 block font-semibold">{t.bill.add}</label>
        <p id="add-hint" className="text-[0.9375rem] text-soft">{t.searchHint}</p>
        <input ref={input} id="add" type="search" autoComplete="off" spellCheck={false} aria-describedby="add-hint" value={query} onChange={(e) => setQuery(e.target.value)}
          className="mt-1 h-13 w-full rounded-lg border-2 border-teal px-4 text-lg" />
      </div>

      <div role="status" className="no-print mt-2 min-h-6 text-[0.9375rem] text-soft">
        {!list && !failed && t.loading}
        {matches ? (matches.length ? <span className="sr-only">{plural(matches.length, t.matches)}</span> : fill(t.noMatch, { q: deferred })) : list && notice}
      </div>
      {failed && <p role="alert" className="no-print text-error">{t.loadError} <button type="button" className="min-h-11 font-semibold underline" onClick={retry}>{t.retry}</button></p>}

      {matches && matches.length > 0 && (
        <ul className="no-print border-t border-rule" data-testid="bill-results">
          {matches.map((x) => (
            <li key={x.id} className="flex items-center justify-between gap-3 border-b border-rule py-2">
              <span><span className="font-semibold">{x.brand}</span> {x.strength}<span className="block text-[0.9375rem] text-soft">{x.generic}, {packLabel(x.pack, t)}, PTC <span className="figures">{formatRupees(x.ptc)}</span></span></span>
              <button type="button" className="btn shrink-0" aria-label={`${t.bill.addButton}: ${x.brand} ${x.strength}, ${x.pack}`} onClick={() => add(x)}>{t.bill.addButton}</button>
            </li>
          ))}
        </ul>
      )}

        {count === 0 && list && !matches?.length && <p className="mt-4"><button type="button" className="btn" onClick={trySample}>{t.bill.sample}</button></p>}
      </div>

      {shown && !failed && result && (
        <div className="receipt-desk min-w-0 rounded-2xl print:bg-white print:p-0">
          <div ref={receipt} tabIndex={-1} role="region" aria-label={t.bill.receipt} className="relative scroll-mt-4 outline-none" data-testid="receipt">
            <m.div layout layoutDependency={count} aria-hidden="true" className="receipt absolute inset-0 print:hidden" />
            <div className="relative px-3.5 py-6 sm:px-7 print:p-0">
              <div className="text-center">
                <p className="text-xl font-semibold">{t.bill.receipt}</p>
                <p className="text-[0.9375rem]">{fill(t.bill.printedFrom, { date: formatDate(shown.date, t.lang) })}</p>
                <p className="text-sm text-soft">{t.bill.notBill}{isSample && <> <span className="font-semibold text-ink">{t.bill.sampleNote}.</span></>}</p>
              </div>
              {count === 0 && <p className="dashed mt-4 px-2 py-10 text-center text-soft">{t.bill.empty}</p>}
              <ol className="dashed relative mt-4 empty:hidden" data-testid="lines">
                <AnimatePresence initial={false} mode="popLayout">
                  {entries.map((entry, i) => {
                    const line = result.lines[i]!;
                    const med = shown.byId.get(entry.id) ?? entry.medicine;
                    const pack = parsePack(med.pack);
                    const units = pack && pack.count > 1 ? pack : null;
                    const unitName = entry.mode === "unit" && units ? unitLabel(units.unit, t) : t.bill.onePack;
                    const name = `${med.brand} ${med.strength}`.trim();
                    const missing = line.status === "not-in-list";
                    const problem = line.status === "bad-quantity" ? t.bill.badQuantity : line.status === "bad-rate" ? t.bill.badRate : null;
                    const unitsWord = t.lang === "en" && units ? `${units.unit}s` : unitLabel(units?.unit ?? "", t);
                    return (
                      <m.li key={entry.key} layout="position" layoutDependency={count} initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }}
                        className="keep w-full border-b border-dashed border-soft/60 py-3 print:py-1.5" aria-label={name}>
                        <div className="flex items-baseline justify-between gap-4">
                          <p className="text-lg leading-snug font-semibold">{name}</p>
                          {line.expected && <RollingPrice amount={line.expected} className="shrink-0 text-xl font-semibold text-teal" />}
                        </div>
                        <p className="text-[0.9375rem] text-soft">{med.generic}, {packLabel(med.pack, t)}{!missing && <>, PTC <span className="figures">{formatRupees(med.ptc)}</span></>}</p>
                        <p className="print-only">{t.bill.quantity}: {entry.quantity} {entry.mode === "unit" ? unitsWord : entry.quantity.trim() === "1" ? t.bill.onePack : t.bill.pack}{entry.rate && `, ${t.bill.rateShort}: ₹${entry.rate}`}</p>

                        <div className="no-print mt-2 flex flex-wrap items-end gap-x-3 gap-y-2">
                          <div>
                            <label htmlFor={`quantity-${entry.key}`} className="block text-sm font-semibold">{t.bill.quantity}</label>
                            <div className="flex">
                              <button type="button" className="step rounded-l-lg border-r-0" aria-label={`${t.bill.oneLess}: ${name}`} disabled={entry.quantity.trim() === "1"} onClick={() => step(entry.key, entry.quantity, -1)}>−</button>
                              <input id={`quantity-${entry.key}`} inputMode="numeric" autoComplete="off" className="field figures w-14 rounded-none! scroll-mb-24 px-1! text-center" value={entry.quantity} aria-invalid={line.status === "bad-quantity"} aria-describedby={problem ? `problem-${entry.key}` : undefined} onChange={(e) => change(entry.key, { quantity: e.target.value })} />
                              <button type="button" className="step rounded-r-lg border-l-0" aria-label={`${t.bill.oneMore}: ${name}`} onClick={() => step(entry.key, entry.quantity, 1)}>+</button>
                            </div>
                          </div>
                          {units ? (
                            <label className="min-w-0 flex-1 basis-24"><span className="block text-sm font-semibold">{t.bill.unit}</span>
                              <select className="field w-full scroll-mb-24" value={entry.mode} onChange={(e) => change(entry.key, { mode: e.target.value === "unit" ? "unit" : "pack" })}>
                                <option value="pack">{t.bill.pack}</option>
                                <option value="unit">{unitsWord}</option>
                              </select>
                            </label>
                          ) : <p className="flex min-h-11 flex-1 basis-24 items-center">{t.bill.pack}</p>}
                          <label className="flex-[2] basis-60"><span className="block text-sm font-semibold">{fill(t.bill.ratePer, { unit: unitName })}</span>
                            <span className="relative block"><span aria-hidden="true" className="absolute top-2.5 left-3 text-soft">₹</span>
                              <input inputMode="decimal" autoComplete="off" className="field figures w-full scroll-mb-24 pl-8" value={entry.rate} aria-invalid={line.status === "bad-rate"} aria-describedby={problem ? `problem-${entry.key}` : undefined} onChange={(e) => change(entry.key, { rate: e.target.value })} />
                            </span>
                          </label>
                        </div>
                        {problem && <p id={`problem-${entry.key}`} className="mt-1 text-[0.9375rem] font-semibold text-error">{problem}</p>}
                        {!pack && <p className="mt-1 text-[0.9375rem] text-soft">{t.bill.packsOnly}</p>}
                        {missing && <p className="mt-1 text-amber">{t.bill.notInList}</p>}

                        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
                          {line.billed && line.difference ? (
                            <p className="text-[0.9375rem]" data-testid="line-difference">{t.bill.billed}: <span className="figures">{formatRupees(line.billed)}</span>. <span className={isZero(line.difference) ? "text-soft" : "bg-pale px-1.5 py-0.5 font-semibold"}>{isZero(line.difference) ? t.bill.same : fill(line.difference.startsWith("-") ? t.bill.lineLess : t.bill.lineMore, { amount: abs(line.difference) })}</span></p>
                          ) : <span />}
                          <button type="button" className="no-print ml-auto min-h-11 text-[0.9375rem] font-semibold text-teal underline" aria-label={`${t.bill.remove}: ${name}`} onClick={() => remove(entry.key)}>{t.bill.remove}</button>
                        </div>
                      </m.li>
                    );
                  })}
                </AnimatePresence>
              </ol>

              {count > 0 && (
                <>
                  {/* On a phone this row stays at the bottom of the screen until its own place is reached. */}
                  <m.div layout="position" layoutDependency={count} aria-live="polite" className="sticky bottom-0 z-10 -mx-3.5 flex items-baseline justify-between gap-4 border-t-2 border-teal bg-white px-3.5 py-2 sm:mx-0 sm:px-0 lg:static print:static">
                    <span className="font-semibold max-sm:text-[0.9375rem] max-sm:leading-snug">{t.bill.expectedTotal}<span className="block text-sm font-normal text-soft">{plural(count, t.bill.items)}</span></span>
                    <RollingPrice amount={result.expectedTotal} testId="expected-total" className="text-2xl font-semibold text-teal sm:text-3xl" />
                  </m.div>
                  <m.section layout="position" layoutDependency={count} aria-label={t.bill.total} className="keep border-t border-rule pt-2" data-testid="total">
                    <div aria-live="polite">
                      {result.difference !== null && result.billedTotal && result.comparedExpected && (
                        <>
                          {result.comparedCount < result.countedLines && (
                            <><p className="text-soft">{fill(t.bill.compared, { n: result.comparedCount, total: count })}</p>
                              <Row label={t.bill.comparedExpected} value={formatRupees(result.comparedExpected)} /></>
                          )}
                          <Row label={t.bill.billedTotal} value={formatRupees(result.billedTotal)} />
                          <p className="mt-3 border-l-4 border-teal py-1 pl-3 text-lg" data-testid="difference">
                            {isZero(result.difference) ? t.bill.equal : fill(result.difference.startsWith("-") ? t.bill.less : t.bill.more, { amount: abs(result.difference) })}
                            {!isZero(result.difference) && /^-?0\./.test(result.difference) && ` ${t.bill.smallGap}`}
                          </p>
                        </>
                      )}
                    </div>
                    {result.difference === null && <p className="text-soft">{t.bill.addRates}</p>}
                    {uncounted > 0 && <p className="mt-2 text-amber">{plural(uncounted, t.bill.notCounted)}</p>}
                    <div className="no-print mt-5 flex flex-wrap gap-3">
                      <button type="button" className="btn btn-solid" onClick={() => window.print()}>{t.bill.print}</button>
                      <button type="button" className="btn" onClick={clear}>{t.bill.clear}</button>
                    </div>
                  </m.section>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
    </MotionConfig>
    </LazyMotion>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <p className="flex items-baseline justify-between gap-4 py-0.5">
      <span>{label}</span>
      <span className="figures">{value}</span>
    </p>
  );
}
