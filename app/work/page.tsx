import type { Metadata } from "next";
import { site } from "@/app/config/site";
import { WorkView } from "@/app/view/WorkView";

export const metadata: Metadata = {
  title: `${site.nav.work} · ${site.wordmark}`,
};

export default function Work() {
  return <WorkView />;
}
