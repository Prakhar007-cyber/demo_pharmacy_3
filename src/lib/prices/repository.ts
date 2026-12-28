import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { hospital } from "@content/hospital.config";
import { addDays, daysBetween, isIsoDate } from "@/lib/dates";
import { parsePriceCsv } from "./parse";
import type { PriceList } from "./types";

/** Pages read prices only through this, so a database can replace the files later. */
export interface PriceListRepository {
  /** Newest first. */
  listDates(): Promise<string[]>;
  getList(date: string): Promise<PriceList | null>;
  getLatest(): Promise<PriceList>;
}

export class CsvPriceListRepository implements PriceListRepository {
  private readonly cache = new Map<string, Promise<PriceList>>();
  private files: Promise<Map<string, string>> | null = null;

  /** With `newestShouldBe`, every date moves by the same number of days (demo only). */
  constructor(private readonly dir: string, private readonly newestShouldBe: string | null = null) {}

  /** Shown date to file date, newest first. */
  private getFiles(): Promise<Map<string, string>> {
    this.files ??= readdir(this.dir).then((names) => {
      const dates = names.filter((n) => n.endsWith(".csv")).map((n) => n.slice(0, -4)).filter(isIsoDate).sort().reverse();
      if (!dates[0]) throw new Error(`No price lists found in ${this.dir}`);
      const shift = this.newestShouldBe ? daysBetween(dates[0], this.newestShouldBe) : 0;
      return new Map(dates.map((d) => [addDays(d, shift), d]));
    });
    return this.files;
  }

  async listDates() {
    return [...(await this.getFiles()).keys()];
  }

  async getList(date: string) {
    const file = (await this.getFiles()).get(date);
    if (!file) return null;
    let list = this.cache.get(date);
    if (!list) {
      list = readFile(path.join(this.dir, `${file}.csv`), "utf8").then((csv) => {
        const { items, issues } = parsePriceCsv(csv);
        const errors = issues.filter((i) => i.level === "error");
        if (errors.length) throw new Error(`${file}.csv has ${errors.length} errors. Run npm run prices:check.`);
        return { date, items: items.sort((a, b) => a.brand.localeCompare(b.brand, "en", { numeric: true }) || a.strength.localeCompare(b.strength, "en", { numeric: true })) };
      });
      this.cache.set(date, list);
    }
    return list;
  }

  async getLatest() {
    const [latest] = await this.listDates();
    return (await this.getList(latest!))!;
  }
}

const buildDate = process.env.NEXT_PUBLIC_BUILD_DATE;

export const priceLists: PriceListRepository = new CsvPriceListRepository(
  path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.PRICE_LISTS_DIR ?? "content/price-lists"),
  hospital.isDemo && buildDate ? addDays(buildDate, -2) : null,
);
