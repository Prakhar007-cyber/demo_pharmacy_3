import { pageMeta } from "@/lib/site";
import { BillView } from "@/views/OtherViews";

export const metadata = pageMeta("hi", "/bill-check", "bill");
export default function Page() {
  return <BillView lang="hi" />;
}
