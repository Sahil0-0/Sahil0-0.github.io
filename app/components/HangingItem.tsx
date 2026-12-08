"use client";

import type { RefObject } from "react";
import useThreadRope, { itemTransform } from "@/app/hooks/useThreadRope";
import { FRAME_H, FRAME_W, type ThreadItem } from "@/app/config/thread";

export default function HangingItem({
  item,
  anchorRef,
}: {
  item: ThreadItem;
  anchorRef: RefObject<HTMLElement | null>;
}) {
  const { svgRef, pathRef, itemRef, grabRef } = useThreadRope(anchorRef, item);

  return (
    <svg
      ref={svgRef}
      role="img"
      aria-label={item.label}
      viewBox={`0 0 ${FRAME_W} ${FRAME_H}`}
      className="pointer-events-none absolute left-0 top-0 w-full overflow-visible"
    >
      <path
        ref={pathRef}
        vectorEffect="non-scaling-stroke"
        className="fill-none stroke-rule stroke-1"
      />
      <g ref={itemRef} transform={itemTransform({ x: item.cloudAnchor.x * FRAME_W, y: item.cloudAnchor.y * FRAME_W }, item.tilt)}>
        <image
          ref={grabRef}
          href={item.src}
          x={-item.w / 2}
          y={-item.h / 2}
          width={item.w}
          height={item.h}
          className="pointer-events-auto cursor-grab touch-none active:cursor-grabbing"
        />
        {item.stickers?.map((s) => (
          <image
            key={s.src}
            href={s.src}
            x={(s.x - 0.5) * item.w - (s.size * item.w) / 2}
            y={(s.y - 0.5) * item.h - (s.size * item.w) / 2}
            width={s.size * item.w}
            height={s.size * item.w}
          />
        ))}
      </g>
    </svg>
  );
}
