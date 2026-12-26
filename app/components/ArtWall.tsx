"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { artworks, wall } from "@/app/config/art";
import { site } from "@/app/config/site";
import { coast, throwSpeed, type Mark } from "@/app/lib/glide";

type Layout = { scale: number; top: number; copies: number };

export function ArtWall() {
  const view = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    const node = view.current;
    if (!node) return;
    const observer = new ResizeObserver(() => {
      const scale = Math.min(node.offsetHeight - wall.margin, wall.tallest) / wall.height;
      if (scale <= 0) return;
      setLayout({
        scale,
        top: (node.offsetHeight - wall.height * scale) / 2,
        copies: Math.ceil(node.offsetWidth / (wall.width * scale)) + 1,
      });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = view.current;
    if (!node || !layout) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tile = wall.width * layout.scale;
    let raf = 0;
    let last = 0;
    let x = 0;
    let speed = 0;
    let thrown = 0;
    let trail: Mark[] | null = null;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const seconds = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const paused = still.matches || trail !== null || node.querySelector("[data-art]:hover") !== null;
      speed += ((paused ? 0 : wall.drift) - speed) * (1 - Math.exp(-seconds * 6));
      const { by, speed: left } = coast(thrown, seconds);
      thrown = left;
      x = (((x + speed * seconds - by) % tile) + tile) % tile;
      if (strip.current) strip.current.style.transform = `translateX(${-x}px)`;
    };
    const press = (event: PointerEvent) => {
      if (event.button !== 0) return;
      thrown = 0;
      trail = [{ x: event.clientX, y: event.clientY, at: event.timeStamp }];
      node.setPointerCapture(event.pointerId);
    };
    const drag = (event: PointerEvent) => {
      if (!trail) return;
      x -= event.clientX - trail[trail.length - 1].x;
      trail.push({ x: event.clientX, y: event.clientY, at: event.timeStamp });
    };
    const drop = (event: PointerEvent) => {
      if (trail && !still.matches) thrown = throwSpeed(trail, event.timeStamp).x;
      trail = null;
    };
    const wheel = (event: WheelEvent) => {
      thrown = 0;
      x += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    };

    raf = requestAnimationFrame(frame);
    node.addEventListener("pointerdown", press);
    node.addEventListener("pointermove", drag);
    node.addEventListener("pointerup", drop);
    node.addEventListener("pointercancel", drop);
    node.addEventListener("wheel", wheel, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      node.removeEventListener("pointerdown", press);
      node.removeEventListener("pointermove", drag);
      node.removeEventListener("pointerup", drop);
      node.removeEventListener("pointercancel", drop);
      node.removeEventListener("wheel", wheel);
    };
  }, [layout]);

  return (
    <section ref={view} aria-label={site.work.gallery} className="art-wall fixed inset-y-0 right-sidebar left-0 overflow-hidden">
      <h1 className="sr-only">{site.nav.art}</h1>
      <div ref={strip} className="art-strip">
        {layout &&
          Array.from({ length: layout.copies }, (_, copy) =>
            artworks.map((art, index) => (
              <Image
                key={`${copy}-${art.name}`}
                data-art
                src={`/art/${art.name}.jpg`}
                alt={copy === 0 ? art.alt : ""}
                width={art.width}
                height={art.height}
                loading="eager"
                draggable={false}
                style={{
                  "--order": index,
                  left: (art.x + copy * wall.width) * layout.scale,
                  top: layout.top + art.y * layout.scale,
                  width: art.width * layout.scale,
                  height: art.height * layout.scale,
                } as React.CSSProperties}
              />
            )),
          )}
      </div>
    </section>
  );
}
