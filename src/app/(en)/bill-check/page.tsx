import { pageMeta } from "@/lib/site";
import { BillView } from "@/views/OtherViews";

export const metadata = pageMeta("en", "/bill-check", "bill");
export default function Page() {
  return <BillView lang="en" />;
}
