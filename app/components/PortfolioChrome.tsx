"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function PortfolioChrome() {
  if (usePathname() === "/") return null;
  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-tile focus:bg-wash focus:px-3 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <Sidebar />
      <TopBar />
    </>
  );
}
