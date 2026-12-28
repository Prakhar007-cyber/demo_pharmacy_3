import Papa from "papaparse";
import { z } from "zod";
import { comparePrices, isMoney, percentChange, toMoney } from "@/lib/money";
import { medicineId } from "./packed";
import { AVAILABILITIES, type Medicine } from "./types";

export const COLUMNS = ["brand", "generic", "manufacturer", "form", "strength", "pack", "ptr", "ptc", "mrp", "availability", "rx"] as const;
export type Column = (typeof COLUMNS)[number];

export interface Issue {
  level: "error" | "warning";
  /** Row in the file, counting the header as row 1. Null for the whole file. */
  row: number | null;
  message: string;
}

const required = z.string().trim().min(1, "is missing");
const money = z.string().trim().min(1, "is missing").refine((v) => v === "" || isMoney(v), "is not a valid amount (use 12 or 12.50)");

const rowSchema = z.object({
  brand: required,
  generic: required,
  manufacturer: required,
  form: required.transform((v) => v.toLowerCase()),
  // Items such as gloves have no strength.
  strength: z.string().trim(),
  pack: required,
  ptr: money,
  ptc: money,
  mrp: money,
  availability: z.enum(AVAILABILITIES as [Medicine["availability"], ...Medicine["availability"][]], `must be one of: ${AVAILABILITIES.join(", ")}`),
  rx: z.enum(["yes", "no"], "must be yes or no"),
});

const rupees = (v: string) => `₹${v}`;

export function parsePriceCsv(csv: string): { items: Medicine[]; issues: Issue[] } {
  const issues: Issue[] = [];
  const error = (row: number | null, message: string) => issues.push({ level: "error", row, message });
  const warn = (row: number | null, message: string) => issues.push({ level: "warning", row, message });

  // Blank lines are skipped below, not by papaparse, so row numbers match the file.
  const parsed = Papa.parse<string[]>(csv.replace(/^\uFEFF/, ""), { delimiter: ",", skipEmptyLines: false });
  for (const e of parsed.errors) error((e.row ?? 0) + 1, e.message);
  const [header = [], ...records] = parsed.data;
  const names = header.map((h) => h.trim().toLowerCase());
  const missing = COLUMNS.filter((c) => !names.includes(c));
  if (missing.length) {
    error(1, `missing column: ${missing.join(", ")}`);
    return { items: [], issues };
  }

  const items: Medicine[] = [];
  const seen = new Map<string, number>();
  records.forEach((cells, i) => {
    if (cells.every((c) => c.trim() === "")) return;
    const row = i + 2;
    if (cells.length !== names.length) error(row, `has ${cells.length} cells, expected ${names.length}`);
    const record = Object.fromEntries(COLUMNS.map((c) => [c, cells[names.indexOf(c)] ?? ""]));
    const result = rowSchema.safeParse(record);
    if (!result.success) {
      const reported = new Set<string>();
      for (const issue of result.error.issues) {
        const field = String(issue.path[0]);
        if (!reported.has(field)) error(row, `${field} ${issue.message}`);
        reported.add(field);
      }
      return;
    }
    const v = result.data;
    const item: Medicine = {
      ...v,
      id: medicineId(v),
      ptr: toMoney(v.ptr),
      ptc: toMoney(v.ptc),
      mrp: toMoney(v.mrp),
      rx: v.rx === "yes",
    };
    const first = seen.get(item.id);
    if (first) return error(row, `duplicate of row ${first}: ${v.brand} ${v.strength} ${v.pack}`);
    seen.set(item.id, row);

    if (comparePrices(item.ptc, item.mrp) > 0) error(row, `${v.brand}: PTC ${rupees(item.ptc)} is above MRP ${rupees(item.mrp)}`);
    if (comparePrices(item.ptc, item.ptr) < 0) warn(row, `${v.brand}: PTC ${rupees(item.ptc)} is below PTR ${rupees(item.ptr)}`);
    if (comparePrices(item.ptr, item.mrp) > 0) warn(row, `${v.brand}: PTR ${rupees(item.ptr)} is above MRP ${rupees(item.mrp)}`);
    items.push(item);
  });
  if (!items.length && !issues.length) error(null, "the list has no medicines");
  return { items, issues };
}

/** Warnings that need the previous list. */
export function compareWithPrevious(previous: readonly Medicine[], items: readonly Medicine[]): Issue[] {
  const issues: Issue[] = [];
  const old = new Map(previous.map((m) => [m.id, m]));
  for (const m of items) {
    const before = old.get(m.id);
    if (!before) continue;
    const change = percentChange(before.ptc, m.ptc);
    if (Math.abs(Number(change)) > 20)
      issues.push({ level: "warning", row: null, message: `${m.brand} ${m.strength}: PTC changed ${change}% (${rupees(before.ptc)} to ${rupees(m.ptc)})` });
  }
  if (previous.length) {
    const change = ((items.length - previous.length) / previous.length) * 100;
    if (Math.abs(change) > 30)
      issues.push({ level: "warning", row: null, message: `item count changed ${change.toFixed(0)}% (${previous.length} to ${items.length})` });
  }
  return issues;
}

export function toCsv(items: readonly Medicine[]): string {
  const rows = items.map((m) => COLUMNS.map((c) => (c === "rx" ? (m.rx ? "yes" : "no") : m[c])));
  return `${Papa.unparse([[...COLUMNS], ...rows], { newline: "\n" })}\n`;
}
