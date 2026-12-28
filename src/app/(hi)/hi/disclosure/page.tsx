import { pageMeta } from "@/lib/site";
import { DisclosureView } from "@/views/OtherViews";

export const metadata = pageMeta("hi", "/disclosure", "disclosure");
export default function Page() {
  return <DisclosureView lang="hi" />;
}
