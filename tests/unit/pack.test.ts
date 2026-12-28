import { describe, expect, it } from "vitest";
import { parsePack } from "@/lib/prices/pack";

describe("parsePack", () => {
  it("reads clear packs", () => {
    expect(parsePack("10 tablets")).toEqual({ count: 10, unit: "tablet" });
    expect(parsePack("Strip of 15 capsules")).toEqual({ count: 15, unit: "capsule" });
    expect(parsePack("1 vial")).toEqual({ count: 1, unit: "vial" });
    expect(parsePack("500 ml bottle")).toEqual({ count: 1, unit: "bottle" });
    expect(parsePack("5 x 2 ml ampoules")).toEqual({ count: 5, unit: "ampoule" });
    expect(parsePack("100 pieces")).toEqual({ count: 100, unit: "piece" });
  });
  it("never guesses", () => {
    for (const p of ["1 kit", "10 x 10 tablets", "10-15 tablets", "assorted", "", "0 tablets", "tablets", "box of 10 strips of 10 tablets", "30 g", "1 set", "10 tablets + 1 vial"])
      expect(parsePack(p), p).toBeNull();
  });
});
