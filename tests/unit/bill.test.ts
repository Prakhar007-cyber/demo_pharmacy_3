import { describe, expect, it } from "vitest";
import { checkBill, type BillLine } from "@/lib/prices/bill";
import type { Medicine } from "@/lib/prices/types";

const med = (id: string, ptc: string, pack: string, mrp = ptc): Medicine => ({
  id, brand: id, generic: "g", manufacturer: "m", form: "tablet", strength: "1 mg",
  pack, ptr: "0.50", ptc, mrp, availability: "in-stock", rx: true,
});
const list = new Map([
  med("a", "35.00", "15 tablets", "40.00"),
  med("b", "100.00", "1 vial"),
  med("kit", "250.00", "1 kit"),
].map((m) => [m.id, m]));
const line = (id: string, quantity: string, mode: BillLine["mode"] = "pack", rate = ""): BillLine => ({ id, quantity, mode, rate });

describe("checkBill", () => {
  it("works out a line in packs and a line in units", () => {
    const r = checkBill([line("a", "2"), line("a", "4", "unit")], list);
    expect(r.lines.map((l) => l.expected)).toEqual(["70.00", "9.33"]);
    expect(r.expectedTotal).toBe("79.33");
    expect(r.billedTotal).toBeNull();
    expect(r.difference).toBeNull();
  });
  it("total equals the sum of the lines as printed", () => {
    const r = checkBill([line("a", "1", "unit"), line("a", "1", "unit"), line("a", "1", "unit")], list);
    expect(r.expectedTotal).toBe("6.99");
  });
  it("shows a bill that is more, less and the same", () => {
    const r = checkBill([line("b", "1", "pack", "112"), line("b", "1", "pack", "88.00"), line("b", "1", "pack", "100")], list);
    expect(r.lines.map((l) => l.difference)).toEqual(["12.00", "-12.00", "0.00"]);
    expect(r.difference).toBe("0.00");
  });
  it("only compares lines that have a bill rate", () => {
    const r = checkBill([line("a", "1"), line("b", "2", "pack", "106.00")], list);
    expect(r.expectedTotal).toBe("235.00");
    expect(r.comparedExpected).toBe("200.00");
    expect(r.billedTotal).toBe("212.00");
    expect(r.difference).toBe("12.00");
    expect(r.comparedCount).toBe(1);
  });
  it("accepts a four decimal unit rate and rounds once at the line", () => {
    const r = checkBill([line("a", "15", "unit", "2.3333")], list);
    expect(r.lines[0]?.billed).toBe("35.00");
    expect(r.lines[0]?.difference).toBe("0.00");
  });
  it("refuses single units when the pack count is unclear", () => {
    const r = checkBill([line("kit", "3", "unit")], list);
    expect(r.lines[0]?.status).toBe("units-not-allowed");
    expect(r.expectedTotal).toBe("0.00");
    expect(checkBill([line("kit", "3")], list).expectedTotal).toBe("750.00");
  });
  it("leaves out medicines missing from the chosen list, and says so", () => {
    const r = checkBill([line("gone", "1", "pack", "50"), line("b", "1")], list);
    expect(r.lines[0]?.status).toBe("not-in-list");
    expect(r.expectedTotal).toBe("100.00");
    expect(r.billedTotal).toBeNull();
    expect(r.countedLines).toBe(1);
  });
  it("leaves out invalid quantities and rates", () => {
    for (const q of ["", "0", "1.5", "-1", "abc", "100000"])
      expect(checkBill([line("b", q)], list).lines[0]?.status, q).toBe("bad-quantity");
    const r = checkBill([line("b", "1", "pack", "12x")], list);
    expect(r.lines[0]).toMatchObject({ status: "bad-rate", expected: "100.00", billed: null, difference: null });
    expect(r.expectedTotal).toBe("100.00");
    expect(r.billedTotal).toBeNull();
  });
});
