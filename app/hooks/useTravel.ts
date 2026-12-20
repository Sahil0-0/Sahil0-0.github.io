"use client";

import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { navMotion } from "@/app/config/motion";

type Travel = {
  target: string | null;
  visible: boolean;
  engaged: boolean;
  measure: (key: string) => number | null;
  tick: number;
};

export function useTravel({ target, visible, engaged, measure, tick }: Travel) {
  const y = useMotionValue(0);
  const opacity = useMotionValue(0);
  const reduce = useReducedMotion();
  const wasEngaged = useRef(false);

  useEffect(() => {
    const jump = !wasEngaged.current || reduce;
    wasEngaged.current = engaged;
    const frame = requestAnimationFrame(() => {
      const position = target === null ? null : measure(target);
      if (position !== null) {
        if (jump) y.jump(position);
        else animate(y, position, navMotion.travel);
      }
      animate(opacity, visible ? 1 : 0, navMotion.fade);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, visible, engaged, measure, tick, reduce, y, opacity]);

  return { y, opacity };
}
