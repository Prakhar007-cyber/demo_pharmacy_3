import DecimalBase from "decimal.js";

/** All money is a decimal string ("12.50"). This is the only file that calculates with it. */
const Decimal = DecimalBase.clone({ precision: 40, rounding: DecimalBase.ROUND_HALF_UP });

const MONEY = /^\d{1,9}(\.\d{1,2})?$/;

/** A positive rupee amount with at most two decimals. */
export function isMoney(value: string): boolean {
  return MONEY.test(value) && !/^0+(\.0+)?$/.test(value);
}

export function toMoney(value: string): string {
  return new Decimal(value).toFixed(2);
}

/** price x quantity / unitsPerPrice, rounded once, half up, to the paisa. */
export function lineAmount(price: string, quantity: number, unitsPerPrice: number): string {
  return new Decimal(price).times(quantity).dividedBy(unitsPerPrice).toFixed(2);
}

export function sumMoney(amounts: readonly string[]): string {
  return amounts.reduce((sum, a) => sum.plus(a), new Decimal(0)).toFixed(2);
}

/** a minus b. */
export function difference(a: string, b: string): string {
  return new Decimal(a).minus(b).toFixed(2);
}

export function comparePrices(a: string, b: string): number {
  return new Decimal(a).comparedTo(b);
}

export function perUnitPrice(price: string, count: number): { amount: string; exact: boolean } {
  const value = new Decimal(price).dividedBy(count);
  const amount = value.toFixed(2);
  return { amount, exact: new Decimal(amount).times(count).equals(price) };
}

export function percentChange(before: string, after: string): string {
  return new Decimal(after).minus(before).dividedBy(before).times(100).toFixed(1);
}

/** value as a percentage of whole, for positions on screen only. */
export function percentOf(value: string, whole: string): number {
  return new Decimal(value).dividedBy(whole).times(100).toDecimalPlaces(2).toNumber();
}

export { formatRupees } from "./format";

/** Powers of ten times a short factor, for round figures on a ruler. */
export function roundFigureAtLeast(value: string, factors: readonly string[]): { figure: string; factor: string } {
  const v = new Decimal(value);
  const unit = new Decimal(10).pow(v.log(10).floor());
  const factor = factors.find((f) => unit.times(f).gte(v)) ?? factors[factors.length - 1]!;
  return { figure: unit.times(factor).toString(), factor };
}

/** 0, value/parts, 2*value/parts ... value */
export function equalSteps(value: string, parts: number): string[] {
  return Array.from({ length: parts + 1 }, (_, i) => new Decimal(value).times(i).dividedBy(parts).toString());
}
