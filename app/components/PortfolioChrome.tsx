"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function PortfolioChrome() {
  if (usePathname() === "/") return null;
  return (
    <>
      <Sidebar />
      <TopBar />
    </>
  );
}
