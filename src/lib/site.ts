import type { Metadata } from "next";
import { hospital } from "@content/hospital.config";
import { fill } from "./i18n/fill";
import { href, type Lang } from "./i18n/lang";
import { pages, type PageText } from "./i18n/pages";

export { hospital };

type Titled = "home" | "prices" | "history" | "bill" | "disclosure" | "posters";

export function pageMeta(lang: Lang, path: string, page: Titled, values: { title?: string; date?: string; index?: boolean } = {}): Metadata {
  const t: PageText["meta"] = pages[lang].meta;
  const pharmacy = hospital.pharmacyName[lang];
  const title = `${values.title ?? t[page]} | ${pharmacy}`;
  const description = page === "posters" ? undefined : fill(t[`${page}Desc`], { pharmacy, city: hospital.address.city[lang], date: values.date ?? "" });
  return {
    metadataBase: new URL(hospital.siteUrl),
    title,
    description,
    alternates: { canonical: href(lang, path), languages: { "en-IN": href("en", path), "hi-IN": href("hi", path), "x-default": href("en", path) } },
    openGraph: { title, description, url: href(lang, path), siteName: pharmacy, locale: lang === "hi" ? "hi_IN" : "en_IN", type: "website" },
    robots: hospital.isDemo || values.index === false ? { index: false, follow: false } : undefined,
  };
}

export function addressLine(lang: Lang): string {
  const a = hospital.address;
  return `${a.street[lang]}, ${a.city[lang]}, ${a.state[lang]} ${a.postalCode}`;
}
