import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import Decimal from "decimal.js";
import { addDays } from "../src/lib/dates";
import { toCsv } from "../src/lib/prices/parse";
import { medicineId } from "../src/lib/prices/packed";
import type { Medicine } from "../src/lib/prices/types";
import { CATALOGUE } from "./sample-catalogue";

// Same seed, same files. Dates are fixed here; the site shifts them while isDemo is true.
const NEWEST = "2026-12-24";
/** Days before the newest list. 21 is missing on purpose: one missed week. */
const OFFSETS = [56, 49, 42, 35, 28, 14, 7, 0];

const { values } = parseArgs({ options: { out: { type: "string", default: "content/price-lists" }, rows: { type: "string" } } });

let seed = 20261101;
function random(): number {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const between = (min: number, max: number) => min + random() * (max - min);
const pick = <T>(xs: readonly T[]): T => xs[Math.floor(random() * xs.length)]!;

// Hindi or English words for "sample", "imaginary", "example". No real company is meant.
const MAKERS = ["Namoona Pharma", "Kalpanik Laboratories", "Udaharan Healthcare", "Samplewell Formulations", "Kalpit Remedies", "Misaal Lifecare", "Demora Labs", "Specimena Biotech"];
const INFUSION_MAKERS = ["Kalpit Infusions", "Namoona Parenterals", "Demora Injectables"];
const SURGICAL_MAKERS = ["Udaharan Surgicals", "Samplewell Devices", "Misaal Medical Disposables"];

const START = ["Zuva", "Qela", "Vrina", "Jhova", "Kwela", "Thazi", "Ombra", "Yelo", "Wriva", "Bhuza", "Dzora", "Fyola", "Gweno", "Hruva", "Ixala", "Lhomi", "Myzo", "Nyova", "Pwilo", "Rhuqa", "Suvro", "Tzavi", "Uvro", "Xhila", "Ovhi", "Kyuna"];
const END = ["mbra", "ndeth", "lquin", "rvio", "zzune", "phory", "novi", "rqua", "xuni", "loth", "wenda", "quell"];
const used = new Set<string>();
function brandName(): string {
  for (;;) {
    // Large test lists need more names than there are combinations.
    const extra = used.size >= START.length * END.length * 0.9 ? ` ${used.size}` : "";
    const name = pick(START) + pick(END) + extra;
    if (used.has(name)) continue;
    used.add(name);
    return name;
  }
}

const money = (n: Decimal.Value) => new Decimal(n).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
/** MRPs are usually printed in 5 paise steps. */
const step = (n: Decimal.Value) => new Decimal(n).times(20).round().dividedBy(20);

function prices(base: number) {
  const ptr = money(base * between(0.94, 1.07));
  const mrp = step(ptr.times(between(1.24, 1.42)));
  const ptc = random() < 0.18 ? mrp : Decimal.max(ptr.plus("0.05"), money(mrp.times(between(0.86, 0.97))));
  return { ptr: ptr.toFixed(2), ptc: Decimal.min(ptc, mrp).toFixed(2), mrp: mrp.toFixed(2) };
}

function build(): Medicine[] {
  return CATALOGUE.trim().split("\n").flatMap((line) => {
    const [rx, brands, form, generic, defaultPack, variants] = line.split("|") as [string, string, string, string, string, string];
    const makers = form === "surgical" ? SURGICAL_MAKERS : form === "iv fluid" ? INFUSION_MAKERS : MAKERS;
    return Array.from({ length: Number(brands) }, () => ({ brand: brandName(), manufacturer: pick(makers) })).flatMap(({ brand, manufacturer }) =>
      variants.split(", ").map((variant) => {
        const [name, base] = variant.split(":") as [string, string];
        const [strength = "", pack = defaultPack] = name.split("@");
        const item = { brand, generic, manufacturer, form: form!, strength, pack, ...prices(Number(base)), availability: availability(), rx: rx === "y" };
        return { id: medicineId(item), ...item };
      }),
    );
  });
}

function availability(): Medicine["availability"] {
  const r = random();
  return r < 0.88 ? "in-stock" : r < 0.95 ? "low-stock" : "out-of-stock";
}

/** Moves one item's prices by a few percent and keeps PTR < PTC <= MRP. */
function reprice(m: Medicine): Medicine {
  const factor = random() < 0.62 ? between(1.01, 1.08) : between(0.93, 0.99);
  if (random() < 0.15) return { ...m, ptr: Decimal.min(money(new Decimal(m.ptr).times(between(0.98, 1.02))), new Decimal(m.ptc).minus("0.05")).toFixed(2) };
  const mrp = step(new Decimal(m.mrp).times(factor));
  const ptc = m.ptc === m.mrp ? mrp : Decimal.min(money(new Decimal(m.ptc).times(factor)), mrp);
  const ptr = Decimal.min(money(new Decimal(m.ptr).times(factor)), ptc.minus("0.05"));
  return { ...m, ptr: ptr.toFixed(2), ptc: ptc.toFixed(2), mrp: mrp.toFixed(2) };
}

await mkdir(values.out, { recursive: true });
let all = build();
const target = Number(values.rows ?? 0);
while (all.length < target) all = all.concat(build());
if (target) all = all.slice(0, target);

// The last few items are held back and arrive in later weeks.
const order = [...all].sort(() => random() - 0.5);
const waiting = order.splice(0, 16);
let current = order;
for (const [week, offset] of OFFSETS.entries()) {
  if (week > 0) {
    current = current.map((m) => (random() < 0.035 ? reprice(m) : m)).map((m) => (random() < 0.06 ? { ...m, availability: availability() } : m));
    for (let i = 0, n = Math.floor(between(1, 4)); i < n; i++) current.splice(Math.floor(random() * current.length), 1);
    current.push(...waiting.splice(0, Math.floor(between(1, 4))));
  }
  const date = addDays(NEWEST, -offset);
  await writeFile(path.join(values.out, `${date}.csv`), toCsv([...current].sort((a, b) => a.brand.localeCompare(b.brand, "en") || a.strength.localeCompare(b.strength, "en", { numeric: true }))));
  console.log(`${date}: ${current.length} items`);
}
