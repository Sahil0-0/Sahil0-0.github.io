"use client";

import { motion } from "motion/react";
import { drawVariants, timeline } from "@/app/config/motion";
import { useEntryTransition } from "@/app/hooks/useEntryTransition";

export function Divider({ className }: { className: string }) {
  const transition = useEntryTransition();
  return (
    <motion.hr
      className={`origin-left ${className}`}
      variants={drawVariants}
      initial="hidden"
      animate="shown"
      transition={transition(timeline.divider)}
    />
  );
}
