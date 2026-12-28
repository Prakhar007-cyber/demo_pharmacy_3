import { pages } from "@/lib/i18n/pages";
import { pageMeta } from "@/lib/site";
import { InspectorView } from "@/views/InspectorView";

export const metadata = pageMeta("en", "/disclosure/inspector", "disclosure", { title: pages.en.inspector.open });
export default function Page() {
  return <InspectorView lang="en" />;
}
