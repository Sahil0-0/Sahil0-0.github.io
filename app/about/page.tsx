import type { Metadata } from "next";
import { AboutView } from "@/app/view/AboutView";
import { about } from "@/app/config/about";
import { site } from "@/app/config/site";

export const metadata: Metadata = {
  title: `${about.label} · ${site.wordmark}`,
};

export default function About() {
  return <AboutView />;
}
