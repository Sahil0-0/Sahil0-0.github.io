import type { CSSProperties } from "react";
import {
  MARQUEE_ENTER_EASE,
  MARQUEE_ENTER_S,
  MARQUEE_S,
  MARQUEE_STAGGER_S,
} from "@/app/config/motion";

const REPEATS = 10;
const COPIES = [0, 1];

export default function MarqueeRow({
  text,
  reverse = false,
  index = 0,
}: {
  text: string;
  reverse?: boolean;
  index?: number;
}) {
  return (
    <div className="flex min-h-0 flex-1 items-center overflow-hidden text-watermark">
      <div
        style={{
          animationDuration: `${MARQUEE_ENTER_S}s`,
          animationDelay: `${index * MARQUEE_STAGGER_S}s`,
          animationTimingFunction: MARQUEE_ENTER_EASE,
        }}
        className={`marquee-window shrink-0 overflow-hidden motion-reduce:animate-none ${
          reverse ? "animate-marquee-enter-right" : "animate-marquee-enter-left"
        }`}
      >
        <div
          style={{ "--marquee-duration": `${MARQUEE_S}s` } as CSSProperties}
          className={`flex w-max shrink-0 will-change-transform motion-reduce:animate-none ${
            reverse ? "animate-marquee-right" : "animate-marquee-left"
          }`}
        >
          {COPIES.map((copy) => (
            <p key={copy} className="shrink-0">
              {text.repeat(REPEATS)}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
