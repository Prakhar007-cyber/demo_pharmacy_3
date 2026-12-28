import { AVAILABILITIES, type Medicine, type PackedList, type PriceList } from "./types";

/** brand + strength + pack. "0.9%" and "9%" must not meet, so dots are kept as "p". */
export function medicineId(m: Pick<Medicine, "brand" | "strength" | "pack">): string {
  return [m.brand, m.strength, m.pack]
    .join(" ")
    .toLowerCase()
    .replace(/(\d)\.(\d)/g, "$1p$2")
    .replace(/%/g, "pc")
    .replace(/\+/g, " plus ")
    .replace(/\//g, " per ")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

export function packList(list: PriceList): PackedList {
  return {
    date: list.date,
    rows: list.items.map((m) => [m.brand, m.generic, m.manufacturer, m.form, m.strength, m.pack, m.ptr, m.ptc, m.mrp, AVAILABILITIES.indexOf(m.availability), m.rx ? 1 : 0]),
  };
}

export function unpackList(packed: PackedList): PriceList {
  return {
    date: packed.date,
    items: packed.rows.map(([brand, generic, manufacturer, form, strength, pack, ptr, ptc, mrp, availability, rx]) => ({
      id: medicineId({ brand, strength, pack }),
      brand, generic, manufacturer, form, strength, pack, ptr, ptc, mrp,
      availability: AVAILABILITIES[availability] ?? "out-of-stock",
      rx: rx === 1,
    })),
  };
}
