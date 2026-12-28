import { pageMeta } from "@/lib/site";
import { PostersView } from "@/views/OtherViews";

export const metadata = pageMeta("en", "/posters", "posters", { index: false });
export default function Page() {
  return <PostersView lang="en" />;
}
