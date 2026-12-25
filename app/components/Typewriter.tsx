"use client";

import { useReducedMotion } from "motion/react";
import { useContext, useEffect, useState } from "react";
import { InSwarmContent, swarmEntry } from "@/app/components/SwarmContent";
import { typewriter } from "@/app/config/motion";

type TypewriterProps = {
  words: string[];
  className?: string;
};

export function Typewriter({ words, className = "" }: TypewriterProps) {
  const reduce = useReducedMotion();
  const inSwarmContent = useContext(InSwarmContent);
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(() => (inSwarmContent && swarmEntry.running ? words[0].length : 0));
  const [waited, setWaited] = useState(0);
  const [erasing, setErasing] = useState(false);
  const word = words[index];
  const full = count === word.length;

  useEffect(() => {
    if (reduce) return;
    if (inSwarmContent && swarmEntry.running) {
      const hold = setTimeout(() => setWaited((current) => current + 1), typewriter.hold * 1000);
      return () => clearTimeout(hold);
    }
    const wait = erasing
      ? count === 0
        ? typewriter.gap
        : typewriter.erase
      : full
        ? typewriter.hold
        : typewriter.type;
    const timer = setTimeout(() => {
      if (erasing && count === 0) {
        setErasing(false);
        setIndex((current) => (current + 1) % words.length);
      } else if (erasing) {
        setCount((current) => current - 1);
      } else if (full) {
        setErasing(true);
      } else {
        setCount((current) => current + 1);
      }
    }, wait * 1000);
    return () => clearTimeout(timer);
  }, [reduce, inSwarmContent, waited, erasing, count, full, words.length]);

  if (reduce) return <p className={className}>{words.join(", ")}</p>;

  return (
    <p className={className}>
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden>
        {word.slice(0, count)}
        <span
          className={`ml-px inline-block h-caret-h w-caret translate-y-[0.1em] bg-caret ${full || count === 0 ? "animate-caret" : ""}`}
        />
      </span>
    </p>
  );
}
