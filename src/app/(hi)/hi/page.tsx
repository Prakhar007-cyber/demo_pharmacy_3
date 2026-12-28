import { pageMeta } from "@/lib/site";
import { HomeView } from "@/views/HomeView";

export const metadata = pageMeta("hi", "/", "home");
export default function Page() {
  return <HomeView lang="hi" />;
}
