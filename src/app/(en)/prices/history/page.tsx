import { pageMeta } from "@/lib/site";
import { HistoryView } from "@/views/HistoryViews";

export const metadata = pageMeta("en", "/prices/history", "history");
export default function Page() {
  return <HistoryView lang="en" />;
}
