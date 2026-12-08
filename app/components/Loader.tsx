/* eslint-disable @next/next/no-img-element */
"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  FLOAT_ANIMATE,
  LOADER_EXIT,
  LOADER_EXIT_REDUCED,
} from "@/app/config/motion";

export default function Loader() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-canvas"
      exit={{ opacity: 0, transition: reduceMotion ? LOADER_EXIT_REDUCED : LOADER_EXIT }}
    >
      <motion.div
        className="relative aspect-[528/562] w-loader overflow-hidden"
        animate={reduceMotion ? undefined : FLOAT_ANIMATE}
      >
        <img
          alt=""
          aria-hidden
          fetchPriority="high"
          src="/landing/cloud-portrait.png"
          className="absolute left-[-3.2%] top-[-6.81%] h-[110.04%] w-[175.48%] max-w-none"
        />
      </motion.div>
    </motion.div>
  );
}
