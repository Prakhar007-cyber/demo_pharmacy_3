import { describe, expect, it } from "vitest";
import { diffLists } from "@/lib/prices/diff";
import { ageInDays, missedWeeks, addDays, isOnDuty } from "@/lib/dates";
import type { Medicine } from "@/lib/prices/types";

const med = (id: string, ptr: string, ptc: string, mrp: string): Medicine => ({
  id, brand: id, generic: "g", manufacturer: "m", form: "tablet", strength: "", pack: "10 tablets",
  ptr, ptc, mrp, availability: "in-stock", rx: false,
});

describe("diffLists", () => {
  it("sorts changes into groups", () => {
    const before = [med("up", "5.00", "9.00", "20.00"), med("down", "5.00", "10.00", "20.00"), med("gone", "1.00", "2.00", "3.00"), med("same", "1.00", "2.00", "3.00"), med("ptr", "1.00", "2.00", "3.00")];
    const after = [med("up", "5.00", "10.00", "20.00"), med("down", "5.00", "9.00", "20.00"), med("new", "1.00", "2.00", "3.00"), med("same", "1.00", "2.00", "3.00"), med("ptr", "1.10", "2.00", "3.00")];
    const d = diffLists(before, after);
    expect(d.up.map((c) => c.after.id)).toEqual(["up"]);
    expect(d.down.map((c) => c.after.id)).toEqual(["down"]);
    expect(d.added.map((m) => m.id)).toEqual(["new"]);
    expect(d.removed.map((m) => m.id)).toEqual(["gone"]);
    expect(d.otherPrice.map((c) => c.after.id)).toEqual(["ptr"]);
    expect(d.total).toBe(5);
  });
});

describe("dates", () => {
  it("works out age by the Indian calendar day", () => {
    // 18:31 UTC is already the next day in Kolkata.
    expect(ageInDays("2026-12-01", new Date("2026-12-08T18:29:00Z"))).toBe(7);
    expect(ageInDays("2026-12-01", new Date("2026-12-08T18:31:00Z"))).toBe(8);
  });
  it("counts missed weeks honestly", () => {
    expect(missedWeeks("2026-12-01", "2026-12-08")).toBe(0);
    expect(missedWeeks("2026-12-01", "2026-12-10")).toBe(0);
    expect(missedWeeks("2026-12-01", "2026-12-15")).toBe(1);
    expect(missedWeeks("2026-12-01", "2026-12-22")).toBe(2);
  });
  it("knows who is on duty, across midnight", () => {
    const at = (t: string) => new Date(`2026-12-01T${t}:00+05:30`);
    const day = { from: "08:00", to: "20:00" };
    const night = { from: "20:00", to: "08:00" };
    for (const [t, d] of [["07:59", false], ["08:00", true], ["19:59", true], ["20:00", false], ["00:10", false]] as const) {
      expect(isOnDuty(day, at(t)), t).toBe(d);
      expect(isOnDuty(night, at(t)), t).toBe(!d);
    }
  });
  it("adds days across a year end", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });
});
