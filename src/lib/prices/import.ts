import Decimal from "decimal.js";
import { z } from "zod";
import { COLUMNS, type Column } from "./parse";

export const importConfigSchema = z.object({
  columns: z.object(Object.fromEntries(COLUMNS.map((c) => [c, z.array(z.string())])) as Record<Column, z.ZodArray<z.ZodString>>),
  /** Used when a column is missing or a cell is empty. */
  defaults: z.partialRecord(z.enum(COLUMNS), z.string()),
  /** Export wording to our wording, for example "nil" to "out-of-stock". */
  values: z.partialRecord(z.enum(COLUMNS), z.record(z.string(), z.string())),
});
export type ImportConfig = z.output<typeof importConfigSchema>;

const MONEY_COLUMNS: readonly Column[] = ["ptr", "ptc", "mrp"];
const norm = (v: unknown) => String(v ?? "").trim().toLowerCase().replace(/\s+/g, " ");

/** Cleans "₹ 1,234.50" and spreadsheet noise like 62.400000000000006. Leaves anything odd for the check to report. */
export function cleanMoney(value: unknown, round: boolean): string {
  const text = String(value ?? "").replace(/^\s*(?:₹|rs\.?|inr)\s*/i, "").replace(/,/g, "").trim();
  if (!/^\d+(\.\d+)?$/.test(text)) return text;
  const d = new Decimal(text).toDecimalPlaces(round ? 2 : 6, Decimal.ROUND_HALF_UP);
  return d.decimalPlaces() > 2 ? text : d.toFixed(2);
}

export function mapRows(rows: readonly unknown[][], config: ImportConfig, round = false): { records: Record<Column, string>[]; missing: Column[] } {
  const header = (rows[0] ?? []).map(norm);
  const index = Object.fromEntries(
    COLUMNS.map((c) => [c, config.columns[c].map((name) => header.indexOf(norm(name))).find((i) => i >= 0) ?? -1]),
  ) as Record<Column, number>;
  const missing = COLUMNS.filter((c) => index[c] < 0 && config.defaults[c] === undefined);

  const records = rows.slice(1).filter((r) => r.some((c) => norm(c) !== "")).map((r) => {
    const record = {} as Record<Column, string>;
    for (const c of COLUMNS) {
      const raw = index[c] >= 0 ? r[index[c]] : undefined;
      const value = norm(raw) === "" ? (config.defaults[c] ?? "") : raw;
      record[c] = MONEY_COLUMNS.includes(c)
        ? cleanMoney(value, round)
        : (config.values[c]?.[norm(value)] ?? String(value).trim().replace(/\s+/g, " "));
      if (c === "availability" || c === "rx") record[c] = record[c].toLowerCase();
    }
    return record;
  });
  return { records, missing };
}
