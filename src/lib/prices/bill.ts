import { difference, lineAmount, sumMoney } from "@/lib/money";
import { parsePack } from "./pack";
import type { Medicine } from "./types";

export interface BillLine {
  id: string;
  quantity: string;
  mode: "pack" | "unit";
  /** Rate on the bill, for one pack or one unit to match `mode`. May be empty. */
  rate: string;
}

export type LineStatus = "ok" | "bad-rate" | "bad-quantity" | "units-not-allowed" | "not-in-list";

export interface LineResult {
  status: LineStatus;
  expected: string | null;
  billed: string | null;
  /** billed minus expected */
  difference: string | null;
}

export interface BillResult {
  lines: LineResult[];
  countedLines: number;
  expectedTotal: string;
  /** Lines with a usable bill rate. The three figures below cover only these. */
  comparedCount: number;
  comparedExpected: string | null;
  billedTotal: string | null;
  difference: string | null;
}

const QUANTITY = /^\d{1,4}$/;
// Bills sometimes print a rate per tablet with more than two decimals.
const RATE = /^\d{1,7}(\.\d{1,4})?$/;

const failed = (status: LineStatus): LineResult => ({ status, expected: null, billed: null, difference: null });

function checkLine(line: BillLine, medicine: Medicine | undefined): LineResult {
  if (!medicine) return failed("not-in-list");
  const text = line.quantity.trim();
  const quantity = Number(text);
  if (!QUANTITY.test(text) || quantity < 1) return failed("bad-quantity");

  let unitsPerPack = 1;
  if (line.mode === "unit") {
    const pack = parsePack(medicine.pack);
    if (!pack) return failed("units-not-allowed");
    unitsPerPack = pack.count;
  }
  const expected = lineAmount(medicine.ptc, quantity, unitsPerPack);
  const rate = line.rate.trim();
  if (rate === "") return { status: "ok", expected, billed: null, difference: null };
  if (!RATE.test(rate)) return { status: "bad-rate", expected, billed: null, difference: null };
  const billed = lineAmount(rate, quantity, 1);
  return { status: "ok", expected, billed, difference: difference(billed, expected) };
}

export function checkBill(lines: readonly BillLine[], medicines: ReadonlyMap<string, Medicine>): BillResult {
  const results = lines.map((l) => checkLine(l, medicines.get(l.id)));
  const counted = results.flatMap((r) => (r.expected === null ? [] : [r.expected]));
  const compared = results.flatMap((r) => (r.expected !== null && r.billed !== null ? [{ expected: r.expected, billed: r.billed }] : []));
  const comparedExpected = compared.length ? sumMoney(compared.map((r) => r.expected)) : null;
  const billedTotal = compared.length ? sumMoney(compared.map((r) => r.billed)) : null;
  return {
    lines: results,
    countedLines: counted.length,
    expectedTotal: sumMoney(counted),
    comparedCount: compared.length,
    comparedExpected,
    billedTotal,
    difference: billedTotal !== null && comparedExpected !== null ? difference(billedTotal, comparedExpected) : null,
  };
}
