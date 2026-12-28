import { describe, expect, it } from "vitest";
import { niceDomain, scaleLayout } from "@/lib/prices/scale";

const at = (ptr: string, ptc: string, mrp: string) => scaleLayout({ ptr, ptc, mrp });

describe("niceDomain", () => {
  it("ends the ruler on a round figure at or above the highest price", () => {
    expect(niceDomain("83.50")).toEqual({ max: "100", major: ["0", "20", "40", "60", "80", "100"] });
    expect(niceDomain("100.00").max).toBe("100");
    expect(niceDomain("100.05").max).toBe("120");
    expect(niceDomain("6475.15").max).toBe("8000");
    expect(niceDomain("4.05")).toEqual({ max: "5", major: ["0", "1", "2", "3", "4", "5"] });
    expect(niceDomain("0.40").max).toBe("0.4");
  });
  it("always leaves the highest price in the last part of the ruler", () => {
    for (let p = 5; p < 1_000_000; p = Math.ceil(p * 1.07)) {
      const price = (p / 100).toFixed(2);
      const share = Number(price) / Number(niceDomain(price).max);
      expect(share, price).toBeLessThanOrEqual(1);
      expect(share, price).toBeGreaterThan(0.6);
    }
  });
});

describe("scaleLayout", () => {
  it("puts every mark at its exact share of the ruler", () => {
    const l = at("64.49", "75.15", "83.50");
    expect([l.ptr.at, l.ptc.at, l.mrp.at]).toEqual([64.49, 75.15, 83.5]);
  });
  it("keeps PTC and MRP on the same point when they are equal", () => {
    const l = at("45.11", "55.95", "55.95");
    expect(l.ptc.at).toBe(l.mrp.at);
  });
  it("moves labels, never marks, when prices are very close", () => {
    const l = at("99.98", "99.99", "100.00");
    expect([l.ptr.at, l.ptc.at, l.mrp.at]).toEqual([99.98, 99.99, 100]);
    expect(l.mrp.level).toBe(1);
    expect(l.ptr.level).toBe(0);
  });
  it("keeps labels on one level when there is room", () => {
    const l = at("20.00", "60.00", "100.00");
    expect([l.ptr.level, l.mrp.level]).toEqual([0, 0]);
  });
  it("turns a label to the other side when there is no room on the left", () => {
    expect(at("10.00", "60.00", "100.00").ptr.side).toBe("right");
    expect(at("80.00", "90.00", "100.00").ptr.side).toBe("left");
  });
  it("lifts the higher price if PTR is above MRP, so stems never cross a label", () => {
    const l = at("100.00", "85.00", "90.00");
    expect([l.ptr.level, l.mrp.level]).toEqual([1, 0]);
    expect(l.ptr.at).toBe(100);
  });
});
