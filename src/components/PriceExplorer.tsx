"use client";

import dynamic from "next/dynamic";
import { useVirtualizer, useWindowVirtualizer } from "@tanstack/react-virtual";
import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { fill, plural } from "@/lib/i18n/fill";
import { formLabel, type UiText } from "@/lib/i18n/ui";
import { parseSort, sortMedicines, sortValue, type SortColumn } from "@/lib/prices/sort";
import { AVAILABILITIES, type Medicine } from "@/lib/prices/types";
import { usePriceList } from "@/lib/use-price-list";
import { wantsMotion } from "@/lib/use-in-view-once";
import { closeItem, openItem, updateUrl, useIsWide, useSearchString } from "@/lib/use-url-state";
import { PriceRow, PriceTable, TABLE_COLUMNS } from "./PriceTable";

const loadPanel = () => import("./MedicinePanel").then((m) => m.MedicinePanel);
const MedicinePanel = dynamic(loadPanel, { ssr: false });

interface Props {
  date: string;
  /** First rows, so the page is useful before the full list arrives. */
  firstRows: Medicine[];
  total: number;
  forms: string[];
  caption: string;
  regionLabel: string;
  siteUrl: string;
  t: UiText;
  children?: ReactNode;
}

const MOBILE_SORTS = ["brand", "generic", "ptc.asc", "ptc.desc", "mrp.asc", "mrp.desc", "ptr.asc", "ptr.desc"];

export function PriceExplorer({ date, firstRows, total, forms, caption, regionLabel, siteUrl, t, children }: Props) {
  const { list, failed, retry } = usePriceList(date);
  const search = useSearchString();
  const params = useMemo(() => new URLSearchParams(search ?? ""), [search]);
  const form = params.get("form") ?? "";
  const availability = params.get("availability") ?? "";
  const sort = parseSort(params.get("sort")) ?? { column: "brand", descending: false };
  const sortKey = sortValue(sort);
  const itemId = params.get("item");

  // Typing shows at once; the address bar follows a moment later.
  const [draft, setDraft] = useState<string | null>(null);
  const query = draft ?? params.get("q") ?? "";
  const deferredQuery = useDeferredValue(query);
  useEffect(() => {
    if (draft === null) return;
    const timer = setTimeout(() => updateUrl({ q: draft.trim() || null }), 300);
    return () => clearTimeout(timer);
  }, [draft]);
  useEffect(() => {
    const reset = () => setDraft(null);
    window.addEventListener("popstate", reset);
    return () => window.removeEventListener("popstate", reset);
  }, []);

  const filtered = !!(query.trim() || form || availability);
  const hasSort = params.has("sort");
  const rows = useMemo(() => {
    if (!list) return firstRows;
    let result = deferredQuery.trim() ? list.index.search(deferredQuery) : list.items;
    if (form) result = result.filter((m) => m.form === form);
    if (availability) result = result.filter((m) => m.availability === availability);
    // A search keeps its best match first until someone picks an order.
    return hasSort ? sortMedicines(result, parseSort(sortKey)!) : result;
  }, [list, firstRows, deferredQuery, form, availability, sortKey, hasSort]);

  const waiting = !list && (filtered || hasSort);
  const item = itemId ? list?.byId.get(itemId) : undefined;
  // Fetch the panel's code once the list is in, so the first tap opens it at once.
  useEffect(() => {
    if (list) void loadPanel();
  }, [list]);

  const setSort = (column: SortColumn) =>
    updateUrl({ sort: sortValue({ column, descending: sort.column === column && (hasSort || column === "brand") ? !sort.descending : false }) });
  const reset = () => {
    setDraft(null);
    updateUrl({ q: null, form: null, availability: null });
  };

  const shown = waiting ? 0 : list ? rows.length : total;
  const status = failed ? "" : waiting ? t.loading : filtered ? fill(t.filters.showing, { shown, total }) : plural(total, t.filters.total);

  return (
    <div>
      <div className="no-print grid grid-cols-2 items-end gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <label className="col-span-2 md:col-span-1"><span className="block text-sm font-semibold">{t.searchLabel}</span>
          <input type="search" autoComplete="off" spellCheck={false} value={query} onChange={(e) => setDraft(e.target.value)} className="field w-full" />
        </label>
        <label><span className="block text-sm font-semibold">{t.filters.form}</span>
          <select className="field w-full" value={form} onChange={(e) => updateUrl({ form: e.target.value || null })}>
            <option value="">{t.filters.all}</option>
            {forms.map((f) => <option key={f} value={f}>{formLabel(f, t)}</option>)}
          </select>
        </label>
        <label><span className="block text-sm font-semibold">{t.filters.availability}</span>
          <select className="field w-full" value={availability} onChange={(e) => updateUrl({ availability: e.target.value || null })}>
            <option value="">{t.filters.all}</option>
            {AVAILABILITIES.map((a) => <option key={a} value={a}>{t.availability[a]}</option>)}
          </select>
        </label>
        <label className="col-span-2 md:hidden"><span className="block text-sm font-semibold">{t.filters.sort}</span>
          <select className="field w-full" value={hasSort ? (MOBILE_SORTS.find((s) => s === sortKey || `${s}.asc` === sortKey) ?? "") : "brand"} onChange={(e) => updateUrl({ sort: e.target.value === "brand" ? null : e.target.value })}>
            {MOBILE_SORTS.map((s) => <option key={s} value={s}>{t.filters.sortOptions[s]}</option>)}
          </select>
        </label>
      </div>

      <div className="no-print mt-3 mb-2 flex min-h-11 flex-wrap items-center gap-x-5">
        <p role="status" data-testid="count" className="figures">
          {status}
          {hasSort && !waiting && <span className="sr-only">. {fill(t.filters.sorted, { column: t.columns[sort.column], direction: sort.descending ? t.filters.desc : t.filters.asc })}</span>}
        </p>
        {filtered && <button type="button" className="min-h-11 font-semibold text-teal underline" onClick={reset}>{t.filters.clear}</button>}
        {children}
      </div>

      {failed && <p role="alert" className="my-4 text-error">{t.loadError} <button type="button" className="min-h-11 font-semibold underline" onClick={retry}>{t.retry}</button></p>}
      {list && !rows.length && <p className="max-w-2xl border-t border-rule py-6">{query.trim() ? fill(t.noMatch, { q: query.trim() }) : fill(t.filters.showing, { shown: 0, total })}</p>}

      {!waiting && rows.length > 0 && (
        <VirtualRows rows={rows} complete={!!list} rowCount={shown} regionLabel={regionLabel}
          render={(visible, before, after, measure, printing) => (
            <PriceTable t={t} caption={caption} rowCount={shown} printHeading={caption} header={printing ? undefined : (column, label) => {
              const active = sort.column === column && (hasSort || (column === "brand" && !query.trim()));
              return {
                sort: active ? (sort.descending ? "descending" : "ascending") : "none",
                content: (
                  <button type="button" className="inline-flex min-h-8 items-center gap-1 font-semibold underline-offset-4 hover:underline" onClick={() => setSort(column)}>
                    {label}<span aria-hidden="true" className={`w-3 ${active ? "text-teal" : "text-soft/50"}`}>{active ? (sort.descending ? "▼" : "▲") : "↕"}</span>
                  </button>
                ),
              };
            }}>
              {before > 0 && <tr className="spacer" aria-hidden="true"><td colSpan={TABLE_COLUMNS.length} style={{ height: before, padding: 0, border: 0, display: "block" }} /></tr>}
              {visible.map((i) => <PriceRow key={rows[i]!.id} ref={measure} medicine={rows[i]!} index={i} t={t} href={`?item=${encodeURIComponent(rows[i]!.id)}`} onOpen={openItem} />)}
              {after > 0 && <tr className="spacer" aria-hidden="true"><td colSpan={TABLE_COLUMNS.length} style={{ height: after, padding: 0, border: 0, display: "block" }} /></tr>}
            </PriceTable>
          )} />
      )}
      {list && <MedicinePanel medicine={item} date={date} siteUrl={siteUrl} t={t} onClose={closeItem} />}
    </div>
  );
}

interface VirtualProps {
  rows: Medicine[];
  complete: boolean;
  rowCount: number;
  regionLabel: string;
  render: (visible: number[], before: number, after: number, measure: ((el: HTMLTableRowElement | null) => void) | undefined, printing: boolean) => ReactNode;
}

/** On phones the page itself scrolls. On wide screens the table scrolls in its own box, so its header and first column can stay in view. */
function VirtualRows({ rows, complete, regionLabel, render }: VirtualProps) {
  const box = useRef<HTMLDivElement>(null);
  const wide = useIsWide();
  const [printing, setPrinting] = useState(false);
  const [top, setTop] = useState(0);
  const common = { count: rows.length, overscan: 12, getItemKey: (i: number) => rows[i]?.id ?? i };
  // eslint-disable-next-line react-hooks/incompatible-library -- only matters with React Compiler, which this project does not use
  const boxed = useVirtualizer({ ...common, enabled: complete && wide, getScrollElement: () => box.current, estimateSize: () => 40 });
  const paged = useWindowVirtualizer({ ...common, enabled: complete && !wide, estimateSize: () => 150, scrollMargin: top });
  const virtual = wide ? boxed : paged;

  useLayoutEffect(() => {
    const measure = () => box.current && setTop(box.current.getBoundingClientRect().top + window.scrollY);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [complete]);

  // A new search, filter or order starts from its first row.
  const first = useRef(rows);
  useEffect(() => {
    if (first.current !== rows && complete) {
      box.current?.scrollTo({ top: 0 });
      if (wantsMotion()) box.current?.animate([{ opacity: 0.3 }, { opacity: 1 }], 150);
    }
    first.current = rows;
  }, [rows, complete]);

  // Paper needs every row, and plain header text: browsers do not repeat buttons on each printed page.
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);

  const everything = !complete || printing;
  const items = everything ? [] : virtual.getVirtualItems();
  const offset = wide ? 0 : top;
  const before = items.length ? items[0]!.start - offset : 0;
  const after = items.length ? virtual.getTotalSize() - (items.at(-1)!.end - offset) : 0;
  return (
    <div ref={box} className="prices-box" role="region" aria-label={regionLabel} tabIndex={wide ? 0 : undefined}>
      {render(everything ? rows.map((_, i) => i) : items.map((i) => i.index), before, after, everything ? undefined : virtual.measureElement, printing)}
    </div>
  );
}
