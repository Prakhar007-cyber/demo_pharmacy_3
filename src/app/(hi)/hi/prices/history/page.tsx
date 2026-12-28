import { pageMeta } from "@/lib/site";
import { HistoryView } from "@/views/HistoryViews";

export const metadata = pageMeta("hi", "/prices/history", "history");
export default function Page() {
  return <HistoryView lang="hi" />;
}
