import { formatDate } from "@/lib/dates";
import { priceLists } from "@/lib/prices/repository";
import { pageMeta } from "@/lib/site";
import { PricesView } from "@/views/PricesView";

export async function generateMetadata() {
  const [latest] = await priceLists.listDates();
  return pageMeta("hi", "/prices", "prices", { date: formatDate(latest!, "hi") });
}
export default function Page() {
  return <PricesView lang="hi" />;
}
