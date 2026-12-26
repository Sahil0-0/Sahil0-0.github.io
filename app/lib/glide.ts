import { showcase } from "@/app/config/motion";

export type Mark = { x: number; y: number; at: number };

export function throwSpeed(trail: Mark[], at: number) {
  const moved = trail.some((mark) => Math.hypot(mark.x - trail[0].x, mark.y - trail[0].y) > showcase.click);
  const recent = trail.filter((mark) => at - mark.at < showcase.window * 1000);
  const time = recent.length > 1 ? (recent[recent.length - 1].at - recent[0].at) / 1000 : 0;
  if (!moved || time <= 0) return { x: 0, y: 0 };
  return {
    x: (recent[recent.length - 1].x - recent[0].x) / time,
    y: (recent[recent.length - 1].y - recent[0].y) / time,
  };
}

export function coast(speed: number, seconds: number) {
  const left = Math.exp(-seconds / showcase.glide);
  const next = speed * left;
  return { by: speed * showcase.glide * (1 - left), speed: Math.abs(next) < showcase.rest ? 0 : next };
}
