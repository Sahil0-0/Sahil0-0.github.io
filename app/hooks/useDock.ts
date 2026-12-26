"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

export function useDock() {
  const start = useRef<HTMLSpanElement>(null);
  const header = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const follow = () => {
      if (!start.current || !header.current) return;
      const dock = parseFloat(getComputedStyle(header.current).top);
      const left = start.current.getBoundingClientRect().top - dock;
      const amount = Math.min(1, Math.max(0, window.scrollY / Math.max(1, left + window.scrollY)));
      header.current.style.setProperty("--dock", String(reduce ? Math.floor(amount) : amount));
    };
    follow();
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
    };
  }, [reduce]);

  return { start, header };
}
