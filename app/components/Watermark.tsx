import type { CSSProperties } from "react";
import MarqueeRow from "@/app/components/MarqueeRow";

const ROWS = 8;

export default function Watermark() {
  return (
    <div
      aria-hidden
      style={{ "--watermark-rows": ROWS } as CSSProperties}
      className="absolute inset-0 flex select-none flex-col overflow-hidden whitespace-nowrap font-display leading-none text-wash [container-type:size]"
    >
      {Array.from({ length: ROWS }, (_, row) => (
        <MarqueeRow key={row} index={row} text="POLYMATH" reverse={row % 2 === 1} />
      ))}
    </div>
  );
}
