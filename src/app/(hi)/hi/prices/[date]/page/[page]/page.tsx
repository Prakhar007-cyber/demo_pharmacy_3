import { formatDate } from "@/lib/dates";
import { fill } from "@/lib/i18n/fill";
import { pages } from "@/lib/i18n/pages";
import { datePageParams as generateStaticParams } from "@/lib/params";
import { pageMeta } from "@/lib/site";
import { PricesPageView } from "@/views/PricesPageView";

type Props = { params: Promise<{ date: string; page: string }> };

export const dynamicParams = false;
export { generateStaticParams };

export async function generateMetadata({ params }: Props) {
  const { date, page } = await params;
  const shown = formatDate(date, "hi");
  return pageMeta("hi", `/prices/${date}/page/${page}`, "prices", { title: `${fill(pages.hi.prices.date, { date: shown })}, ${page}`, date: shown });
}
export default async function Page({ params }: Props) {
  const { date, page } = await params;
  return <PricesPageView lang="hi" date={date} page={Number(page)} />;
}
