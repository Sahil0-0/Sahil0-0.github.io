"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { navMotion, projectNav } from "@/app/config/motion";
import { useLayoutTick } from "@/app/hooks/useLayoutTick";

const buttonClass =
  "relative flex min-h-11 cursor-pointer items-center rounded-tile text-label font-medium tracking-normal text-quiet transition-colors duration-(--duration-color) ease-entry hover:text-ink active:text-ink active:duration-(--duration-press) aria-pressed:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:min-h-0 lg:before:absolute lg:before:-inset-2";

type EditorialFilterProps = {
  label: string;
  options: string[];
  active: string;
  underlined?: boolean;
  onChange: (option: string) => void;
  stacked?: boolean;
  marks?: Record<string, string>;
  marked?: string | null;
  markLabel?: string;
};

export function EditorialFilter({ label, options, active, underlined = true, onChange, stacked = false, marks, marked = null, markLabel }: EditorialFilterProps) {
  const group = useRef<HTMLDivElement>(null);
  const labels = useRef(new Map<string, HTMLSpanElement>());
  const placed = useRef(false);
  const drawn = useRef(false);
  const tick = useLayoutTick(group);
  const reduce = useReducedMotion();
  const left = useMotionValue(0);
  const right = useMotionValue(0);
  const y = useMotionValue(0);
  const width = useTransform(() => Math.max(0, right.get() - left.get()));

  useEffect(() => {
    const text = labels.current.get(active);
    if (!text) return;
    const start = text.offsetLeft;
    const end = start + text.offsetWidth;
    const first = !placed.current;
    const opening = underlined && !drawn.current;
    placed.current = true;
    drawn.current = underlined;
    if (!underlined) {
      if (first || reduce) {
        left.jump(end);
        right.jump(end);
        return;
      }
      const close = animate(left, right.get(), navMotion.stretch);
      return () => close.stop();
    }
    y.jump(text.offsetTop + text.offsetHeight);
    if (first || reduce) {
      left.jump(start);
      right.jump(end);
      return;
    }
    if (opening) {
      left.jump(start);
      right.jump(start);
    }
    const forward = start > left.get();
    const lead = animate(forward ? right : left, forward ? end : start, navMotion.stretch);
    const trail = animate(forward ? left : right, forward ? start : end, { ...navMotion.stretch, delay: projectNav.trail });
    return () => {
      lead.stop();
      trail.stop();
    };
  }, [active, underlined, tick, reduce, left, right, y]);

  return (
    <div ref={group} role="group" aria-label={label} className={`relative flex ${stacked ? "justify-between" : "gap-3"}`}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === active}
          onClick={() => onChange(option)}
          className={buttonClass}
        >
          <span
            className="relative"
            ref={(node) => {
              if (node) labels.current.set(option, node);
              else labels.current.delete(option);
            }}
          >
            {marks?.[option] && <span className="text-arrow">{marks[option]}</span>}
            {option}
            {stacked && (
              <motion.span
                aria-hidden
                initial={false}
                animate={{ opacity: option === marked ? 1 : 0 }}
                transition={navMotion.fade}
                className="pointer-events-none absolute -top-1 -right-1.5 size-1 rounded-full bg-active"
              />
            )}
            {option === marked && markLabel && <span className="sr-only">, {markLabel}</span>}
          </span>
        </button>
      ))}
      <motion.span
        aria-hidden
        style={{ x: left, y, width }}
        className="pointer-events-none absolute top-0 left-0 h-px bg-ink"
      />
    </div>
  );
}
