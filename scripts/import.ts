import { existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { formatRupees } from "../src/lib/format";
import { isIsoDate, todayInKolkata } from "../src/lib/dates";
import { diffLists } from "../src/lib/prices/diff";
import { importConfigSchema, mapRows } from "../src/lib/prices/import";
import { COLUMNS, compareWithPrevious, parsePriceCsv, toCsv } from "../src/lib/prices/parse";

const USAGE = `Usage: npm run prices:import <file.csv|.xlsx|.xls> -- [options]
  --date YYYY-MM-DD   Date of the list (default: today in India)
  --sheet NAME        Excel sheet (default: the first)
  --columns FILE      Column names (default: content/import-columns.json)
  --out DIR           Where to write (default: content/price-lists)
  --round             Round prices to 2 decimals instead of stopping
  --dry-run           Check and summarise, write nothing`;

function stop(message: string): never {
  console.error(message);
  process.exit(1);
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    date: { type: "string" }, sheet: { type: "string" }, columns: { type: "string", default: "content/import-columns.json" },
    out: { type: "string", default: "content/price-lists" }, round: { type: "boolean", default: false }, "dry-run": { type: "boolean", default: false },
  },
});
const source = positionals[0] ?? stop(USAGE);
const date = values.date ?? todayInKolkata();
if (!isIsoDate(date)) stop(`"${date}" is not a date. Use YYYY-MM-DD.`);
const target = path.join(values.out, `${date}.csv`);
if (existsSync(target)) stop(`${target} already exists. Published lists are never overwritten. Choose another --date.`);

const config = importConfigSchema.parse(JSON.parse(await readFile(values.columns, "utf8")));
let rows: unknown[][];
if (/\.xlsx?$/i.test(source)) {
  const book = XLSX.read(await readFile(source));
  const name = values.sheet ?? book.SheetNames[0]!;
  const sheet = book.Sheets[name] ?? stop(`No sheet called "${name}". Found: ${book.SheetNames.join(", ")}`);
  rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true, defval: "" });
} else {
  rows = Papa.parse<string[]>((await readFile(source, "utf8")).replace(/^\uFEFF/, "")).data;
}

const { records, missing } = mapRows(rows, config, values.round);
if (missing.length) stop(`No column found for: ${missing.join(", ")}\nColumns in the file: ${(rows[0] ?? []).join(", ")}\nAdd the name, or a default, in ${values.columns}.`);

const { items, issues } = parsePriceCsv(Papa.unparse({ fields: [...COLUMNS], data: records.map((r) => COLUMNS.map((c) => r[c])) }));
const earlier = (await readdir(values.out)).filter((n) => isIsoDate(n.slice(0, -4)) && n.slice(0, -4) < date).sort().at(-1);
const previous = earlier ? parsePriceCsv(await readFile(path.join(values.out, earlier), "utf8")).items : [];
issues.push(...compareWithPrevious(previous, items));
for (const i of issues) console.log(`${i.level.toUpperCase()}${i.row ? ` row ${i.row}` : ""}: ${i.message}`);
if (issues.some((i) => i.level === "error")) stop("\nNothing written. Fix the errors above and import again.");

const d = diffLists(previous, items);
console.log(`\n${items.length} medicines${earlier ? `, compared with ${earlier}` : ""}`);
console.log(`  Price up: ${d.up.length}   Price down: ${d.down.length}   Added: ${d.added.length}   Removed: ${d.removed.length}   Only PTR or MRP changed: ${d.otherPrice.length}`);
for (const c of [...d.up, ...d.down].slice(0, 20)) console.log(`  ${c.after.brand} ${c.after.strength}: ${formatRupees(c.before.ptc)} -> ${formatRupees(c.after.ptc)}`);
if (d.up.length + d.down.length > 20) console.log(`  and ${d.up.length + d.down.length - 20} more`);

if (values["dry-run"]) console.log("\nDry run. Nothing written.");
else {
  await writeFile(target, toCsv(items), { flag: "wx" });
  console.log(`\nWritten: ${target}`);
}
