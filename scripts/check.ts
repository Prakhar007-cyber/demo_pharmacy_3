import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import "../content/hospital.config";
import { isIsoDate } from "../src/lib/dates";
import { compareWithPrevious, parsePriceCsv, type Issue } from "../src/lib/prices/parse";
import type { Medicine } from "../src/lib/prices/types";

const dir = path.resolve(process.argv[2] ?? process.env.PRICE_LISTS_DIR ?? "content/price-lists");
const names = (await readdir(dir)).filter((n) => n.toLowerCase().endsWith(".csv")).sort();
let errors = 0;
let warnings = 0;
let previous: Medicine[] | null = null;

for (const name of names) {
  const issues: Issue[] = [];
  if (!isIsoDate(name.slice(0, -4))) issues.push({ level: "error", row: null, message: "file name must be a date, YYYY-MM-DD.csv" });
  const result = parsePriceCsv(await readFile(path.join(dir, name), "utf8"));
  issues.push(...result.issues);
  if (previous) issues.push(...compareWithPrevious(previous, result.items));
  previous = result.items;

  const e = issues.filter((i) => i.level === "error").length;
  errors += e;
  warnings += issues.length - e;
  console.log(`${name}: ${result.items.length} items, ${e} errors, ${issues.length - e} warnings`);
  for (const i of issues) console.log(`  ${i.level.toUpperCase()}${i.row ? ` row ${i.row}` : ""}: ${i.message}`);
}

if (!names.length) {
  console.error(`ERROR: no price lists in ${dir}`);
  errors++;
}
console.log(errors ? `\nFailed: ${errors} errors, ${warnings} warnings.` : `\nPassed: ${names.length} lists, ${warnings} warnings.`);
process.exit(errors ? 1 : 0);
