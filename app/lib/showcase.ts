import { cubicBezier } from "motion/react";
import { ease, showcase } from "@/app/config/motion";
import type { Shot } from "@/app/config/showcase";
import { curveFor, project, unproject } from "@/app/lib/curve";
import { createPainter } from "@/app/lib/shot-painter";

export type Row = { slug: string; shots: Shot[]; node: HTMLElement };

type Options = {
  still: boolean;
  onPoint: (point: { x: number; y: number; held: boolean } | null) => void;
  onHover: (slug: string | null) => void;
  onOpen: (slug: string) => void;
};

type Hold = { id: number; x: number; moved: boolean; slug: string | null; row: number; trail: { x: number; at: number }[] };

const places = new Map<string, number>();
const placeOf = (slug: string) => places.get(slug) ?? 0;
const settle = cubicBezier(...ease.out);
const wrap = (value: number, length: number) => ((value % length) + length) % length;

export function openShowcase(root: HTMLElement, host: HTMLElement, rows: Row[], options: Options) {
  const canvas = document.createElement("canvas");
  canvas.className = "block size-full";
  host.append(canvas);
  const tile = getComputedStyle(root).getPropertyValue("--color-tile").trim();
  let raf = 0;
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const painter = createPainter(canvas, tile, wake);
  if (!painter) {
    canvas.remove();
    return null;
  }

  const strips = rows.map((row) => ({ ...row, top: 0, height: 0, length: 0, order: 0, speed: 0, seen: placeOf(row.slug), lean: showcase.lean.lag.map(() => 0) }));
  let curve = curveFor(1, 1);
  let ends = { left: 0, right: 0 };
  let start = 0;
  let last = 0;
  let began = 0;
  let hold: Hold | null = null;
  let pointer: { x: number; y: number } | null = null;
  let over: string | null = null;

  const measure = () => {
    const { width, height } = host.getBoundingClientRect();
    curve = curveFor(width, height);
    painter.begin(curve, Math.min(window.devicePixelRatio || 1, 2));
    ends = { left: unproject(curve, -showcase.gap), right: unproject(curve, width) };
    start = parseFloat(getComputedStyle(root).getPropertyValue("--gutter")) * (window.innerWidth / 100) - curve.center;
    for (const strip of strips) {
      const box = strip.node.getBoundingClientRect();
      strip.top = box.top + window.scrollY;
      strip.height = box.height;
      strip.length = strip.shots.reduce((sum, shot) => sum + shot.ratio * box.height + showcase.gap, 0);
    }
    wake();
  };

  const move = (slug: string, distance: number) => {
    places.set(slug, placeOf(slug) + distance);
  };

  const find = (x: number, y: number) => {
    if (x < 0 || x > curve.width) return null;
    const along = unproject(curve, x);
    const level = curve.height / 2 + (y - curve.height / 2) / project(curve, along).scale + window.scrollY;
    const row = strips.findIndex((strip) => level >= strip.top && level <= strip.top + strip.height);
    if (row < 0) return null;
    const strip = strips[row];
    const origin = start + placeOf(strip.slug);
    let left = wrap(along - origin, strip.length);
    for (const shot of strip.shots) {
      const width = shot.ratio * strip.height;
      if (left <= width) return { row, slug: shot.slug ?? strip.slug };
      left -= width + showcase.gap;
      if (left < 0) break;
    }
    return { row, slug: null };
  };

  const point = () => {
    const found = hold ? { slug: hold.slug } : pointer && find(pointer.x, pointer.y);
    const slug = found?.slug ?? null;
    options.onPoint(pointer && slug ? { ...pointer, held: !!hold } : null);
    root.style.cursor = hold ? "grabbing" : found ? "grab" : "";
    if (slug === over) return;
    over = slug;
    options.onHover(slug);
  };

  const leaning = (strip: (typeof strips)[number], seconds: number) => {
    const place = placeOf(strip.slug);
    if (options.still) return false;
    if (!seconds) return place !== strip.seen;
    const { reach, pace, lag } = showcase.lean;
    const goal = reach * Math.tanh((place - strip.seen) / seconds / pace);
    strip.seen = place;
    const before = strip.lean;
    strip.lean = before.map((value, line) => {
      const next = value + (goal - value) * (1 - Math.exp(-seconds / lag[line]));
      return goal === 0 && Math.abs(next) < 0.05 ? 0 : next;
    });
    if (strip.lean.every((value, line) => value === before[line])) return false;
    strip.lean.forEach((value, line) => strip.node.parentElement?.style.setProperty(`--lean-${line}`, `${value.toFixed(2)}px`));
    return true;
  };

  function frame(now: number) {
    raf = 0;
    const seconds = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    let busy = false;
    painter!.clear();
    for (const strip of strips) {
      const arriving = options.still ? showcase.enter : (now - began) / 1000 - showcase.wait - strip.order * showcase.stagger;
      const away = arriving >= showcase.enter ? 0 : 1 - settle(Math.max(0, arriving) / showcase.enter);
      if (away > 0) busy = true;
      if (strip.speed) {
        move(strip.slug, strip.speed * showcase.glide * (1 - Math.exp(-seconds / showcase.glide)));
        strip.speed *= Math.exp(-seconds / showcase.glide);
        if (Math.abs(strip.speed) < showcase.rest) strip.speed = 0;
        busy = true;
      }
      if (leaning(strip, seconds)) busy = true;
      const top = strip.top - window.scrollY;
      const reach = curve.height * 0.6;
      if (top > curve.height + reach || top + strip.height < -reach) continue;
      const origin = start + placeOf(strip.slug);
      const late = away * 2 * curve.width;
      const turns = Math.ceil((origin - ends.left) / strip.length);
      let at = origin - turns * strip.length;
      for (let index = 0; at < ends.right; index = (index + 1) % strip.shots.length) {
        const shot = strip.shots[index];
        const width = shot.ratio * strip.height;
        const left = at + late;
        if (left < ends.right && at + width > ends.left && painter!.draw(shot, left, top, width, strip.height, now)) busy = true;
        at += width + showcase.gap;
      }
    }
    if (painter!.end()) busy = true;
    if (pointer) point();
    if (busy) wake();
    else last = 0;
  }

  const onDown = (event: PointerEvent) => {
    if (event.button !== 0 || (event.target as Element).closest("a,button,header")) return;
    const found = find(event.clientX, event.clientY);
    if (!found) return;
    event.preventDefault();
    strips[found.row].speed = 0;
    root.setPointerCapture(event.pointerId);
    hold = { id: event.pointerId, x: event.clientX, moved: false, slug: found.slug, row: found.row, trail: [{ x: event.clientX, at: event.timeStamp }] };
    point();
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "mouse") {
      const covered = !hold && (event.target as Element).closest("a,button,header");
      pointer = covered ? null : { x: event.clientX, y: event.clientY };
    }
    if (hold && hold.id === event.pointerId) {
      const from = hold.trail[hold.trail.length - 1].x;
      if (Math.abs(event.clientX - hold.x) > showcase.click) hold.moved = true;
      if (hold.moved) {
        move(strips[hold.row].slug, event.clientX - from);
        wake();
      }
      if (hold.moved) hold.trail.push({ x: event.clientX, at: event.timeStamp });
    }
    point();
  };

  const onUp = (event: PointerEvent) => {
    if (!hold || hold.id !== event.pointerId) return;
    const { moved, slug, row, trail } = hold;
    hold = null;
    if (!moved) {
      if (slug && event.type === "pointerup") options.onOpen(slug);
      return;
    }
    const recent = trail.filter((mark) => event.timeStamp - mark.at < showcase.window * 1000);
    if (recent.length > 1 && !options.still) {
      const time = (recent[recent.length - 1].at - recent[0].at) / 1000;
      if (time > 0) strips[row].speed = (recent[recent.length - 1].x - recent[0].x) / time;
    }
    point();
    wake();
  };

  const onLeave = () => {
    if (hold) return;
    pointer = null;
    point();
  };

  const onWheel = (event: WheelEvent) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    const found = !(event.target as Element).closest("header") && find(event.clientX, event.clientY);
    if (!found) return;
    event.preventDefault();
    const strip = strips[found.row];
    strip.speed = 0;
    move(strip.slug, -event.deltaX);
    wake();
  };

  measure();
  const first = strips.findIndex((strip) => strip.top + strip.height > window.scrollY);
  strips.forEach((strip, index) => {
    strip.order = Math.min(Math.max(index - first, 0), showcase.steps);
    strip.node.parentElement?.style.setProperty("--order", String(strip.order));
  });
  began = performance.now();
  root.dataset.ready = "true";

  const observer = new ResizeObserver(() => {
    measure();
    cancelAnimationFrame(raf);
    frame(performance.now());
  });
  observer.observe(host);
  observer.observe(root);
  window.addEventListener("scroll", wake, { passive: true });
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onUp);
  root.addEventListener("pointerleave", onLeave);
  root.addEventListener("wheel", onWheel, { passive: false });

  return () => {
    cancelAnimationFrame(raf);
    raf = -1;
    observer.disconnect();
    window.removeEventListener("scroll", wake);
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerup", onUp);
    root.removeEventListener("pointercancel", onUp);
    root.removeEventListener("pointerleave", onLeave);
    root.removeEventListener("wheel", onWheel);
    painter.close();
    canvas.remove();
  };
}
