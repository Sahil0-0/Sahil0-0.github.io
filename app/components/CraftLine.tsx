"use client";

import { animate, motion, motionValue, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { CraftName, LinePart } from "@/app/config/about";
import { craft } from "@/app/config/motion";

type Values = { opened: MotionValue<number>; morph: MotionValue<number>; lit: MotionValue<number> };

const gap = 22;
const widths: Record<CraftName, [number, number]> = { code: [48, 100], design: [72, 72], art: [38, 104] };

const mix = (from: number, to: number, at: number) => from + (to - from) * at;
const grown = (opened: number) => Math.max((opened - 0.15) / 0.85, 0);

function Prompt({ morph }: { morph: MotionValue<number> }) {
  const width = useTransform(morph, (at) => 44 * at);
  return (
    <>
      <path d="M0 0H20L48 36L20 72H0L28 36Z" />
      <motion.rect x={56} y={56} height={16} style={{ width }} />
    </>
  );
}

function Tiles({ morph }: { morph: MotionValue<number> }) {
  const size = useTransform(morph, (at) => mix(36.5, 30, at));
  const far = useTransform(morph, (at) => mix(36, 42, at));
  const round = useTransform(morph, (at) => 15 * at);
  return (
    <>
      <motion.rect style={{ width: size, height: size }} />
      <motion.rect style={{ x: far, width: size, height: size, rx: round }} />
      <motion.rect style={{ y: far, width: size, height: size }} />
      <motion.rect style={{ x: far, y: far, width: size, height: size }} />
    </>
  );
}

function Scribble({ morph }: { morph: MotionValue<number> }) {
  const length = useTransform(morph, (at) => mix(0.001, 1, at));
  const stroke = useTransform(morph, (at) => mix(38, 16, at));
  const x = useTransform(morph, (at) => mix(9, 0, at));
  return (
    <motion.g style={{ x }}>
      <motion.path
        d="M10 46C22 0 44 4 48 36S76 72 95 20"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ pathLength: length, strokeWidth: stroke }}
      />
    </motion.g>
  );
}

const glyphs = { code: Prompt, design: Tiles, art: Scribble };

function play(values: Record<CraftName, Values>, queue: CraftName[], after: number) {
  queue.forEach((name, index) => {
    const { opened, morph, lit } = values[name];
    const delay = after + index * craft.step;
    morph.jump(0);
    animate(opened, [0, 1, 1, 0], { delay, duration: craft.step * 3, times: [0, 1 / 3, 2 / 3, 1], ease: craft.ease });
    animate(morph, 1, { delay: delay + craft.step, duration: craft.step, ease: craft.ease });
    animate(lit, 1, { delay, duration: craft.step, ease: craft.ease });
  });
}

function Craft({
  name,
  values,
  onEnter,
  onLeave,
}: {
  name: CraftName;
  values: Values;
  onEnter: () => void;
  onLeave: (event: PointerEvent) => void;
}) {
  const { opened, morph, lit } = values;
  const [first, second] = widths[name];
  const width = useTransform([opened, morph], ([open, at]: number[]) => `${(((mix(first, second, at) + gap) * open) / 100).toFixed(4)}em`);
  const scale = useTransform(opened, grown);
  const opacity = useTransform(opened, (open) => Math.min(Math.max((grown(open) - 0.2) / 0.35, 0), 1));
  const color = useTransform(lit, (at) => `color-mix(in srgb, var(--color-ink) ${Math.round(at * 100)}%, var(--color-quiet))`);
  const Glyph = glyphs[name];

  return (
    <motion.span className="motion-reduce:text-ink!" style={{ color }} onPointerEnter={onEnter} onPointerLeave={onLeave}>
      <motion.span aria-hidden className="relative inline-block h-[0.72em] select-none motion-reduce:hidden" style={{ width }}>
        <motion.svg
          viewBox="0 0 100 100"
          fill="currentColor"
          className="absolute top-0 left-0 size-[1em] overflow-visible"
          style={{ scale, opacity, transformOrigin: "0% 36%" }}
        >
          <Glyph morph={morph} />
        </motion.svg>
      </motion.span>
      {name}
    </motion.span>
  );
}

export function CraftLine({ parts, shown, className }: { parts: LinePart[]; shown: boolean; className: string }) {
  const names = parts.flatMap((part) => (typeof part === "string" ? [] : [part.craft]));
  const [values] = useState(
    () => Object.fromEntries(names.map((name) => [name, { opened: motionValue(0), morph: motionValue(0), lit: motionValue(0) }])) as Record<CraftName, Values>,
  );
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const order = names.join();

  useEffect(() => {
    if (!shown || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = Object.values(values);
    all.forEach(({ opened, morph, lit }) => [opened, morph, lit].forEach((value) => value.jump(0)));
    play(values, order.split(",") as CraftName[], craft.after);
    return () => {
      clearTimeout(timer.current);
      all.forEach(({ opened, morph, lit }) => [opened, morph, lit].forEach((value) => value.stop()));
    };
  }, [shown, order, values]);

  const enter = (name: CraftName) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    clearTimeout(timer.current);
    names.forEach((other) => {
      const { opened, morph, lit } = values[other];
      [opened, morph, lit].forEach((value) => value.stop());
      if (other !== name) animate(opened, 0, craft.quick);
    });
    const { opened, morph, lit } = values[name];
    if (opened.get() === 0) morph.jump(0);
    animate(opened, 1, craft.quick);
    animate(morph, 1, { ...craft.quick, delay: craft.quick.duration });
    animate(lit, 1, craft.quick);
  };

  const leave = (name: CraftName, event: PointerEvent) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        animate(values[name].opened, 0, craft.quick);
        play(values, names.filter((other) => other !== name && values[other].lit.get() < 1), craft.resume);
      },
      (event.pointerType === "touch" ? craft.hold : craft.release) * 1000,
    );
  };

  return (
    <p className={className}>
      {parts.map((part, index) =>
        typeof part === "string" ? (
          part
        ) : (
          <Craft
            key={index}
            name={part.craft}
            values={values[part.craft]}
            onEnter={() => enter(part.craft)}
            onLeave={(event) => leave(part.craft, event)}
          />
        ),
      )}
    </p>
  );
}
