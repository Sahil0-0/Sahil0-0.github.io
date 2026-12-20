"use client";

import { motion, useAnimate, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { ease, entryVariants, timeline, wave } from "@/app/config/motion";
import { greetingLink, navKey } from "@/app/config/navigation";
import { useEntryTransition } from "@/app/hooks/useEntryTransition";
import { useNavState } from "@/app/hooks/useNavState";

export function Greeting({ text, emoji }: { text: string; emoji: string }) {
  const [scope, animate] = useAnimate<HTMLSpanElement>();
  const reduce = useReducedMotion();
  const transition = useEntryTransition();
  const { hovered, hover } = useNavState();
  const target = greetingLink ? navKey(greetingLink) : null;

  useEffect(() => {
    if (reduce) return;
    const controls = animate(
      scope.current,
      { rotate: wave.rotate },
      { duration: wave.duration, ease: ease.wave, delay: timeline.wave },
    );
    return () => controls.stop();
  }, [animate, scope, reduce]);

  useEffect(() => {
    if (reduce || !target || hovered !== target) return;
    animate(scope.current, { rotate: wave.rotate }, { duration: wave.duration, ease: ease.wave });
  }, [hovered, target, animate, scope, reduce]);

  return (
    <motion.p
      className="text-lead text-quiet"
      variants={entryVariants}
      initial="hidden"
      animate="shown"
      transition={transition(timeline.greeting)}
    >
      {text}{" "}
      <span
        ref={scope}
        className="inline-block origin-wave"
        onPointerEnter={(event) => event.pointerType === "mouse" && hover(target)}
        onPointerLeave={() => hover(null)}
      >
        {emoji}
      </span>
    </motion.p>
  );
}
