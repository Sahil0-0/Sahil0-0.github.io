import { showcase } from "@/app/config/motion";

export type Curve = { width: number; height: number; radius: number; depth: number; center: number; bend: number };

export function curveFor(width: number, height: number): Curve {
  const { radius, depth, center, bend } = showcase.curve;
  return { width, height, radius: radius * width, depth: depth * width, center: center * width, bend };
}

export function project(curve: Curve, along: number) {
  const { radius, depth, center, bend } = curve;
  const turn = Math.min(Math.abs(along) / radius, bend);
  const rest = Math.abs(along) - turn * radius;
  const side = radius * Math.sin(turn) + rest * Math.cos(turn);
  const away = radius * (1 - Math.cos(turn)) + rest * Math.sin(turn);
  const scale = depth / (depth + away);
  return { x: center + Math.sign(along) * side * scale, scale };
}

export function unproject(curve: Curve, x: number) {
  let low = -4 * curve.radius;
  let high = 4 * curve.radius;
  for (let step = 0; step < 32; step++) {
    const middle = (low + high) / 2;
    if (project(curve, middle).x < x) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}
