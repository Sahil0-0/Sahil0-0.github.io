"use client";

import { motion, useAnimate, useInView } from "motion/react";
import { useContext, useEffect } from "react";
import { InSwarmContent, swarmEntry } from "@/app/components/SwarmContent";
import { entry, entryVariants, navVariants } from "@/app/config/motion";
import { useEntryTransition } from "@/app/hooks/useEntryTransition";

const directions = { below: entryVariants, side: navVariants };

type RevealProps = {
  from?: keyof typeof directions;
  at?: number;
  order?: number;
  lateOrder?: number;
  className?: string;
  children: React.ReactNode;
};

export function Reveal({ from = "below", at = 0, order = 0, lateOrder = 0, className, children }: RevealProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const seen = useInView(scope, { once: true, amount: entry.viewAmount });
  const transition = useEntryTransition();
  const inSwarmContent = useContext(InSwarmContent);

  useEffect(() => {
    if (!seen && !(inSwarmContent && swarmEntry.running)) return;
    const now = performance.now() / 1000;
    const delay = now < at ? at - now + order * entry.stagger : lateOrder * entry.stagger;
    const controls = animate(scope.current, directions[from].shown, transition(delay));
    return () => controls.stop();
  }, [seen, inSwarmContent, from, at, order, lateOrder, animate, scope, transition]);

  return (
    <motion.div ref={scope} className={className} variants={directions[from]} initial="hidden">
      {children}
    </motion.div>
  );
}
