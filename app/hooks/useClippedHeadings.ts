"use client";

import { useEffect, type RefObject } from "react";
import { showcase } from "@/app/config/motion";
import { useUnit } from "@/app/hooks/useUnit";

export function useClippedHeadings(root: RefObject<HTMLElement | null>, key: unknown) {
  const unit = useUnit();

  useEffect(() => {
    if (!root.current) return;
    const { top, bottom } = showcase.clip;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, boundingClientRect, rootBounds } of entries) {
          const above = boundingClientRect.top < (rootBounds?.top ?? 0);
          (target as HTMLElement).dataset.clip = isIntersecting ? "in" : above ? "above" : "below";
        }
      },
      { rootMargin: `-${Math.round(top * 16 * unit)}px 0px -${bottom}% 0px` },
    );
    root.current.querySelectorAll("[data-heading] .showcase-line").forEach((line) => observer.observe(line));
    return () => observer.disconnect();
  }, [root, key, unit]);
}
