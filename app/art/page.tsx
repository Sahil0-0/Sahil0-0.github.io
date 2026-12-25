import type { Metadata } from "next";
import { ArtWall } from "@/app/components/ArtWall";
import { site } from "@/app/config/site";

export const metadata: Metadata = {
  title: `${site.nav.art} · ${site.wordmark}`,
};

export default function Art() {
  return <ArtWall />;
}
