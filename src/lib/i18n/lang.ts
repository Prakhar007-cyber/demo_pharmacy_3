export type Lang = "en" | "hi";
export const LANGS: readonly Lang[] = ["en", "hi"];

/** Path for a language: href("hi", "/prices") is "/hi/prices". */
export function href(lang: Lang, path: string): string {
  if (lang === "en") return path;
  return path === "/" ? "/hi" : `/hi${path}`;
}
