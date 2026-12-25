"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { paintScrollSticker } from "@/app/lib/signature/sticker-art";

type Kind = "work" | "scroll";
type View = "hero" | "about";
type Spot = { x: number; y: number };
type Memory = Record<Kind, Partial<Record<View, Spot>> & { gone?: boolean }>;

// Where each sticker was left. Survives moving between pages, resets on reload.
const memory: Memory = { work: {}, scroll: {} };
const names: Record<Kind, string> = { work: "Available for work, will ship", scroll: "Scroll ahead" };

function scrollAhead() {
  const track = document.querySelector<HTMLElement>(".signature-track"), hero = document.getElementById("signature");
  if (!track || !hero) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: Math.max(track.offsetHeight - hero.offsetHeight, 200), behavior: still ? "instant" : "smooth" });
}

function Sticker({ kind, view, landed, away = false }: { kind: Kind; view: View; landed: boolean; away?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLCanvasElement>(null);
  const grip = useRef<{ id: number; dx: number; dy: number; x: number; y: number; lastX: number; moved: boolean } | null>(null);
  const [spot, setSpot] = useState<Spot | undefined>(() => memory[kind][view]);
  const [shownView, setShownView] = useState(view);
  const [gone, setGone] = useState(() => !!memory[kind].gone);
  const [held, setHeld] = useState(false);
  if (shownView !== view) { setShownView(view); setSpot(memory[kind][view]); }

  useEffect(() => { if (art.current) paintScrollSticker(art.current); }, [gone]);

  const place = (x: number, y: number) => {
    const node = root.current, host = node?.offsetParent as HTMLElement | null;
    if (!node || !host) return;
    // At least half of the sticker stays on screen.
    const next = {
      x: Math.max(0, Math.min(1, x / host.clientWidth)),
      y: Math.max(0, Math.min(1, y / host.clientHeight)),
    };
    memory[kind][view] = next; setSpot(next);
  };
  const remove = () => { memory[kind].gone = true; setGone(true); };

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    const node = root.current;
    if (e.button !== 0 || !node || grip.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { id: e.pointerId, dx: e.clientX - node.offsetLeft, dy: e.clientY - node.offsetTop, x: e.clientX, y: e.clientY, lastX: e.clientX, moved: false };
  };
  const move = (e: PointerEvent) => {
    const g = grip.current, node = root.current;
    if (!g || g.id !== e.pointerId || !node) return;
    if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5) return;
    if (!g.moved) { g.moved = true; setHeld(true); }
    // The peeled sticker swings a little behind the hand.
    node.style.setProperty("--swing", `${Math.max(-12, Math.min(12, (e.clientX - g.lastX) * .8))}deg`);
    g.lastX = e.clientX;
    place(e.clientX - g.dx, e.clientY - g.dy);
  };
  const up = (e: PointerEvent) => {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    grip.current = null; setHeld(false);
    root.current?.style.setProperty("--swing", "0deg");
    if (!g.moved && e.type === "pointerup" && kind === "scroll") scrollAhead();
  };
  const key = (e: KeyboardEvent) => {
    const node = root.current;
    if (!node) return;
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(); return; }
    if (kind === "scroll" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); scrollAhead(); return; }
    const step = e.shiftKey ? 48 : 12;
    const by = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!by) return;
    e.preventDefault();
    place(node.offsetLeft + by[0], node.offsetTop + by[1]);
  };

  if (gone) return null;
  return (
    <div ref={root} className="signature-sticker" data-kind={kind} data-view={view} data-landed={landed} data-held={held} data-away={away}
      style={spot ? { left: `${spot.x * 100}%`, top: `${spot.y * 100}%` } : undefined}>
      <div className="signature-sticker-flight">
        <button type="button" className="signature-sticker-face" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
          aria-label={`${names[kind]} sticker. Drag or use the arrow keys to move it, Delete to take it off.`}>
          {kind === "work" ? (
            <span className="signature-sticker-work" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/signature/work-cat.png" alt="" draggable={false} />
              <span>available for work,<br />will ship</span>
            </span>
          ) : (
            <canvas ref={art} className="signature-sticker-scroll" aria-hidden="true" />
          )}
        </button>
        <button type="button" className="signature-sticker-off" onClick={remove} aria-label={`Remove the ${names[kind]} sticker`}>×</button>
      </div>
    </div>
  );
}

/** Stickers slapped onto the page once the wall and the pole are built. */
export function Stickers({ built, aside }: { built: boolean; aside: boolean }) {
  const view: View = aside ? "about" : "hero";
  return (
    <>
      <Sticker kind="work" view={view} landed={built} />
      {/* Once the visitor has scrolled, the hint has done its job. */}
      <Sticker kind="scroll" view={view} landed={built} away={aside} />
    </>
  );
}
