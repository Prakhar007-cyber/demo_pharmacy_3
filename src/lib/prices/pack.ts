export interface PackCount {
  count: number;
  unit: string;
}

/** Things a patient is billed for one at a time. "Kit" and "set" are left out on purpose. */
export const UNITS = [
  "tablet", "capsule", "ampoule", "vial", "bottle", "bag", "tube", "sachet", "syringe", "cartridge", "pen",
  "suppository", "inhaler", "respule", "patch", "piece", "pair", "roll", "strip",
] as const;

const PLURALS: Record<string, string> = { ...Object.fromEntries(UNITS.map((u) => [`${u}s`, u])), suppositories: "suppository", patches: "patch" };
const MEASURE = String.raw`(?:\d+(?:\.\d+)?\s*(?:ml|l|g|mg|mcg|iu|cm|mm|m)\s+)`;

const unitOf = (word: string): string | null =>
  PLURALS[word] ?? (UNITS.some((u) => u === word) ? word : null);

/** Reads the unit count only from patterns with one possible meaning. Everything else is null. */
export function parsePack(pack: string): PackCount | null {
  const text = pack.trim().toLowerCase().replace(/\s+/g, " ");

  // "10 tablets", "strip of 10 tablets", "5 x 2 ml ampoules"
  let m = new RegExp(String.raw`^(?:(?:strip|box|pack|packet) of )?(\d{1,4}) (?:x ${MEASURE})?([a-z]+)$`).exec(text);
  if (m) {
    const unit = unitOf(m[2]!);
    const count = Number(m[1]);
    return unit && count > 0 ? { count, unit } : null;
  }

  // "500 ml bottle"
  m = new RegExp(`^${MEASURE}([a-z]+)$`).exec(text);
  const unit = m ? unitOf(m[1]!) : null;
  // A plural here ("2 ml ampoules") does not say how many.
  return unit && unit === m![1] ? { count: 1, unit } : null;
}
