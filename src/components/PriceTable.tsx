import { memo, type ReactNode, type Ref } from "react";
import { formatRupees } from "@/lib/format";
import { packLabel, type UiText } from "@/lib/i18n/ui";
import type { Medicine } from "@/lib/prices/types";

export const TABLE_COLUMNS = ["brand", "generic", "manufacturer", "pack", "ptr", "ptc", "mrp", "availability"] as const;
export type TableColumn = (typeof TABLE_COLUMNS)[number];
const isPrice = (c: TableColumn) => c === "ptr" || c === "ptc" || c === "mrp";

interface TableProps {
  t: UiText;
  caption: ReactNode;
  children: ReactNode;
  rowCount?: number;
  /** Extra first header row; repeats on every printed page. */
  printHeading?: string;
  header?: (column: TableColumn, label: string) => { sort?: "ascending" | "descending" | "none"; content: ReactNode };
}

/** Roles are written out because CSS changes `display` on phones, which can drop table semantics. */
export function PriceTable({ t, caption, children, rowCount, printHeading, header }: TableProps) {
  return (
    <table className="prices" role="table" aria-rowcount={rowCount === undefined ? undefined : rowCount + 1}>
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup">
        {printHeading && <tr className="print-only" aria-hidden="true"><td colSpan={TABLE_COLUMNS.length}>{printHeading}</td></tr>}
        <tr role="row" aria-rowindex={rowCount === undefined ? undefined : 1}>
          {TABLE_COLUMNS.map((c) => {
            const h = header?.(c, t.columns[c]) ?? { content: t.columns[c] };
            return <th key={c} role="columnheader" scope="col" aria-sort={h.sort} className={isPrice(c) ? "num" : ""}>{h.content}</th>;
          })}
        </tr>
      </thead>
      <tbody role="rowgroup">{children}</tbody>
    </table>
  );
}

interface RowProps {
  medicine: Medicine;
  t: UiText;
  /** Place in the full result, from 0. */
  index: number;
  href?: string;
  onOpen?: (id: string) => void;
  ref?: Ref<HTMLTableRowElement>;
}

/** Remembered, so scrolling the list draws only the rows that are new. */
export const PriceRow = memo(function PriceRow({ medicine: m, t, index, href, onOpen, ref }: RowProps) {
  const name = <><span className="font-semibold">{m.brand}</span>{m.strength && <span className="strength"> {m.strength}</span>}</>;
  return (
    <tr ref={ref} role="row" data-index={index} aria-rowindex={index + 2} className={`row ${index % 2 ? "even" : "odd"}`}>
      <th role="rowheader" scope="row" className="c-brand">
        {href ? (
          <a href={href} onClick={onOpen && ((e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            onOpen(m.id);
          })}>{name}</a>
        ) : name}
      </th>
      <td role="cell" className="c-generic">{m.generic}</td>
      <td role="cell" className="c-manufacturer">{m.manufacturer}</td>
      <td role="cell" className="c-pack">{packLabel(m.pack, t)}</td>
      <td role="cell" className="num"><span className="label" aria-hidden="true">PTR</span>{formatRupees(m.ptr)}</td>
      <td role="cell" className="num ptc"><span className="label" aria-hidden="true">PTC, {t.youPay}</span>{formatRupees(m.ptc)}</td>
      <td role="cell" className="num"><span className="label" aria-hidden="true">MRP</span>{formatRupees(m.mrp)}</td>
      <td role="cell" className={`c-availability ${m.availability === "in-stock" ? "" : "text-amber"}`}>{t.availability[m.availability]}</td>
    </tr>
  );
});
