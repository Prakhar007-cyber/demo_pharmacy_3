import { formatDate } from "@/lib/dates";
import { fill } from "@/lib/i18n/fill";
import { pages } from "@/lib/i18n/pages";
import { dateParams as generateStaticParams } from "@/lib/params";
import { pageMeta } from "@/lib/site";
import { PricesPrintView } from "@/views/PricesPageView";

type Props = { params: Promise<{ date: string }> };

export const dynamicParams = false;
export { generateStaticParams };

export async function generateMetadata({ params }: Props) {
  const { date } = await params;
  const shown = formatDate(date, "en");
  return pageMeta("en", `/prices/${date}/print`, "prices", { title: fill(pages.en.prices.date, { date: shown }), date: shown, index: false });
}
export default async function Page({ params }: Props) {
  return <PricesPrintView lang="en" date={(await params).date} />;
}
