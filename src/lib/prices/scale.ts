import { comparePrices, equalSteps, percentOf, roundFigureAtLeast } from "@/lib/money";
import type { Medicine } from "./types";

export type Prices = Pick<Medicine, "ptr" | "ptc" | "mrp">;
export type PriceKey = keyof Prices;

/** Round ruler lengths, and how many labelled parts each divides into. */
const PARTS: Record<string, number> = { "1": 5, "1.2": 6, "1.5": 5, "2": 4, "2.5": 5, "3": 6, "4": 4, "5": 5, "6": 6, "8": 4, "10": 5 };
const FACTORS = ["1", "1.2", "1.5", "2", "2.5", "3", "4", "5", "6", "8", "10"];

export interface Domain {
  max: string;
  major: string[];
}

/** A ruler from zero to a round figure at or above `highest`. */
export function niceDomain(highest: string): Domain {
  const { figure, factor } = roundFigureAtLeast(highest, FACTORS);
  return { max: figure, major: equalSteps(figure, PARTS[factor]!) };
}

export interface Mark {
  /** True place on the ruler, in percent. Never adjusted. */
  at: number;
  /** Which side of its stem the label hangs on. */
  side: "left" | "right";
  /** 1 lifts the label above its neighbour. */
  level: 0 | 1;
}

/** Share of the ruler a label needs on a narrow phone. */
const LABEL = 34;

/**
 * Marks sit exactly where the price is. Only labels move: PTR and MRP share the
 * space above the ruler, so the higher one is lifted when they are close. PTC
 * has the space below to itself.
 */
export function scaleLayout(p: Prices): Record<PriceKey, Mark> & { domain: Domain } {
  const highest = [p.ptr, p.ptc, p.mrp].reduce((a, b) => (comparePrices(b, a) > 0 ? b : a));
  const domain = niceDomain(highest);
  const mark = (key: PriceKey, room: number): Mark => {
    const at = percentOf(p[key], domain.max);
    return { at, side: at >= room ? "left" : "right", level: 0 };
  };
  const ptr = mark("ptr", LABEL);
  const mrp = mark("mrp", LABEL);
  const ptc = mark("ptc", 55);
  const [low, high] = mrp.at >= ptr.at ? [ptr, mrp] : [mrp, ptr];
  // A low label turned right needs its own width before the next label starts.
  const free = high.at - low.at - (low.side === "right" ? LABEL : 0);
  if (high.side === "right" || free < LABEL) high.level = 1;
  return { ptr, ptc, mrp, domain };
}
