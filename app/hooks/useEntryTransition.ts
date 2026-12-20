"use client";

import { useReducedMotion, type Transition } from "motion/react";
import { useCallback } from "react";
import { ease, entry } from "@/app/config/motion";

export function useEntryTransition() {
  const reduce = useReducedMotion();
  return useCallback(
    (delay: number, duration: number = entry.duration): Transition =>
      reduce
        ? { duration: entry.reducedDuration, ease: ease.out, filter: { duration: 0 } }
        : { duration, ease: ease.out, delay },
    [reduce],
  );
}
