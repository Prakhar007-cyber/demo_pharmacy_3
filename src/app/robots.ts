import type { MetadataRoute } from "next";
import { hospital } from "@/lib/site";

/** Crawling stays allowed in the demo too: a crawler must open a page to see its noindex. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: hospital.isDemo ? undefined : `${hospital.siteUrl}/sitemap.xml` };
}
