"use client";

import { useState } from "react";
import { face } from "@/app/config/logo";

function Face({ plays }: { plays: number }) {
  const { star } = face;
  return (
    <svg viewBox={face.viewBox} fill="currentColor" className="logo-face">
      <path d={face.brackets} />
      <g key={plays} data-replay={plays > 0 || undefined} fill="none" stroke="currentColor" strokeWidth={face.weight}>
        <g transform={`translate(${star.x} ${star.y})`}>
          <g className="logo-star">
            {star.angles.map((angle) => (
              <path key={angle} d={star.spoke} className="logo-spoke" style={{ transform: `rotate(${angle}deg)` }} />
            ))}
          </g>
        </g>
        <path d={face.eye + face.mouth} />
      </g>
    </svg>
  );
}

export function LogoTitle({ text }: { text: string }) {
  const [plays, setPlays] = useState(0);

  return (
    <span className="pointer-events-auto block w-fit" onPointerEnter={(event) => event.pointerType === "mouse" && setPlays(plays + 1)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="logo-title">
        <Face plays={plays} />
        <span>
          {[...text].map((letter, index) => (
            <span key={index} className="logo-letter" style={{ "--order": index } as React.CSSProperties}>
              {letter}
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}
