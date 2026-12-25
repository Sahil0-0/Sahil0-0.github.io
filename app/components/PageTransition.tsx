"use client";

import { animate, cubicBezier } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { swarmEntry } from "@/app/components/SwarmContent";
import { ease, entry, swarm } from "@/app/config/motion";
import { site } from "@/app/config/site";
import { readUnit } from "@/app/hooks/useUnit";
import { flight } from "@/app/lib/flight";

type Point = { x: number; y: number };
type Rect = { x: number; y: number; w: number; h: number; task?: string };
type Guides = { xs: number[]; ys: number[] };
type Target = Rect & Born & { think: number; start: number; end: number; horizontal: boolean; owner: number; guides: Guides };
type Segment = { start: number; end: number; from: Point; to: Point; target?: Target; next?: Target; thinking?: boolean; enter?: boolean; leave?: boolean };
type Agent = { color: string; segments: Segment[] };
type Born = { born: number };
type Plan = { agents: Agent[]; targets: Target[]; frames: (Rect & Born)[]; total: number };
type Found = { targets: Rect[]; frames: Rect[] };
type Surface = {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
  left: number;
  top: number;
  unit: number;
  background: string;
  ink: string;
  quiet: string;
  active: string;
  tones: string[];
  font: string;
};

const selector = "h1,h2,h3,h4,p,img,figure,figcaption,li,button,input,label,a>div";
const headings = "h1,h2,h3,h4,p";
const frameSelector = "section,article";
const containers = new Set(["FIGURE", "LI", "LABEL"]);
const trim = (path: string) => path.replace(/\/+$/, "");
const showsWork = (url: { pathname: string }) => trim(url.pathname) === site.nav.workPath;
const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const out = cubicBezier(ease.out[0], ease.out[1], ease.out[2], ease.out[3]);
const between = (low: number, high: number) => low + Math.random() * (high - low);
const within = ([low, high]: readonly number[]) => between(low, high);

const frames = (count: number) =>
  new Promise<void>((resolve) => {
    const step = (left: number) => (left > 0 ? requestAnimationFrame(() => step(left - 1)) : resolve());
    step(count);
  });

function prepare(canvas: HTMLCanvasElement): Surface | null {
  const context = canvas.getContext("2d");
  if (!context) return null;
  const ratio = window.devicePixelRatio || 1;
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.round(box.width * ratio);
  canvas.height = Math.round(box.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const root = getComputedStyle(document.documentElement);
  return {
    context,
    width: box.width,
    height: box.height,
    left: box.left + window.scrollX,
    top: box.top + window.scrollY,
    unit: readUnit(),
    background: root.getPropertyValue("--color-canvas").trim() || "#f9f9f9",
    ink: root.getPropertyValue("--color-ink").trim() || "#1f1f1f",
    quiet: root.getPropertyValue("--color-quiet").trim() || "#979797",
    active: root.getPropertyValue("--color-active").trim() || "#002fff",
    tones: swarm.tones.map((name) => root.getPropertyValue(name).trim() || "#464646"),
    font: getComputedStyle(document.body).fontFamily,
  };
}

type Edge = { value: number; high: boolean };

function cluster(edges: Edge[], tolerance: number) {
  const sorted = [...edges].sort((a, b) => a.value - b.value);
  const groups: Edge[][] = [];
  for (const edge of sorted) {
    const last = groups[groups.length - 1];
    if (last && edge.value - last[0].value <= tolerance) last.push(edge);
    else groups.push([edge]);
  }
  const low = new Map<number, number>();
  const high = new Map<number, number>();
  for (const group of groups) {
    const mixed = group.some((edge) => edge.high) && group.some((edge) => !edge.high);
    const mean = Math.round(group.reduce((sum, edge) => sum + edge.value, 0) / group.length);
    const lowest = Math.floor(group[0].value);
    const highest = Math.ceil(group[group.length - 1].value);
    for (const edge of group) {
      if (edge.high) high.set(edge.value, mixed ? mean : highest);
      else low.set(edge.value, mixed ? mean : lowest);
    }
  }
  return { low, high };
}

function align(rects: Rect[], tolerance: number, bounds: { width: number; height: number }) {
  const xs = cluster(
    rects.flatMap((rect) => [
      { value: rect.x, high: false },
      { value: rect.x + rect.w, high: true },
    ]),
    tolerance,
  );
  const ys = cluster(
    rects.flatMap((rect) => [
      { value: rect.y, high: false },
      { value: rect.y + rect.h, high: true },
    ]),
    tolerance,
  );
  for (const rect of rects) {
    const left = xs.low.get(rect.x) ?? Math.floor(rect.x);
    const right = xs.high.get(rect.x + rect.w) ?? Math.ceil(rect.x + rect.w);
    const top = ys.low.get(rect.y) ?? Math.floor(rect.y);
    const bottom = ys.high.get(rect.y + rect.h) ?? Math.ceil(rect.y + rect.h);
    rect.x = Math.max(0, left);
    rect.y = Math.max(0, top);
    rect.w = Math.max(1, Math.min(bounds.width, right) - rect.x);
    rect.h = Math.max(1, Math.min(bounds.height, bottom) - rect.y);
  }
}

const clip = (text: string | null | undefined, max = 18) => {
  const clean = (text ?? "").replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
};

function describe(node: HTMLElement) {
  const card = node.closest("a");
  const title = clip(card?.querySelector("h3")?.textContent);
  switch (node.tagName) {
    case "IMG":
      return node.closest("figure") ? "making photo" : "making image";
    case "DIV":
      return node.textContent?.trim() ? `showing ${title || clip(node.textContent)}` : `making ${title || "image"} cover`;
    case "P":
      if (node.closest("figure")) return "entering caption";
      return card ? "entering subtitle" : "writing paragraph";
    case "H1":
      return (node.textContent?.length ?? 0) > 40 ? "writing intro" : "setting title";
    case "BUTTON":
      return `adding ${clip(node.textContent, 14)} chip`;
    case "LI":
      return "adding item";
    case "INPUT":
      return "adding field";
    case "LABEL":
      return "adding label";
    default:
      return node.className.includes("text-label") ? `labelling ${clip(node.textContent, 14)}` : "writing heading";
  }
}

function layout(node: HTMLElement) {
  let left = 0;
  let top = 0;
  for (let current: HTMLElement | null = node; current; current = current.offsetParent as HTMLElement | null) {
    left += current.offsetLeft;
    top += current.offsetTop;
  }
  return { left, top, width: node.offsetWidth, height: node.offsetHeight };
}

function measure(surface: Surface): Found {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(`#content :is(${selector},${frameSelector})`));
  const targets: { node: HTMLElement; rect: Rect; room: number }[] = [];
  const frames: { node: HTMLElement; rect: Rect }[] = [];
  for (const node of nodes) {
    if (node.matches(headings) && node.parentElement?.matches("a>div")) continue;
    const hasInner = nodes.some((other) => other !== node && node.contains(other) && other.matches(selector));
    const frame = node.matches(frameSelector) || (containers.has(node.tagName) && hasInner);
    const box = layout(node);
    if (!frame && box.top >= surface.top + surface.height) continue;
    const x = Math.max(0, box.left - surface.left);
    const y = Math.max(0, box.top - surface.top);
    const w = Math.min(surface.width, box.left + box.width - surface.left) - x;
    const h = Math.min(surface.height, box.top + box.height - surface.top) - y;
    const least = frame ? swarm.minSize * 4 * surface.unit : swarm.minSize;
    if (w < least || h < least) continue;
    if (frame) {
      frames.push({ node, rect: { x, y, w, h } });
      continue;
    }
    const bare = node.tagName === "IMG" || (node.tagName === "DIV" && !node.textContent?.trim());
    const room = bare ? 0 : swarm.pad * surface.unit;
    targets.push({ node, rect: { x: x - room, y: y - room, w: w + room * 2, h: h + room * 2, task: describe(node) }, room });
  }

  for (const target of targets) {
    const parents = frames.filter((frame) => frame.node.contains(target.node));
    const parent = parents.sort((a, b) => a.rect.w * a.rect.h - b.rect.w * b.rect.h)[0];
    if (!parent || target.room === 0) continue;
    const left = Math.max(target.rect.x, parent.rect.x);
    const top = Math.max(target.rect.y, parent.rect.y);
    const right = Math.min(target.rect.x + target.rect.w, parent.rect.x + parent.rect.w);
    const bottom = Math.min(target.rect.y + target.rect.h, parent.rect.y + parent.rect.h);
    target.rect = { x: left, y: top, w: right - left, h: bottom - top, task: target.rect.task };
  }

  const screens = Math.max(1, Math.ceil(surface.height / window.innerHeight));
  const byArea = (a: Rect, b: Rect) => b.w * b.h - a.w * a.h;
  const reading = (a: Rect, b: Rect) => a.y - b.y || a.x - b.x;
  const kept = {
    targets: targets.map((target) => target.rect).sort(byArea).slice(0, swarm.maxTargets * screens).sort(reading),
    frames: frames.map((frame) => frame.rect).sort(byArea).slice(0, swarm.maxFrames * screens).sort(reading),
  };
  align([...kept.targets, ...kept.frames], swarm.snap * surface.unit, surface);
  return kept;
}

const built = (target: Target, time: number) => clamp((time - target.start) / (target.end - target.start));

const wipe = (target: Target, time: number, soft: number) => {
  const length = target.horizontal ? target.w : target.h;
  const reach = out(built(target, time)) * (length + soft);
  return { length, solid: clamp(reach - soft, 0, length), front: clamp(reach, 0, length) };
};

const anchor = (target: Target, progress: number): Point =>
  target.horizontal
    ? { x: target.x + target.w * progress, y: target.y + target.h / 2 }
    : { x: target.x + target.w / 2, y: target.y + target.h * progress };

function edge(surface: Surface): Point {
  const margin = 40 * surface.unit;
  const side = Math.floor(Math.random() * 3);
  if (side === 0) return { x: between(0, surface.width), y: -margin };
  if (side === 1) return { x: surface.width + margin, y: between(0, surface.height) };
  return { x: -margin, y: between(0, surface.height) };
}

function plan(found: Found, surface: Surface): Plan {
  const rects = found.targets;
  const count = Math.min(swarm.agents, Math.max(1, rects.length));
  const agents: Agent[] = [];
  const targets: Target[] = [];
  const queues: Target[][] = Array.from({ length: count }, () => []);
  rects.forEach((rect, index) => {
    const target: Target = {
      ...rect,
      born: swarm.born + Math.min(index * entry.stagger * 0.5, swarm.bornMax),
      start: 0,
      end: 0,
      horizontal: rect.w > rect.h * 2.5,
      owner: index % count,
      think: 0,
      guides: { xs: [], ys: [] },
    };
    queues[target.owner].push(target);
    targets.push(target);
  });

  const everything: Rect[] = [...targets, ...found.frames];
  const shared = (rect: Rect, test: (other: Rect) => number[], values: number[]) =>
    values.filter((value) => everything.some((other) => other !== rect && test(other).includes(value)));
  for (const target of targets) {
    target.guides = {
      xs: shared(target, (other) => [other.x, other.x + other.w], [target.x, target.x + target.w]),
      ys: shared(target, (other) => [other.y, other.y + other.h], [target.y, target.y + target.h]),
    };
  }

  let total = 0;
  queues.forEach((queue, index) => {
    const segments: Segment[] = [];
    let time = index * entry.stagger;
    let at = edge(surface);
    for (const target of queue) {
      const begin = anchor(target, 0);
      const distance = Math.hypot(begin.x - at.x, begin.y - at.y);
      const travel = clamp(distance / swarm.travel.speed, swarm.travel.min, swarm.travel.max);
      const first = segments.length === 0;
      const move = first ? swarm.enter : travel;
      segments.push({ start: time, end: time + move, from: at, to: begin, enter: first, next: target });
      time += move;
      const pause = first ? within(swarm.think.first) : within(swarm.think.next);
      target.think = time;
      segments.push({ start: time, end: time + pause, from: begin, to: begin, target, thinking: true });
      time += pause;
      const size = target.horizontal ? target.w : target.h;
      const build = clamp(size / swarm.build.speed, swarm.build.min, swarm.build.max);
      target.start = time;
      target.end = time + build;
      segments.push({ start: time, end: time + build, from: begin, to: anchor(target, 1), target });
      time += build;
      at = anchor(target, 1);
    }
    const out = edge(surface);
    segments.push({ start: time, end: time + swarm.exit, from: at, to: out, leave: true });
    time += swarm.exit;
    total = Math.max(total, time);
    agents.push({
      color: surface.tones[index % surface.tones.length],
      segments,
    });
  });
  const frames = found.frames.map((frame, index) => ({ ...frame, born: Math.min(index * entry.stagger * 0.5, swarm.bornMax) }));
  return { agents, targets, frames, total };
}

function position(segment: Segment, time: number, unit: number): Point {
  const t = clamp((time - segment.start) / (segment.end - segment.start));
  if (segment.thinking) {
    const drift = 1.4 * unit;
    return { x: segment.from.x + Math.sin(time * 4 + segment.start * 13) * drift, y: segment.from.y + Math.cos(time * 3 + segment.start * 7) * drift };
  }
  if (segment.target) {
    const { length, solid, front } = wipe(segment.target, time, swarm.feather * unit);
    return anchor(segment.target, (solid + front) / 2 / length);
  }
  const eased = out(t);
  const line = mix(segment.from, segment.to, eased);
  const bend = Math.sin(eased * Math.PI) * 0.18 * Math.hypot(segment.to.x - segment.from.x, segment.to.y - segment.from.y);
  const normal = { x: -(segment.to.y - segment.from.y), y: segment.to.x - segment.from.x };
  const length = Math.hypot(normal.x, normal.y) || 1;
  const side = segment.start % 2 > 1 ? 1 : -1;
  return { x: line.x + (normal.x / length) * bend * side, y: line.y + (normal.y / length) * bend * side };
}

function cursor(surface: Surface, color: string, at: Point, alpha: number, label: string, press: number) {
  const { context, unit, font } = surface;
  const size = swarm.cursor * unit * press;
  const scale = size / 17;
  context.save();
  context.globalAlpha = alpha;
  context.translate(at.x, at.y);
  context.scale(scale, scale);
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(0, 15);
  context.lineTo(4, 11.2);
  context.lineTo(7, 17.5);
  context.lineTo(9.6, 16.3);
  context.lineTo(6.8, 10.2);
  context.lineTo(11.8, 10.2);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.lineWidth = 1.2;
  context.strokeStyle = "#ffffff";
  context.lineJoin = "round";
  context.stroke();
  context.restore();

  context.save();
  context.globalAlpha = alpha;
  context.font = `500 ${swarm.label * unit}px ${font}`;
  const padX = 5 * unit;
  const height = swarm.label * unit + 7 * unit;
  const width = context.measureText(`${label}...`).width + padX * 2;
  const x = at.x + size * 0.7;
  const y = at.y + size * 1.05;
  context.fillStyle = color;
  context.beginPath();
  context.roundRect(x, y, width, height, 4 * unit);
  context.fill();
  context.fillStyle = "#ffffff";
  context.textBaseline = "middle";
  context.fillText(label, x + padX, y + height / 2 + 0.5);
  context.restore();
}

function chip(surface: Surface, text: string, centerX: number, y: number, color: string, alpha: number) {
  const { context, unit, font } = surface;
  context.save();
  context.globalAlpha = alpha;
  context.font = `500 ${swarm.tag * unit}px ${font}`;
  context.textBaseline = "middle";
  const padX = 4 * unit;
  const height = swarm.tag * unit + 6 * unit;
  const width = context.measureText(text).width + padX * 2;
  const left = centerX - width / 2;
  context.fillStyle = color;
  context.beginPath();
  context.roundRect(left, y, width, height, 3 * unit);
  context.fill();
  context.fillStyle = "#ffffff";
  context.fillText(text, left + padX, y + height / 2 + 0.5);
  context.restore();
}

function handles(surface: Surface, target: Target, color: string, alpha: number) {
  const { context, unit } = surface;
  const size = swarm.handle * unit;
  context.save();
  context.globalAlpha = alpha;
  context.lineWidth = 1;
  context.strokeStyle = color;
  context.fillStyle = "#ffffff";
  for (const [x, y] of [
    [target.x, target.y],
    [target.x + target.w, target.y],
    [target.x, target.y + target.h],
    [target.x + target.w, target.y + target.h],
  ]) {
    context.fillRect(x - size / 2, y - size / 2, size, size);
    context.strokeRect(x - size / 2 + 0.5, y - size / 2 + 0.5, size - 1, size - 1);
  }
  context.restore();
}

function render(surface: Surface, build: Plan, time: number) {
  const { context, width, height, background, ink, quiet, active, unit } = surface;
  const soft = swarm.feather * unit;
  const speed = Math.max(1, build.total / swarm.budget);
  const fade = out(clamp((build.total - time) / (swarm.fade * speed)));
  const shown = (born: number) => out(clamp((time - born) / swarm.frames)) * fade;
  const appear = shown(0);
  context.clearRect(0, 0, width, height);
  context.globalAlpha = fade;
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  context.globalAlpha = 1;

  const outermostFirst = [...build.targets].sort((a, b) => b.w * b.h - a.w * a.h);
  for (const target of outermostFirst) {
    const { solid, front } = wipe(target, time, soft);
    const { x, y, w, h } = target;
    if (built(target, time) < 1) {
      context.globalAlpha = fade;
      context.fillStyle = background;
      context.clearRect(x, y, w, h);
      context.fillRect(x, y, w, h);
      context.globalAlpha = 1;
    }
    if (front <= 0) continue;
    context.save();
    context.globalCompositeOperation = "destination-out";
    if (solid > 0) context.fillRect(x, y, target.horizontal ? solid : w, target.horizontal ? h : solid);
    if (front > solid) {
      const band = target.horizontal
        ? context.createLinearGradient(x + solid, 0, x + front, 0)
        : context.createLinearGradient(0, y + solid, 0, y + front);
      band.addColorStop(0, "rgba(0,0,0,1)");
      band.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = band;
      if (target.horizontal) context.fillRect(x + solid, y, front - solid, h);
      else context.fillRect(x, y + solid, w, front - solid);
    }
    context.restore();
  }

  context.save();
  context.lineWidth = 1;
  context.setLineDash([]);

  for (const frame of build.frames) {
    context.globalAlpha = shown(frame.born) * 0.22;
    context.strokeStyle = ink;
    context.strokeRect(frame.x + 0.5, frame.y + 0.5, frame.w - 1, frame.h - 1);
  }

  const activeTargets: Target[] = [];
  for (const target of build.targets) {
    const raw = built(target, time);
    const working = time >= target.think && raw < 1;
    if (working) activeTargets.push(target);
    const claimed = time >= target.think;
    context.strokeStyle = working ? active : claimed ? quiet : ink;
    context.globalAlpha = shown(target.born) * (working ? 1 : claimed ? 0.6 : 0.2);
    context.strokeRect(target.x + 0.5, target.y + 0.5, target.w - 1, target.h - 1);
    if (raw > 0 && raw < 1) {
      const { length, solid, front } = wipe(target, time, soft);
      const edge = anchor(target, (solid + front) / 2 / length);
      context.globalAlpha = fade * 0.7 * (1 - raw);
      context.fillStyle = active;
      if (target.horizontal) context.fillRect(edge.x - 1, target.y, 2, target.h);
      else context.fillRect(target.x, edge.y - 1, target.w, 2);
    }
  }

  for (const target of activeTargets) {
    context.strokeStyle = active;
    context.globalAlpha = appear * 0.22;
    for (const x of target.guides.xs) {
      context.beginPath();
      context.moveTo(x + 0.5, 0);
      context.lineTo(x + 0.5, height);
      context.stroke();
    }
    for (const y of target.guides.ys) {
      context.beginPath();
      context.moveTo(0, y + 0.5);
      context.lineTo(width, y + 0.5);
      context.stroke();
    }
  }
  context.restore();

  for (const target of activeTargets) {
    handles(surface, target, active, appear);
    chip(surface, `${Math.round(target.w)} × ${Math.round(target.h)}`, target.x + target.w / 2, target.y + target.h + 6 * unit, surface.tones[1], appear);
  }

  for (const agent of build.agents) {
    const segment = agent.segments.find((item) => time >= item.start && time <= item.end);
    if (!segment) continue;
    const t = clamp((time - segment.start) / (segment.end - segment.start));
    const alpha = segment.enter ? out(clamp(t * 2.5)) : segment.leave ? 1 - out(clamp(t * 1.4)) : 1;
    const target = segment.target ?? segment.next;
    const dots = segment.thinking ? ".".repeat(1 + (Math.floor(time * 4.5) % 3)) : "";
    const label = segment.leave ? "done" : `${target?.task ?? ""}${dots}`;
    const building = segment.target && !segment.thinking;
    const press = building ? 1 - swarm.press * Math.sin(clamp((time - segment.start) / swarm.pressTime) * Math.PI) : 1;
    cursor(surface, agent.color, position(segment, time, unit), alpha, label, press);
  }
}

function paintCover(surface: Surface, alpha: number) {
  surface.context.clearRect(0, 0, surface.width, surface.height);
  surface.context.globalAlpha = alpha;
  surface.context.fillStyle = surface.background;
  surface.context.fillRect(0, 0, surface.width, surface.height);
  surface.context.globalAlpha = 1;
}

async function build(surface: Surface, hold: (controls: { stop: () => void }) => void) {
  const found = measure(surface);
  if (found.targets.length) {
    const work = plan(found, surface);
    const speed = Math.max(1, work.total / swarm.budget);
    const controls = animate(0, work.total, {
      duration: work.total / speed,
      ease: "linear",
      onUpdate: (time) => render(surface, work, time),
    });
    hold(controls);
    await controls;
  }
  surface.context.clearRect(0, 0, surface.width, surface.height);
}

function pageBottom() {
  const main = document.getElementById("content");
  if (!main) return window.innerHeight;
  const box = layout(main);
  return Math.max(window.innerHeight, box.top + box.height);
}

function extent(from: number, limit: number) {
  const pad = swarm.pad * readUnit();
  const boxes = Array.from(document.querySelectorAll<HTMLElement>(`#content :is(${selector})`), layout);
  let bottom = (from || window.scrollY) + window.innerHeight;
  let grew = true;
  while (grew) {
    grew = false;
    for (const box of boxes) {
      const end = box.top + box.height + pad;
      if (box.top >= from - pad && box.top < bottom && end > bottom) {
        bottom = end;
        grew = true;
      }
    }
  }
  return Math.min(limit, Math.ceil(bottom));
}

function place(element: HTMLElement, top: number, height: number) {
  element.style.top = `${top}px`;
  element.style.height = `${Math.max(0, height)}px`;
}

export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const canvas = useRef<HTMLCanvasElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const arrived = useRef<(() => void) | null>(null);
  const abandon = useRef<(() => void) | null>(null);
  const seen = useRef(pathname);

  useEffect(() => {
    if (seen.current === pathname) return;
    seen.current = pathname;
    if (arrived.current) arrived.current();
    else abandon.current?.();
  }, [pathname]);

  useLayoutEffect(() => {
    const element = canvas.current;
    const veil = curtain.current;
    if (!element || !veil) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let line = Infinity;
    let width = window.innerWidth;
    let generation = 0;
    let busy = false;
    let travelling = false;
    let controls: { stop: () => void } | null = null;

    const hold = (from: number) => {
      line = from;
      place(veil, from, pageBottom() - from);
    };

    const stop = () => {
      generation += 1;
      controls?.stop();
      controls = null;
      busy = false;
      travelling = false;
      place(element, 0, 0);
    };

    const release = () => {
      stop();
      line = Infinity;
      place(veil, 0, 0);
      swarmEntry.running = false;
    };

    const grow = async () => {
      if (busy || line === Infinity) return;
      const limit = pageBottom();
      if (line >= limit) return release();
      const from = line;
      const to = extent(from, limit);
      place(element, from, to - from);
      const surface = prepare(element);
      if (!surface) return release();
      busy = true;
      const mine = ++generation;
      paintCover(surface, 1);
      hold(to);
      await build(surface, (running) => (controls = running));
      if (mine !== generation) return;
      busy = false;
      controls = null;
      place(element, 0, 0);
      swarmEntry.running = false;
      void grow();
    };

    const travel = async (href: string) => {
      stop();
      busy = true;
      travelling = true;
      const mine = generation;
      place(element, window.scrollY, window.innerHeight);
      const surface = prepare(element);
      if (!surface) {
        release();
        router.push(href);
        return;
      }
      await animate(0, 1, { duration: swarm.cover, ease: ease.hinge, onUpdate: (alpha) => paintCover(surface, alpha) });
      if (mine !== generation) return;
      swarmEntry.running = true;
      line = 0;
      place(veil, 0, Math.max(pageBottom(), window.scrollY + window.innerHeight));
      place(element, 0, 0);
      const landed = new Promise<boolean>((resolve) => {
        arrived.current = () => resolve(true);
        setTimeout(() => resolve(false), swarm.fallback * 1000);
      });
      router.push(href);
      const reached = await landed;
      arrived.current = null;
      if (mine !== generation) return;
      if (!reached || trim(window.location.pathname) === "") return release();
      await frames(swarm.settle);
      if (mine !== generation) return;
      hold(0);
      busy = false;
      travelling = false;
      void grow();
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchorElement = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchorElement || anchorElement.hasAttribute("download")) return;
      if (anchorElement.target && anchorElement.target !== "_self") return;
      const url = new URL(anchorElement.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (trim(url.pathname) === trim(window.location.pathname)) return;
      if (flight.launch?.(url.pathname + url.search + url.hash)) {
        event.preventDefault();
        return;
      }
      if (still.matches) return;
      if (showsWork(url)) return release();
      event.preventDefault();
      if (!travelling) void travel(url.pathname + url.search + url.hash);
    };

    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      if (!travelling) release();
    };

    const observer = new ResizeObserver(() => {
      if (line !== Infinity && !travelling) hold(line);
    });
    const main = document.getElementById("content");
    if (main) observer.observe(main);

    abandon.current = release;
    document.addEventListener("click", onClick, true);
    window.addEventListener("resize", onResize);

    // Home has its own full-viewport mast construction; preserve the existing page swarm elsewhere.
    if (still.matches || trim(window.location.pathname) === "" || showsWork(window.location)) release();
    else {
      swarmEntry.running = true;
      hold(0);
      busy = true;
      const mine = generation;
      const start = async () => {
        await new Promise((resolve) => setTimeout(resolve, Math.max(0, swarm.boot * 1000 - performance.now())));
        await frames(swarm.settle);
        if (mine !== generation) return;
        busy = false;
        void grow();
      };
      void start();
    }

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("resize", onResize);
    };
  }, [router]);

  return (
    <div aria-hidden className="pointer-events-none absolute top-0 right-sidebar left-0 z-40">
      <div ref={curtain} className="absolute inset-x-0 bg-canvas" style={{ top: 0, height: "100vh" }} />
      <canvas ref={canvas} className="absolute left-0 w-full" style={{ top: 0, height: 0 }} />
    </div>
  );
}
