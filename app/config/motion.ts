import type { Variants } from "motion/react";

export const ease = {
  out: [0.22, 1, 0.36, 1],
  wave: "easeInOut",
  hinge: [0.65, 0, 0.35, 1],
} as const;

export const entry = {
  duration: 0.6,
  reducedDuration: 0.2,
  rise: 8,
  blur: 4,
  wordStagger: 0.012,
  stagger: 0.06,
  columns: 3,
  viewAmount: 0.2,
};

export const timeline = {
  greeting: 0,
  intro: 0.12,
  wave: 0.5,
  divider: 0.6,
  label: 0.7,
  cards: 0.76,
  emphasis: 0.9,
  emphasisStep: 0.15,
  emphasisDuration: 0.3,
};

export const typewriter = {
  type: 0.07,
  erase: 0.035,
  hold: 1.6,
  gap: 0.35,
};

export const typing = {
  reveal: 18,
  collapse: 8,
};

export const nav = {
  at: 0.05,
  release: 0.12,
  shift: -8,
};

export const projectNav = {
  travel: 0.32,
  fade: 0.18,
  reflow: 0.35,
  push: 0.39,
  stretch: 0.32,
  trail: 0.045,
  isolated: 0.3,
  isolate: 0.22,
  expand: 0.35,
  collapse: 0.3,
  reveal: 0.25,
  rise: 4,
  aperture: 28,
  rail: 1.5,
  contactGap: 8,
  contactEdge: 4,
};

export const navMotion = {
  travel: { type: "spring", bounce: 0, visualDuration: projectNav.travel },
  fade: { duration: projectNav.fade, ease: ease.out },
  isolate: { duration: projectNav.isolate, ease: ease.out },
  reveal: { duration: projectNav.reveal, ease: ease.out },
  reflow: { duration: projectNav.reflow, ease: ease.out },
  push: { duration: projectNav.push, ease: ease.out },
  stretch: { duration: projectNav.stretch, ease: ease.out },
} as const;

export const ticket = {
  hinge: 0.52,
  perspective: 280,
  lift: -8,
  scale: 0.84,
  domainFrom: 4,
  tear: {
    duration: 0.32,
    times: [0, 0.065 / 0.32, 0.23 / 0.32, 1],
    x: [0, 2, 17, 20],
    y: [0, 0, 7, 9],
    rotate: [0, 7, 18, 14],
    ease: [
      [0.45, 0, 0.55, 1],
      [0.7, 0, 0.2, 1],
      [0.22, 1, 0.36, 1],
    ],
  },
  release: { visualDuration: 0.25, momentum: 0.015, push: 4 },
  hold: 0.16,
  intro: 2,
  shown: 5,
  dissolveAt: 0.48,
  drag: { x: 0.72, y: 0.65, maxX: 24, minY: -6, maxY: 16, rotate: 18, click: 5, tearX: 20, tearY: 26, back: 0.2 },
  dissolve: 1.1,
  settle: 0.06,
  failed: 1.5,
  grain: {
    cell: 2,
    shed: 0.22,
    size: [0.8, 1.4],
    life: [0.35, 0.55],
    sweep: 0.7,
    noise: 0.3,
  },
  drift: {
    angle: -60,
    spread: 0.6,
    distance: 14,
  },
};

export const passMotion = {
  reset: 1.5,
};

export const wave = {
  rotate: [null, 14, -8, 14, -4, 10, 0],
  duration: 1.6,
};

export const entryVariants: Variants = {
  hidden: { opacity: 0, y: entry.rise, filter: `blur(${entry.blur}px)` },
  shown: { opacity: 1, y: 0, filter: "blur(0px)" },
};

export const navVariants: Variants = {
  hidden: { opacity: 0, x: nav.shift, filter: `blur(${entry.blur}px)` },
  shown: { opacity: 1, x: 0, filter: "blur(0px)" },
};

export const drawVariants: Variants = {
  hidden: { opacity: 0, scaleX: 0 },
  shown: { opacity: 1, scaleX: 1 },
};

export const emphasisColor = {
  from: "var(--color-body)",
  to: "var(--color-chip-ink)",
};
