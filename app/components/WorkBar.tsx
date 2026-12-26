"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import { Icon } from "@/app/components/Icon";
import { controlClass, focusClass, pageClass, pressClass } from "@/app/config/controlStyle";
import { navMotion } from "@/app/config/motion";
import { site } from "@/app/config/site";

export type WorkMode = "docs" | "canvas";

const modes: WorkMode[] = ["docs", "canvas"];

type WorkBarProps = {
  onBack: () => void;
  mode: WorkMode;
  both: boolean;
  onMode: (mode: WorkMode) => void;
};

export function WorkBar({ onBack, mode, both, onMode }: WorkBarProps) {
  const reduce = useReducedMotion();
  const thumb = useId();
  const shade = mode === "docs" ? "bg-linear-to-b from-canvas from-85% to-transparent" : "";

  return (
    <div className={`pointer-events-none fixed top-0 right-sidebar left-0 z-10 px-gutter-lg pt-10 pb-8 ${shade}`}>
      <div className={`flex items-center justify-between *:pointer-events-auto ${pageClass}`}>
        <button type="button" onClick={onBack} className={`flex h-10 items-center gap-3 rounded-tile text-base text-quiet hover:text-ink ${focusClass} ${pressClass}`}>
          <Icon name="back" className="size-4" />
          {site.work.back}
        </button>
        {both && (
          <div role="group" aria-label={site.work.view} className={`p-1 ${controlClass}`}>
            {modes.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={item === mode}
                onClick={() => onMode(item)}
                className={`relative h-8 rounded-full px-4 text-quiet hover:text-ink aria-pressed:text-ink ${focusClass} ${pressClass}`}
              >
                {item === mode && (
                  <motion.span
                    aria-hidden
                    layoutId={thumb}
                    transition={reduce ? { duration: 0 } : navMotion.travel}
                    className="absolute inset-0 rounded-full bg-chip"
                  />
                )}
                <span className="relative">{site.work[item]}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
