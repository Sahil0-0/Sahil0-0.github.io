"use client";

import { motion, type MotionValue } from "motion/react";
import { useId } from "react";
import { projectNav } from "@/app/config/motion";
import { useUnit } from "@/app/hooks/useUnit";

export const railClass = "relative flex flex-col gap-1 pl-4";

const notchClass = "pointer-events-none absolute top-0 left-px w-1 -translate-y-1/2";

type Gap = { y: MotionValue<number>; opacity: MotionValue<number> };

export function Rail({ hoverGap, selectGap }: { hoverGap: Gap; selectGap: Gap }) {
  const aperture = projectNav.aperture * useUnit();
  const mask = `rail-${useId().replace(/[^\w-]/g, "")}`;

  return (
    <>
      <svg aria-hidden className="pointer-events-none absolute inset-y-0 left-0 h-full w-0.5 overflow-hidden">
        <defs>
          <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect width="100%" height="100%" fill="white" />
            <motion.rect width="100%" y={-aperture / 2} height={aperture} fill="black" style={hoverGap} />
            <motion.rect width="100%" y={-aperture / 2} height={aperture} fill="black" style={selectGap} />
          </mask>
        </defs>
        <rect width={projectNav.rail} height="100%" fill="var(--color-rule)" mask={`url(#${mask})`} />
      </svg>
      <motion.span aria-hidden style={{ ...hoverGap, height: projectNav.rail }} className={`${notchClass} bg-ink`} />
      <motion.span aria-hidden style={{ ...selectGap, height: projectNav.rail }} className={`${notchClass} bg-active`} />
    </>
  );
}
