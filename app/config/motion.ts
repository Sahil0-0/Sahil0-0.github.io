import { steps, type TargetAndTransition, type Transition } from "motion/react";

export const TAB_SLIDE_S = 0.45;
export const TAB_SLIDE_EASE = [0.65, 0, 0.35, 1] as const;

export const FACE_TILT_DEG = 10;
export const FACE_HOLD_S = 1.3;
export const FACE_WOBBLE: TargetAndTransition = {
  rotate: [-FACE_TILT_DEG, FACE_TILT_DEG, -FACE_TILT_DEG],
  transition: {
    duration: FACE_HOLD_S * 2,
    ease: steps(1),
    repeat: Infinity,
    delay: TAB_SLIDE_S,
  },
};
export const FACE_REST: TargetAndTransition = {
  rotate: 0,
  transition: { duration: 0 },
};

export const SPIDER_STEP_S = 0.14;
export const SPIDER_SWING_STEP_S = 0.1;
export const SPIDER_RETRACT_STEPS = 10;
export const SPIDER_RETRACT_S = SPIDER_STEP_S * SPIDER_RETRACT_STEPS;
export const SPIDER_DROP_S = 0.8;
export const SPIDER_DROP_TILT_DEG = 18;
export const SPIDER_DROP_SPRING: Transition = { type: "spring", stiffness: 200, damping: 16 };
export const SPIDER_DROP_TILT_SPRING: Transition = { type: "spring", stiffness: 140, damping: 6 };
export const SPIDER_HIDDEN_Y = "-80%";
export const SPIDER_PIVOT = { originX: 0.5, originY: 0.05 } as const;
export const SPIDER_DROP: TargetAndTransition = {
  y: "0%",
  rotate: [SPIDER_DROP_TILT_DEG, 0],
  transition: { y: SPIDER_DROP_SPRING, rotate: SPIDER_DROP_TILT_SPRING },
};
export const SPIDER_SWING: TargetAndTransition = {
  rotate: [-18, -12, -6, 0, 6, 12, 18, 12, 6, 0, -6, -12],
  transition: {
    duration: SPIDER_SWING_STEP_S * 12,
    ease: steps(1),
    repeat: Infinity,
    delay: SPIDER_DROP_S,
  },
};
export const SPIDER_STILL: TargetAndTransition = {
  rotate: 0,
  transition: { duration: 0 },
};
export const SPIDER_HIDDEN: TargetAndTransition = {
  y: SPIDER_HIDDEN_Y,
  rotate: 0,
  transition: { duration: 0 },
};
export const SPIDER_RETRACT: TargetAndTransition = {
  y: SPIDER_HIDDEN_Y,
  rotate: 0,
  transition: {
    y: { duration: SPIDER_RETRACT_S, ease: steps(SPIDER_RETRACT_STEPS) },
    rotate: { duration: 0 },
  },
};
export const SPIDER_REST: TargetAndTransition = {
  y: "0%",
  rotate: 0,
  transition: { duration: 0 },
};

export const JOYSTICK_TILT_DEG = 22;
export const JOYSTICK_PIVOT = { originX: 0.5, originY: 0.825 } as const;
export const JOYSTICK_SPRING: Transition = { type: "spring", stiffness: 170, damping: 14, mass: 0.8 };
export const JOYSTICK_REDUCED: Transition = { duration: 0 };

export const DOWNLOAD_HOLD_S = 0.8;
export const DOWNLOAD_BOB: TargetAndTransition = {
  y: ["-22%", "22%", "-22%"],
  transition: {
    duration: DOWNLOAD_HOLD_S * 2,
    ease: steps(1),
    repeat: Infinity,
    delay: TAB_SLIDE_S,
  },
};

export const MARQUEE_S = 60;

export const MARQUEE_ENTER_S = 2.2;
export const MARQUEE_ENTER_EASE = "cubic-bezier(0.2, 1, 0.3, 1)";
export const MARQUEE_STAGGER_S = 0.18;

export const LOADER_HOLD_MS = 5000;
export const LOADER_EXIT: Transition = { duration: 0.6, ease: TAB_SLIDE_EASE };
export const LOADER_EXIT_REDUCED: Transition = { duration: 0 };

export const CLOUD_FLOAT_ANIMATE: TargetAndTransition = {
  x: ["0%", "2.5%", "-1.5%", "1%", "-2.5%", "0%"],
  y: ["0%", "-2.5%", "1%", "-3%", "-0.5%", "0%"],
  transition: {
    x: { duration: 9, ease: "easeInOut", repeat: Infinity },
    y: { duration: 6.5, ease: "easeInOut", repeat: Infinity },
  },
};

export const ROPE_DROOP = 0.35;
export const ROPE_ENTRY = 0.4;
export const ROPE_FLOOR_GAP = 4;
export const ROPE_EASE = 0.12;
export const ROPE_SAMPLES = 16;
export const ROPE_TOUCH_RADIUS = 7;
export const ROPE_PULL = 0.25;
export const ROPE_PULL_MAX = 4;

export const FLOAT_ANIMATE: TargetAndTransition = {
  y: ["0%", "-3.5%", "0%"],
  rotate: [-1.2, 1.2, -1.2],
  transition: {
    y: { duration: 3.2, ease: "easeInOut", repeat: Infinity },
    rotate: { duration: 4.6, ease: "easeInOut", repeat: Infinity },
  },
};