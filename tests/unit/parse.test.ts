import { describe, expect, it } from "vitest";
import { compareWithPrevious, parsePriceCsv, toCsv } from "@/lib/prices/parse";
import { cleanMoney, importConfigSchema, mapRows } from "@/lib/prices/import";
import { medicineId } from "@/lib/prices/packed";
import importColumns from "../../content/import-columns.json";

const HEAD = "brand,generic,manufacturer,form,strength,pack,ptr,ptc,mrp,availability,rx";
const row = (over: Record<string, string> = {}) => {
  const base: Record<string, string> = { brand: "Aa", generic: "g", manufacturer: "m", form: "tablet", strength: "5 mg", pack: "10 tablets", ptr: "8", ptc: "9.5", mrp: "10.00", availability: "in-stock", rx: "yes", ...over };
  return HEAD.split(",").map((c) => base[c]).join(",");
};
const check = (...rows: string[]) => parsePriceCsv([HEAD, ...rows].join("\n")).issues.map((i) => `${i.level} ${i.row}: ${i.message}`);

describe("parsePriceCsv", () => {
  it("accepts a good row and normalises money", () => {
    const { items, issues } = parsePriceCsv(`\uFEFF${HEAD}\r\n${row()}\r\n`);
    expect(issues).toEqual([]);
    expect(items[0]).toMatchObject({ ptr: "8.00", ptc: "9.50", mrp: "10.00", rx: true });
  });
  it("reports errors with the row number in the file, even after a blank line", () => {
    expect(check(row(), "", row({ brand: "", ptc: "x" }))).toEqual(["error 4: brand is missing", "error 4: ptc is not a valid amount (use 12 or 12.50)"]);
  });
  it("fails PTC above MRP and duplicates", () => {
    expect(check(row({ ptc: "10.01" }))).toEqual(["error 2: Aa: PTC ₹10.01 is above MRP ₹10.00"]);
    expect(check(row(), row({ brand: "AA " }))[0]).toMatch(/^error 3: duplicate of row 2/);
    expect(check(row(), row({ strength: "10 mg" }))).toEqual([]);
  });
  it("allows PTC equal to MRP", () => expect(check(row({ ptc: "10" }))).toEqual([]));
  it("warns about PTC below PTR and PTR above MRP", () => {
    expect(check(row({ ptr: "11" }))).toEqual(["warning 2: Aa: PTC ₹9.50 is below PTR ₹11.00", "warning 2: Aa: PTR ₹11.00 is above MRP ₹10.00"]);
  });
  it("fails a missing column, an empty list and a short row", () => {
    expect(parsePriceCsv("brand,generic\na,b").issues[0]?.message).toMatch(/^missing column: manufacturer/);
    expect(parsePriceCsv(HEAD).issues[0]?.message).toBe("the list has no medicines");
    expect(check("a,b")[0]).toMatch(/has 2 cells, expected 11/);
  });
  it("survives a round trip", () => {
    const { items } = parsePriceCsv(`${HEAD}\n${row({ generic: '"a, b"' })}`);
    expect(parsePriceCsv(toCsv(items)).items).toEqual(items);
  });
});

describe("compareWithPrevious", () => {
  const items = (...rows: string[]) => parsePriceCsv([HEAD, ...rows].join("\n")).items;
  it("warns only above 20% and above 30%", () => {
    const old = items(row({ ptc: "10", mrp: "99" }));
    expect(compareWithPrevious(old, items(row({ ptc: "12", mrp: "99" })))).toEqual([]);
    expect(compareWithPrevious(old, items(row({ ptc: "12.10", mrp: "99" })))[0]?.message).toMatch(/PTC changed 21\.0%/);
    expect(compareWithPrevious(old, items(row({ ptc: "10", mrp: "99" }), row({ brand: "Bb" })))[0]?.message).toMatch(/item count changed 100%/);
  });
});

describe("medicineId", () => {
  it("keeps different strengths apart", () => {
    const id = (strength: string) => medicineId({ brand: "A", strength, pack: "1 vial" });
    expect(new Set(["0.9%", "9%", "0.9", "0 9", "5 mg/ml", "5 mg ml", "5 mg + ml"].map(id)).size).toBe(7);
  });
});

describe("import", () => {
  const config = importConfigSchema.parse(importColumns);
  it("cleans money without inventing precision", () => {
    expect(cleanMoney("₹ 1,234.5", false)).toBe("1234.50");
    expect(cleanMoney("Rs. 12", false)).toBe("12.00");
    expect(cleanMoney(62.400000000000006, false)).toBe("62.40");
    expect(cleanMoney(62.4567, false)).toBe("62.4567");
    expect(cleanMoney(62.4567, true)).toBe("62.46");
  });
  it("maps headers and wording, and names what is missing", () => {
    const r = mapRows([["Item Name", "Composition", "MFG", "Type", "Strength", "Packing", "Purchase Rate", "Sale Rate", "MRP", "Stock", "Schedule"], ["Aa", "g", "m", "Tablet", "5 mg", "10 tablets", 8, 9.5, 10, "Nil", "H1"], ["", ""]], config);
    expect(r.missing).toEqual([]);
    expect(r.records).toHaveLength(1);
    expect(r.records[0]).toMatchObject({ brand: "Aa", ptr: "8.00", availability: "out-of-stock", rx: "yes" });
    expect(mapRows([["brand"]], config).missing).toContain("ptr");
  });
});
