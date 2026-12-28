import type { Lang } from "./i18n/lang";

const DAY = 86_400_000;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

export function isIsoDate(value: string): boolean {
  return ISO.test(value) && !Number.isNaN(utc(value)) && new Date(utc(value)).toISOString().startsWith(value);
}

export function addDays(iso: string, days: number): string {
  return new Date(utc(iso) + days * DAY).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((utc(to) - utc(from)) / DAY);
}

export function todayInKolkata(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
}

export function ageInDays(iso: string, now: Date = new Date()): number {
  return daysBetween(iso, todayInKolkata(now));
}

/** Whole weeks with no list between two published lists. */
export function missedWeeks(previous: string, next: string): number {
  return Math.max(0, Math.floor(daysBetween(previous, next) / 7) - 1);
}

const MONTHS: Record<Lang, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  hi: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
};

/** Written by hand, not Intl, so server and browser always agree. */
export function formatDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[lang][Number(m) - 1]} ${y}`;
}

/** "7 December", for sentences where the year is clear. */
export function formatDay(iso: string, lang: Lang): string {
  return formatDate(iso, lang).replace(/ \d{4}$/, "");
}

/** Is it inside a daily shift now, by Indian time? Shifts may pass midnight. */
export function isOnDuty({ from, to }: { from: string; to: string }, now: Date = new Date()): boolean {
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
  return from < to ? time >= from && time < to : time >= from || time < to;
}
