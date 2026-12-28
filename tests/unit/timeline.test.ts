import { describe, expect, it } from "vitest";
import { buildSlots, chartOf, compareWeek, nearestStop, packHistory, readHistory } from "@/lib/prices/timeline";
import type { Medicine, PriceList } from "@/lib/prices/types";

const med = (brand: string, ptc: string): Medicine => ({
  id: `${brand.toLowerCase()}-1-vial`, brand, generic: "g", manufacturer: "m", form: "injection", strength: "", pack: "1 vial",
  ptr: "1.00", ptc, mrp: "99.00", availability: "in-stock", rx: true,
});
const lists: PriceList[] = [
  { date: "2026-11-19", items: [med("A", "10.00")] },
  { date: "2026-11-26", items: [med("A", "10.00"), med("B", "5.00")] },
  { date: "2026-12-10", items: [med("A", "14.00")] },
];
const slots = buildSlots(lists.map((l) => l.date));

describe("weekly slots", () => {
  it("shows a missed week as its own empty slot", () => {
    expect(slots).toEqual([
      { date: "2026-11-19", missed: false }, { date: "2026-11-26", missed: false },
      { date: "2026-12-03", missed: true }, { date: "2026-12-10", missed: false },
    ]);
  });
  it("adds nothing when every week has a list", () => {
    expect(buildSlots(["2026-12-03", "2026-12-10"]).some((s) => s.missed)).toBe(false);
    expect(buildSlots(["2026-12-01", "2026-12-22"]).filter((s) => s.missed)).toHaveLength(2);
  });
  it("steps over a missed week in the direction of travel", () => {
    expect(nearestStop(slots, 1, 2)).toBe(3);
    expect(nearestStop(slots, 3, 2)).toBe(1);
    expect(nearestStop(slots, 0, 1)).toBe(1);
  });
});

describe("one medicine over time", () => {
  const packed = packHistory(lists);
  it("survives packing, and leaves gaps empty", () => {
    expect(readHistory(packed, "a-1-vial")!.map((p) => p?.ptc ?? null)).toEqual(["10.00", "10.00", null, "14.00"]);
    expect(readHistory(packed, "b-1-vial")!.map((p) => p?.ptc ?? null)).toEqual([null, "5.00", null, null]);
    expect(readHistory(packed, "nobody")).toBeNull();
  });
  it("draws no line across the missed week", () => {
    const chart = chartOf(readHistory(packed, "a-1-vial")!);
    expect(chart.paths.ptc.match(/M/g)).toHaveLength(2);
    expect(chart.paths.ptc).not.toMatch(/[HL]3\b/);
    expect(chart.low).toBe("1.00");
    expect(chart.high).toBe("99.00");
  });
  it("says the change in exact rupees", () => {
    const p = readHistory(packed, "a-1-vial")!;
    expect(compareWeek(p, 0)).toEqual({ kind: "lower", amount: "4.00" });
    expect(compareWeek(p, 3)).toEqual({ kind: "latest", amount: null });
    expect(compareWeek(readHistory(packed, "b-1-vial")!, 0)).toEqual({ kind: "absent", amount: null });
    expect(compareWeek(readHistory(packed, "b-1-vial")!, 1)).toEqual({ kind: "only", amount: "5.00" });
  });
});
