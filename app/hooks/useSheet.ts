"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { sheet } from "@/app/config/motion";

export const partId = (key: string) => `part-${key}`;

const partOf = (key: string) => document.getElementById(partId(key));

function startsOf(keys: string[]) {
  const end = document.documentElement.scrollHeight - window.innerHeight;
  const line = window.innerHeight * sheet.line;
  const dwell = Math.min(sheet.dwell, end / keys.length);
  const starts = keys.map((key) => (partOf(key)?.getBoundingClientRect().top ?? 0) + window.scrollY - line);
  let next = end;
  for (let index = keys.length - 1; index > 0; index--) {
    starts[index] = Math.min(starts[index], next - dwell);
    next = starts[index];
  }
  starts[0] = 0;
  return starts;
}

function scrollToPart(keys: string[], key: string, smooth: boolean) {
  const behavior = smooth ? "smooth" : "auto";
  const index = keys.indexOf(key);
  const part = partOf(key);
  if (index < 1 || !part) {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const starts = startsOf(keys);
  const rest = part.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(part).scrollMarginTop);
  const last = (starts[index + 1] ?? Infinity) - 1;
  window.scrollTo({ top: Math.ceil(Math.max(starts[index], Math.min(rest, last))), behavior });
}

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useSheet(keys: string[], target: string) {
  const [seen, setSeen] = useState(target);
  const [aim, setAim] = useState<string | null>(target);
  const [asked, setAsked] = useState(target);
  const placed = useRef(false);
  const list = keys.join(" ");

  if (asked !== target) {
    setAsked(target);
    setAim(target);
    setSeen(target);
  }

  useLayoutEffect(() => {
    scrollToPart(list.split(" "), target, placed.current && !calm());
    placed.current = true;
  }, [target, list]);

  useEffect(() => {
    const parts = list.split(" ");
    const follow = () => {
      if (aim) return;
      const starts = startsOf(parts);
      setSeen(parts.findLast((_, index) => window.scrollY >= starts[index]) ?? parts[0]);
    };
    const free = () => setAim(null);
    const takeovers = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
    window.addEventListener("scroll", follow, { passive: true });
    takeovers.forEach((type) => window.addEventListener(type, free, { passive: true }));
    return () => {
      window.removeEventListener("scroll", follow);
      takeovers.forEach((type) => window.removeEventListener(type, free));
    };
  }, [list, aim]);

  const reach = (key: string) => {
    setAim(key);
    setSeen(key);
    scrollToPart(keys, key, !calm());
  };

  return { active: aim ?? seen, reach };
}
