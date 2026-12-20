"use client";

import { type HTMLMotionProps, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { typing } from "@/app/config/motion";
import type { Expandable } from "@/app/config/site";

type Props = Expandable &
  Omit<HTMLMotionProps<"button">, "title" | "children"> & {
    revealSpeed?: number;
    collapseSpeed?: number;
  };

export function ExpandableText({
  title,
  emoji,
  description,
  revealSpeed = typing.reveal,
  collapseSpeed = typing.collapse,
  ...motionProps
}: Props) {
  const id = useId();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const shown = useRef(0);
  const text = ` ${description}`;
  const target = open ? text.length : 0;

  useEffect(() => {
    const from = shown.current;
    const speed = open ? revealSpeed : collapseSpeed;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const steps = reduce ? Infinity : Math.floor((now - start) / speed);
      const next = open ? Math.min(target, from + steps) : Math.max(target, from - steps);
      shown.current = next;
      setCount(next);
      if (next !== target) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [open, target, reduce, revealSpeed, collapseSpeed]);

  return (
    <>
      <motion.button
        {...motionProps}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className="inline-block max-w-full cursor-pointer rounded-chip bg-chip px-chip-x py-chip-y align-baseline leading-chip text-chip-ink transition-[background-color,scale] duration-(--duration-hover) ease-out hover:bg-chip-hover aria-expanded:bg-chip-open focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-safe:active:scale-[0.975] motion-safe:active:duration-(--duration-press)"
      >
        {title}{" "}
        <span aria-hidden className="text-emoji">
          {emoji}
        </span>
      </motion.button>
      <span aria-hidden>
        {text.slice(0, count)}
        {count !== target && !reduce && (
          <span className="-mr-caret inline-block h-caret-h w-caret bg-caret animate-caret" />
        )}
      </span>
      <span id={id} className="sr-only">
        {open && text}
      </span>
    </>
  );
}
