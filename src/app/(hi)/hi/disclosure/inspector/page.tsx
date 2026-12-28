import { pages } from "@/lib/i18n/pages";
import { pageMeta } from "@/lib/site";
import { InspectorView } from "@/views/InspectorView";

export const metadata = pageMeta("hi", "/disclosure/inspector", "disclosure", { title: pages.hi.inspector.open });
export default function Page() {
  return <InspectorView lang="hi" />;
}
