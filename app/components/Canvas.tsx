"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Drawing } from "@/app/components/Drawing";
import { frames as boards, starterFrames, type Frame } from "@/app/config/canvas";
import { controlClass, focusClass, pageClass, pressClass } from "@/app/config/controlStyle";
import type { Project } from "@/app/config/projects";
import { site } from "@/app/config/site";
import { docFor, kindsOf, lineFor } from "@/app/lib/work";

const zoomRange = [0.15, 3];
const zoomStep = 1.25;
const inset = { side: 3, top: 8.5, bottom: 7 };
const grid = { size: 32, from: 16, to: 40 };

const zoomClass = `h-8 min-w-8 rounded-full text-quiet hover:text-ink ${focusClass} ${pressClass}`;

function Note({ project, slug, onRead }: { project: Project; slug: string | null; onRead: (key: string) => void }) {
  const chapter = docFor(project).chapters?.find((item) => item.slug === slug);
  return (
    <div className="canvas-note">
      <p className="text-quiet">{chapter ? project.title : kindsOf(project).join(" · ")}</p>
      <h2>{chapter?.title ?? project.title}</h2>
      <p>{chapter?.line ?? (docFor(project).line ? lineFor(project) : site.work.notes)}</p>
      {chapter && (
        <a
          href={`#${project.slug}-${chapter.slug}`}
          onClick={() => onRead(`${project.slug}-${chapter.slug}`)}
          className="mt-6 inline-block text-quiet underline decoration-dotted underline-offset-8 hover:text-ink"
        >
          {site.work.open}
        </a>
      )}
    </div>
  );
}

function FrameBody({ frame, project, onRead }: { frame: Frame; project: Project; onRead: (key: string) => void }) {
  if ("image" in frame) return <Image src={frame.image} alt="" width={frame.width} height={frame.height} draggable={false} />;
  if ("note" in frame) return <Note project={project} slug={frame.note} onRead={onRead} />;
  if ("drawing" in frame) return <Drawing name={frame.drawing} />;
  return <p className="canvas-blank">{site.work.blank}</p>;
}

type CanvasProps = { project: Project; onRead: (key: string) => void };

export function Canvas({ project, onRead }: CanvasProps) {
  const board = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const camera = useRef({ x: 0, y: 0, zoom: 1 });
  const grab = useRef<{ index: number | null; x: number; y: number } | null>(null);
  const [frames, setFrames] = useState(boards[project.slug] ?? starterFrames);
  const [stack, setStack] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);

  const paint = useCallback(() => {
    const { x, y, zoom } = camera.current;
    if (!board.current || !world.current) return;
    world.current.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
    world.current.style.setProperty("--zoom", String(zoom));
    let gap = grid.size * zoom;
    while (gap < grid.from) gap *= 2;
    while (gap > grid.to) gap /= 2;
    board.current.style.backgroundSize = `${gap}px ${gap}px`;
    board.current.style.backgroundPosition = `${x}px ${y}px`;
    setZoom(zoom);
  }, []);

  const scale = useCallback(
    (amount: number, x: number, y: number) => {
      const from = camera.current;
      const zoom = Math.min(zoomRange[1], Math.max(zoomRange[0], from.zoom * amount));
      const ratio = zoom / from.zoom;
      camera.current = { x: x - (x - from.x) * ratio, y: y - (y - from.y) * ratio, zoom };
      paint();
    },
    [paint],
  );

  const fit = useCallback(
    (items: Frame[]) => {
      if (!board.current) return;
      const { offsetWidth, offsetHeight } = board.current;
      const left = Math.min(...items.map((item) => item.x));
      const top = Math.min(...items.map((item) => item.y));
      const right = Math.max(...items.map((item) => item.x + item.width));
      const bottom = Math.max(...items.map((item) => item.y + item.height));
      const unit = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const width = offsetWidth - 2 * inset.side * unit;
      const height = offsetHeight - (inset.top + inset.bottom) * unit;
      const zoom = Math.min(width / (right - left), height / (bottom - top), 1);
      camera.current = {
        x: (offsetWidth - (left + right) * zoom) / 2,
        y: inset.top * unit + (height - (top + bottom) * zoom) / 2,
        zoom,
      };
      paint();
    },
    [paint],
  );

  useEffect(() => {
    const node = board.current;
    if (!node) return;
    const start = boards[project.slug] ?? starterFrames;
    const observer = new ResizeObserver(() => fit(start));
    observer.observe(node);
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      if (event.ctrlKey || event.metaKey) {
        scale(Math.exp(-Math.max(-60, Math.min(60, event.deltaY)) * 0.01), event.clientX, event.clientY);
        return;
      }
      camera.current.x -= event.deltaX;
      camera.current.y -= event.deltaY;
      paint();
    };
    node.addEventListener("wheel", wheel, { passive: false });
    return () => {
      observer.disconnect();
      node.removeEventListener("wheel", wheel);
    };
  }, [project.slug, fit, paint, scale]);

  const press = (event: React.PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (event.button > 1 || target.closest("a, button")) return;
    const node = target.closest<HTMLElement>("[data-frame]");
    const index = node ? Number(node.dataset.frame) : null;
    setPicked(index);
    if (index !== null) setStack((current) => [...current.filter((item) => item !== index), index]);
    grab.current = { index, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const drag = (event: React.PointerEvent<HTMLDivElement>) => {
    const held = grab.current;
    if (!held) return;
    const x = event.clientX - held.x;
    const y = event.clientY - held.y;
    held.x = event.clientX;
    held.y = event.clientY;
    if (held.index === null) {
      camera.current.x += x;
      camera.current.y += y;
      paint();
      return;
    }
    const { zoom } = camera.current;
    setFrames((current) =>
      current.map((frame, index) => (index === held.index ? { ...frame, x: frame.x + x / zoom, y: frame.y + y / zoom } : frame)),
    );
  };

  const drop = () => {
    grab.current = null;
  };

  const step = (amount: number) => {
    if (board.current) scale(amount, board.current.offsetWidth / 2, board.current.offsetHeight / 2);
  };

  return (
    <div
      ref={board}
      role="group"
      aria-label={`${project.title} ${site.work.canvas}`}
      className="canvas fixed inset-y-0 right-sidebar left-0"
      onPointerDown={press}
      onPointerMove={drag}
      onPointerUp={drop}
      onPointerCancel={drop}
    >
      <div ref={world} className="canvas-world">
        {frames.map((frame, index) => (
          <div
            key={frame.label}
            data-frame={index}
            data-picked={index === picked || undefined}
            className="canvas-frame"
            style={{
              "--order": index,
              left: frame.x,
              top: frame.y,
              width: frame.width,
              height: frame.height,
              zIndex: stack.indexOf(index) + 1,
            } as React.CSSProperties}
          >
            <span className="canvas-label">{frame.label}</span>
            <FrameBody frame={frame} project={project} onRead={onRead} />
            <span className="canvas-size">
              {frame.width} × {frame.height}
            </span>
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-10 px-gutter-lg">
        <div className={pageClass}>
          <div role="group" aria-label={site.work.zoom} className={`pointer-events-auto w-fit p-1 ${controlClass}`}>
            <button type="button" aria-label={site.work.zoomOut} className={zoomClass} onClick={() => step(1 / zoomStep)}>
              −
            </button>
            <button type="button" aria-label={site.work.fit} className={`${zoomClass} min-w-12 tabular-nums`} onClick={() => fit(frames)}>
              {Math.round(zoom * 100)}%
            </button>
            <button type="button" aria-label={site.work.zoomIn} className={zoomClass} onClick={() => step(zoomStep)}>
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
