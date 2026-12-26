"use client";

import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";

export function SkipLink() {
  if (usePathname() === "/") return null;

  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById("content")?.focus();
  };

  return (
    <a
      href="#content"
      onClick={skip}
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-tile focus:bg-wash focus:px-3 focus:py-2 focus:text-ink"
    >
      Skip to content
    </a>
  );
}
