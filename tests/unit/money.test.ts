import { describe, expect, it } from "vitest";
import { comparePrices, difference, formatRupees, isMoney, lineAmount, perUnitPrice, percentChange, sumMoney } from "@/lib/money";

describe("formatRupees", () => {
  it("groups digits the Indian way and always shows paise", () => {
    expect(formatRupees("5")).toBe("₹5.00");
    expect(formatRupees("999.5")).toBe("₹999.50");
    expect(formatRupees("1234.00")).toBe("₹1,234.00");
    expect(formatRupees("123456.78")).toBe("₹1,23,456.78");
    expect(formatRupees("12345678.90")).toBe("₹1,23,45,678.90");
    expect(formatRupees("-12.00")).toBe("−₹12.00");
  });
});

describe("isMoney", () => {
  it("accepts plain amounts with up to two decimals", () => {
    for (const v of ["0.50", "12", "12.5", "12.50"]) expect(isMoney(v)).toBe(true);
    for (const v of ["", "abc", "-1", "1,200", "₹12", "1.234", "1e3", ".5", "0", "0.00"]) expect(isMoney(v)).toBe(false);
  });
});

describe("lineAmount", () => {
  it("is exact where floating point is not", () => {
    expect(lineAmount("0.10", 3, 1)).toBe("0.30");
    expect(lineAmount("1.005", 100, 1)).toBe("100.50");
    expect(lineAmount("19.99", 100, 1)).toBe("1999.00");
  });
  it("multiplies before dividing, so a full pack of units costs exactly one pack", () => {
    expect(lineAmount("35.00", 15, 15)).toBe("35.00");
    expect(lineAmount("10.00", 3, 3)).toBe("10.00");
    expect(lineAmount("35.00", 1, 15)).toBe("2.33");
  });
  it("rounds half a paisa up", () => {
    expect(lineAmount("0.25", 1, 10)).toBe("0.03");
    expect(lineAmount("0.24", 1, 10)).toBe("0.02");
    expect(lineAmount("1.01", 1, 2)).toBe("0.51");
  });
});

describe("sumMoney", () => {
  it("adds without drift", () => {
    expect(sumMoney(Array(1000).fill("0.10"))).toBe("100.00");
    expect(sumMoney([])).toBe("0.00");
  });
});

describe("perUnitPrice", () => {
  it("says whether the figure is exact", () => {
    expect(perUnitPrice("50.00", 10)).toEqual({ amount: "5.00", exact: true });
    expect(perUnitPrice("35.00", 15)).toEqual({ amount: "2.33", exact: false });
  });
});

describe("difference and comparison", () => {
  it("keeps the sign", () => {
    expect(difference("112.00", "100.00")).toBe("12.00");
    expect(difference("88.00", "100.00")).toBe("-12.00");
    expect(difference("100.00", "100.00")).toBe("0.00");
  });
  it("compares as numbers, not text", () => {
    expect(comparePrices("9.00", "10.00")).toBeLessThan(0);
    expect(comparePrices("10.00", "10.0")).toBe(0);
  });
  it("gives percent change to one decimal", () => {
    expect(percentChange("100.00", "120.10")).toBe("20.1");
    expect(percentChange("100.00", "90.00")).toBe("-10.0");
  });
});
