import { useEffect, useRef, type RefObject } from "react";
import { useReducedMotion } from "motion/react";
import {
  ROPE_DROOP,
  ROPE_EASE,
  ROPE_ENTRY,
  ROPE_FLOOR_GAP,
  ROPE_PULL,
  ROPE_PULL_MAX,
  ROPE_SAMPLES,
  ROPE_TOUCH_RADIUS,
} from "@/app/config/motion";
import { FRAME_W, PLACE, type ThreadItem, type Vec } from "@/app/config/thread";

export const itemTransform = (c: Vec, tilt: number) => `translate(${c.x} ${c.y}) rotate(${tilt})`;

const limit = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

const vary = (range: number) => (Math.random() * 2 - 1) * range;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const bezier = (a: number, b: number, c: number, d: number, t: number) =>
  mix(mix(mix(a, b, t), mix(b, c, t), t), mix(mix(b, c, t), mix(c, d, t), t), t);

const segmentDistance = (p: Vec, a: Vec, b: Vec) => {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const len2 = abx * abx + aby * aby;
  const t = len2 ? limit(((p.x - a.x) * abx + (p.y - a.y) * aby) / len2, 0, 1) : 0;
  return Math.hypot(p.x - (a.x + abx * t), p.y - (a.y + aby * t));
};

export default function useThreadRope(cloudRef: RefObject<HTMLElement | null>, item: ThreadItem) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const itemRef = useRef<SVGGElement>(null);
  const grabRef = useRef<SVGImageElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const svg = svgRef.current;
    const path = pathRef.current;
    const group = itemRef.current;
    const grabber = grabRef.current;
    const cloud = cloudRef.current;
    const area = svg?.closest("section");
    if (!svg || !path || !group || !grabber || !cloud || !area) return;

    const body: Vec = { x: 0, y: 0 };
    const spot = { x: item.at.x + vary(PLACE.jitter), y: item.at.y + vary(PLACE.jitter) };
    const tilt = item.tilt + vary(PLACE.tiltJitter);
    const bend: [Vec, Vec] = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
    const sway: Vec = { x: 0, y: 0 };
    let grab: Vec | null = null;
    let pointer: Vec | null = null;
    let pointerFrom: Vec | null = null;

    const frame = () => {
      const s = svg.getBoundingClientRect();
      return { s, k: FRAME_W / s.width };
    };
    type Frame = ReturnType<typeof frame>;

    const toUnits = (f: Frame, x: number, y: number): Vec => ({
      x: (x - f.s.left) * f.k,
      y: (y - f.s.top) * f.k,
    });

    const cloudAnchor = (f: Frame): Vec => {
      const c = cloud.getBoundingClientRect();
      return toUnits(f, c.left + c.width * item.cloudAnchor.x, c.top + c.height * item.cloudAnchor.y);
    };

    const floorLine = (f: Frame) =>
      toUnits(f, 0, area.getBoundingClientRect().bottom).y - ROPE_FLOOR_GAP;

    const bodyAnchor = (): Vec => ({
      x: body.x + item.anchor.x,
      y: body.y + item.anchor.y,
    });

    const clampBody = (f: Frame) => {
      const a = area.getBoundingClientRect();
      const lo = toUnits(f, a.left, a.top);
      const hi = toUnits(f, a.right, a.bottom);
      body.x = limit(body.x, lo.x + item.w / 2, hi.x - item.w / 2);
      body.y = limit(body.y, lo.y + item.h / 2, hi.y - item.h / 2);
    };

    const hang = (f: Frame) => {
      const start = bodyAnchor();
      const end = cloudAnchor(f);
      const chord = Math.hypot(end.x - start.x, end.y - start.y);
      const low = Math.min(Math.max(start.y, end.y) + chord * ROPE_DROOP, floorLine(f));
      const target: [Vec, Vec] = [
        { x: start.x, y: low },
        { x: mix(end.x, start.x, ROPE_ENTRY), y: low },
      ];
      return { start, end, target };
    };

    const curve = (start: Vec, end: Vec) =>
      [start, ...bend.map((p) => ({ x: p.x + sway.x, y: p.y + sway.y })), end] as const;

    const follow = (target: [Vec, Vec], k: number) => {
      bend.forEach((p, i) => {
        p.x = mix(p.x, target[i].x, k);
        p.y = mix(p.y, target[i].y, k);
      });
      sway.x = mix(sway.x, 0, k);
      sway.y = mix(sway.y, 0, k);
    };

    const pullRope = (f: Frame, start: Vec, end: Vec) => {
      const now = pointer;
      const from = pointerFrom ?? now;
      pointerFrom = now;
      if (grab || !now || !from) return;
      const a = toUnits(f, from.x, from.y);
      const b = toUnits(f, now.x, now.y);
      const moveX = b.x - a.x;
      const moveY = b.y - a.y;
      const length = Math.hypot(moveX, moveY);
      if (!length) return;
      const [p0, p1, p2, p3] = curve(start, end);
      let reach = 0;
      for (let i = 1; i < ROPE_SAMPLES; i++) {
        const t = i / ROPE_SAMPLES;
        const point = { x: bezier(p0.x, p1.x, p2.x, p3.x, t), y: bezier(p0.y, p1.y, p2.y, p3.y, t) };
        reach = Math.max(reach, 1 - segmentDistance(point, a, b) / ROPE_TOUCH_RADIUS);
      }
      const strength = ROPE_PULL * Math.min(1, ROPE_PULL_MAX / length) * reach;
      sway.x += moveX * strength;
      sway.y += moveY * strength;
    };

    const draw = (start: Vec, end: Vec) => {
      const [p0, p1, p2, p3] = curve(start, end);
      path.setAttribute("d", `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y} ${p2.x} ${p2.y} ${p3.x} ${p3.y}`);
      group.setAttribute("transform", itemTransform(body, tilt));
    };

    const settle = () => {
      const f = frame();
      clampBody(f);
      const { start, end, target } = hang(f);
      follow(target, 1);
      draw(start, end);
    };

    const place = () => {
      const f = frame();
      const a = area.getBoundingClientRect();
      Object.assign(body, toUnits(f, a.left + a.width * spot.x, a.top + a.height * spot.y));
      settle();
    };

    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      const u = toUnits(frame(), e.clientX, e.clientY);
      grab = { x: u.x - body.x, y: u.y - body.y };
      grabber.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!grab) return;
      const u = toUnits(frame(), e.clientX, e.clientY);
      body.x = u.x - grab.x;
      body.y = u.y - grab.y;
      if (reduceMotion) settle();
    };
    const onUp = () => {
      grab = null;
    };
    grabber.addEventListener("pointerdown", onDown);
    grabber.addEventListener("pointermove", onMove);
    grabber.addEventListener("pointerup", onUp);
    grabber.addEventListener("pointercancel", onUp);
    const detachGrab = () => {
      grabber.removeEventListener("pointerdown", onDown);
      grabber.removeEventListener("pointermove", onMove);
      grabber.removeEventListener("pointerup", onUp);
      grabber.removeEventListener("pointercancel", onUp);
    };

    place();
    window.addEventListener("resize", place);

    if (reduceMotion) {
      return () => {
        detachGrab();
        window.removeEventListener("resize", place);
      };
    }

    const onPointer = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => {
      pointer = null;
      pointerFrom = null;
    };
    window.addEventListener("pointermove", onPointer);
    document.documentElement.addEventListener("pointerleave", onLeave);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const k = 1 - (1 - ROPE_EASE) ** ((now - last) / (1000 / 60));
      last = now;
      const f = frame();
      clampBody(f);
      const { start, end, target } = hang(f);
      follow(target, limit(k, 0, 1));
      pullRope(f, start, end);
      draw(start, end);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      detachGrab();
      window.removeEventListener("resize", place);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [cloudRef, item, reduceMotion]);

  return { svgRef, pathRef, itemRef, grabRef };
}
