"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { artworks, wall } from "@/app/config/art";
import { site } from "@/app/config/site";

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
    let held: number | null = null;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const seconds = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const paused = still.matches || held !== null || node.querySelector("[data-art]:hover") !== null;
      speed += ((paused ? 0 : wall.drift) - speed) * (1 - Math.exp(-seconds * 6));
      x = (((x + speed * seconds) % tile) + tile) % tile;
      if (strip.current) strip.current.style.transform = `translateX(${-x}px)`;
    };
    const press = (event: PointerEvent) => {
      held = event.clientX;
      node.setPointerCapture(event.pointerId);
    };
    const drag = (event: PointerEvent) => {
      if (held === null) return;
      x -= event.clientX - held;
      held = event.clientX;
    };
    const drop = () => {
      held = null;
    };
    const wheel = (event: WheelEvent) => {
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
