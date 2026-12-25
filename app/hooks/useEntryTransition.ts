"use client";

import { useReducedMotion, type Transition } from "motion/react";
import { useCallback, useContext } from "react";
import { InSwarmContent, swarmEntry } from "@/app/components/SwarmContent";
import { ease, entry } from "@/app/config/motion";

export function useEntryTransition() {
  const reduce = useReducedMotion();
  const inSwarmContent = useContext(InSwarmContent);
  return useCallback(
    (delay: number, duration: number = entry.duration): Transition => {
      if (reduce) return { duration: entry.reducedDuration, ease: ease.out, filter: { duration: 0 } };
      if (inSwarmContent && swarmEntry.running) return { duration: 0 };
      return { duration, ease: ease.out, delay };
    },
    [reduce, inSwarmContent],
  );
}
