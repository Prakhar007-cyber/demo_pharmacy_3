import type { MetadataRoute } from "next";
import { href, LANGS } from "@/lib/i18n/lang";
import { priceLists } from "@/lib/prices/repository";
import { hospital } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (hospital.isDemo) return [];
  const dates = await priceLists.listDates();
  const paths = ["/", "/prices", "/bill-check", "/disclosure", "/prices/history", ...dates.map((d) => `/prices/${d}`)];
  return paths.flatMap((path) => LANGS.map((lang) => ({ url: `${hospital.siteUrl}${href(lang, path)}`, lastModified: dates[0] })));
}
