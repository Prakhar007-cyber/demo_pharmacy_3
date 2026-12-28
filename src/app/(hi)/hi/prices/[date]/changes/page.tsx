import { formatDate } from "@/lib/dates";
import { pages } from "@/lib/i18n/pages";
import { dateParams as generateStaticParams } from "@/lib/params";
import { pageMeta } from "@/lib/site";
import { ChangesView } from "@/views/HistoryViews";

type Props = { params: Promise<{ date: string }> };

export const dynamicParams = false;
export { generateStaticParams };

export async function generateMetadata({ params }: Props) {
  const { date } = await params;
  const shown = formatDate(date, "hi");
  return pageMeta("hi", `/prices/${date}/changes`, "prices", { title: `${pages.hi.changes.title}, ${shown}`, date: shown });
}
export default async function Page({ params }: Props) {
  return <ChangesView lang="hi" date={(await params).date} />;
}
