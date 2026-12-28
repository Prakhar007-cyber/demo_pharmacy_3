import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { missedWeeks } from "@/lib/dates";
import { comparePrices } from "@/lib/money";
import { parsePack } from "@/lib/prices/pack";
import { parsePriceCsv } from "@/lib/prices/parse";
import { CsvPriceListRepository } from "@/lib/prices/repository";
import { createSearchIndex } from "@/lib/prices/search";

const DIR = "content/price-lists";
const files = readdirSync(DIR).sort();
const lists = files.map((f) => parsePriceCsv(readFileSync(`${DIR}/${f}`, "utf8")));
const latest = lists.at(-1)!.items;

describe("sample lists", () => {
  it("has 8 clean lists with one missed week", () => {
    expect(files).toHaveLength(8);
    expect(lists.flatMap((l) => l.issues)).toEqual([]);
    const gaps = files.slice(1).map((f, i) => missedWeeks(files[i]!.slice(0, 10), f.slice(0, 10)));
    expect(gaps.filter((g) => g > 0)).toEqual([1]);
  });
  it("keeps PTR below PTC and PTC at or below MRP", () => {
    for (const m of lists.flatMap((l) => l.items)) {
      expect(comparePrices(m.ptr, m.ptc), m.id).toBeLessThan(0);
      expect(comparePrices(m.ptc, m.mrp), m.id).toBeLessThanOrEqual(0);
    }
    expect(latest.some((m) => m.ptc === m.mrp)).toBe(true);
  });
  it("has no narcotic, psychotropic or Schedule X items", () => {
    const banned = /morphine|fentanyl|codeine|pethidine|tramadol|buprenorphine|pentazocine|tapentadol|ketamine|midazolam|diazepam|lorazepam|alprazolam|clonazepam|zolpidem|phenobarb|methylphenidate|amphetamine|barbit/i;
    expect(latest.filter((m) => banned.test(m.generic))).toEqual([]);
  });
  it("has both clear and unclear packs to show", () => {
    expect(latest.some((m) => parsePack(m.pack) === null)).toBe(true);
    expect(latest.filter((m) => parsePack(m.pack)).length).toBeGreaterThan(300);
  });
});

describe("repository", () => {
  it("shifts every date together", async () => {
    const plain = new CsvPriceListRepository(DIR);
    const shifted = new CsvPriceListRepository(DIR, "2027-03-01");
    expect((await plain.listDates())[0]).toBe("2026-12-24");
    expect((await shifted.listDates())[0]).toBe("2027-03-01");
    expect((await shifted.getLatest()).items).toEqual((await plain.getLatest()).items);
    expect(await shifted.getList("2026-12-24")).toBeNull();
  });
});

describe("search", () => {
  const index = createSearchIndex(latest);
  const generics = (q: string) => [...new Set(index.search(q).slice(0, 5).map((m) => m.generic))];
  it("finds generics, brands and strengths", () => {
    expect(generics("ceftri")[0]).toMatch(/^Ceftriaxone/);
    expect(index.search(latest[3]!.brand)[0]!.brand).toBe(latest[3]!.brand);
    expect(index.search("paracetamol 650").every((m) => m.strength.includes("650"))).toBe(true);
  });
  it("copes with misspelling and Devanagari", () => {
    for (const q of ["parasitamol", "पैरासिटामोल", "पेरासिटामोल"]) expect(generics(q)[0], q).toMatch(/^Paracetamol/);
    expect(generics("सेफ्ट्रियाक्सोन")[0]).toMatch(/^Ceftriaxone/);
    expect(generics("मेट्रोनिडाजोल")[0]).toMatch(/^Metronidazole/);
    expect(generics("एज़िथ्रोमाइसिन")[0]).toMatch(/^Azithromycin/);
    expect(generics("पैंटोप्राज़ोल")[0]).toMatch(/^Pantoprazole/);
  });
  it("finds nothing for nonsense", () => expect(index.search("zzzzkkkk999")).toEqual([]));
});
