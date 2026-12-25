"use client";

import { useEffect, useRef } from "react";

type Px = [number, number, string];

const ink = "#1f1f1f";
const snow = "#f9f9f9";
const shade = "#c9d2d9";
const speck = "#dde3e8";
const flake = "#b9c3cb";

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tree(h: number, rnd: () => number): Px[] {
  const out: Px[] = [];
  for (let r = 0; r < h; r++) {
    const y = -h + r;
    if (r >= h - 2) {
      out.push([0, y, ink]);
      continue;
    }
    const t = r % 4;
    const w = Math.round((0.3 + r * 0.14) * (0.6 + 0.2 * t));
    for (let x = -w; x <= w; x++) {
      const capped = (t <= 1 && x <= 0 && rnd() < 0.7) || rnd() < 0.12;
      out.push([x, y, capped ? "#ffffff" : ink]);
    }
  }
  return out;
}

function hut(): Px[] {
  const out: Px[] = [];
  for (let y = -8; y <= -1; y++)
    for (let x = -9; x <= 9; x++) {
      const edge = x === -9 || x === 9 || y === -1;
      out.push([x, y, edge ? ink : y % 2 === 0 ? "#6b4325" : "#8f5d34"]);
    }
  for (let y = -7; y <= -3; y++)
    for (let x = -7; x <= -3; x++) {
      const inner = x > -7 && x < -3 && y > -7 && y < -3;
      out.push([x, y, inner ? "#f4bc52" : ink]);
    }
  for (let y = -6; y <= -1; y++)
    for (let x = 2; x <= 5; x++) out.push([x, y, x === 2 || x === 5 || y === -6 ? ink : "#3b2a1e"]);
  for (let i = 0; i < 7; i++) {
    const y = -9 - i;
    const hw = 12 - i;
    for (let x = -hw; x <= hw; x++) {
      const edge = x === -hw || x === hw || i === 6;
      out.push([x, y, edge ? ink : i === 0 ? "#b7c2ca" : x > hw - 4 ? "#e3e9ee" : "#ffffff"]);
    }
  }
  for (let y = -20; y <= -14; y++)
    for (let x = 5; x <= 8; x++) {
      const edge = x === 5 || x === 8 || y === -19;
      out.push([x, y, y === -20 ? "#ffffff" : edge ? ink : "#7d858c"]);
    }
  return out;
}

const fingers = [
  { dx: -17, h: 12, w: 6, lean: -1 },
  { dx: -5, h: 22, w: 6, lean: -1 },
  { dx: 2, h: 26, w: 6, lean: 0 },
  { dx: 9, h: 19, w: 6, lean: 1 },
];

function hand(): Px[] {
  const out: Px[] = [];
  for (const f of fingers) {
    const joints = [Math.floor(f.h * 0.42), Math.floor(f.h * 0.74)];
    for (let r = 0; r < f.h; r++) {
      const shift = f.lean * (r > joints[1] ? 2 : r > joints[0] ? 1 : 0);
      const tip = r >= f.h - 2;
      for (let x = 0; x < f.w; x++) {
        if (tip && (x === 0 || x === f.w - 1)) continue;
        let c = x < 2 ? "#cf6478" : x === f.w - 1 ? "#7e2639" : "#b0455a";
        if (joints.includes(r)) c = "#7e2639";
        if (r === f.h - 1) c = x < f.w / 2 ? "#e07d8f" : "#b0455a";
        if (x === f.w - 1 && !tip) c = ink;
        out.push([f.dx + shift + x, -1 - r, c]);
      }
      if (tip) out.push([f.dx + shift + f.w - 2, -1 - r, ink]);
    }
  }
  return out;
}

function trimmings(rnd: () => number): Px[] {
  const out: Px[] = [];
  const mushrooms = [-22, -12, 18, 21, 14, -2];
  for (const mx of mushrooms) {
    const my = 1 + Math.floor(rnd() * 3);
    out.push([mx, my, ink], [mx, my - 1, ink], [mx - 1, my - 2, ink], [mx, my - 2, ink], [mx + 1, my - 2, ink]);
  }
  for (let i = 0; i < 9; i++) {
    const x = Math.round((rnd() - 0.5) * 44);
    const y = Math.round(rnd() * 5);
    out.push([x, y, "#b0455a"], [x + 1, y, "#7e2639"]);
  }
  return out;
}

function paint(ctx: CanvasRenderingContext2D, list: Px[], bx: number, by: number) {
  for (const [x, y, c] of list) {
    ctx.fillStyle = c;
    ctx.fillRect(bx + x, by + y, 1, 1);
  }
}

function cast(ctx: CanvasRenderingContext2D, list: Px[], bx: number, by: number) {
  ctx.fillStyle = shade;
  for (const [x, y] of list) {
    const z = Math.max(0, -y);
    ctx.fillRect(bx + x - Math.round(z * 0.45), by + Math.round(z * 0.3), 1, 1);
  }
}

export function SnowField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let size = "";
    let seen = true;

    const build = () => {
      cancelAnimationFrame(frame);
      if (desktop.matches) return;
      const { clientWidth, clientHeight } = canvas.parentElement ?? document.documentElement;
      size = `${clientWidth}x${clientHeight}`;
      const s = Math.max(2, Math.round(clientWidth / 140));
      const W = Math.ceil(clientWidth / s);
      const H = Math.ceil(clientHeight / s);
      canvas.width = W;
      canvas.height = H;
      canvas.style.width = `${W * s}px`;
      canvas.style.height = `${H * s}px`;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const rnd = seeded(20261220);
      const ground = document.createElement("canvas");
      ground.width = W;
      ground.height = H;
      const g = ground.getContext("2d")!;
      g.fillStyle = snow;
      g.fillRect(0, 0, W, H);
      g.fillStyle = speck;
      for (let i = 0; i < (W * H) / 45; i++) g.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * H), 1, 1);

      const handAt = { x: Math.round(W / 2) + 4, y: Math.round(H * 0.5) };
      const hutAt = { x: Math.round(W * 0.27), y: Math.round(H * 0.23) };
      const textTop = H * 0.7;

      const clear = (x: number, y: number) =>
        ((x - handAt.x) / 40) ** 2 + ((y - handAt.y) / 30) ** 2 < 1 ||
        ((x - hutAt.x) / 24) ** 2 + ((y - hutAt.y + 6) / 18) ** 2 < 1 ||
        y > textTop - 8;

      const trees: { x: number; y: number; px: Px[] }[] = [];
      for (let i = 0; i < (W * H) / 230; i++) {
        const x = Math.floor(rnd() * (W + 20)) - 6;
        const y = Math.floor(rnd() * (textTop + 30));
        if (clear(x, y)) continue;
        const edge = Math.min(x, W - x) < W * 0.22 || y < H * 0.12;
        if (!edge && rnd() < 0.8) continue;
        trees.push({ x, y, px: tree(12 + Math.floor(rnd() * 20), rnd) });
      }
      trees.sort((a, b) => a.y - b.y);

      const hutPx = hut();
      const handPx = hand();
      for (const t of trees) cast(g, t.px, t.x, t.y);
      cast(g, hutPx, hutAt.x, hutAt.y);
      cast(g, handPx, handAt.x, handAt.y);
      g.fillStyle = "#e9edf1";
      for (let x = -24; x <= 24; x++) {
        const d = Math.round(3 * Math.sqrt(1 - (x / 25) ** 2));
        g.fillRect(handAt.x + x, handAt.y - 1, 1, d);
      }

      g.fillStyle = "#8d98a1";
      for (let i = 0; i < 40; i++) {
        const t = i / 39;
        const x = hutAt.x + 4 + t * (W * 0.42) + Math.sin(t * 5) * 6;
        const y = hutAt.y + 2 + t * (textTop - hutAt.y - 4);
        if (clear(x, y) && ((x - handAt.x) / 34) ** 2 + ((y - handAt.y + 8) / 22) ** 2 < 1) continue;
        g.fillRect(Math.round(x + (i % 2 ? 1 : -1)), Math.round(y), 1, 1);
      }

      const drawn = [...trees.map((t) => ({ y: t.y, f: () => paint(g, t.px, t.x, t.y) }))];
      drawn.push({ y: hutAt.y, f: () => paint(g, hutPx, hutAt.x, hutAt.y) });
      drawn.push({
        y: handAt.y,
        f: () => {
          paint(g, handPx, handAt.x, handAt.y);
          paint(g, trimmings(rnd), handAt.x, handAt.y);
        },
      });
      drawn.sort((a, b) => a.y - b.y).forEach((d) => d.f());

      const flakes = Array.from({ length: Math.round((W * H) / 90) }, () => ({
        x: rnd() * W,
        y: rnd() * H,
        v: 5 + rnd() * 9,
        p: rnd() * 6.28,
      }));
      const chimney = { x: hutAt.x + 6, y: hutAt.y - 21 };
      const puffs: { x: number; y: number; age: number; p: number }[] = [];
      let last = performance.now();
      let spawn = 0;

      const step = (now: number, dt: number) => {
        ctx.drawImage(ground, 0, 0);
        spawn += dt;
        while (spawn > 0.16) {
          spawn -= 0.16;
          puffs.push({ x: chimney.x, y: chimney.y, age: 0, p: rnd() * 6.28 });
        }
        for (let i = puffs.length - 1; i >= 0; i--) {
          const p = puffs[i];
          p.age += dt / 4.5;
          if (p.age >= 1) {
            puffs.splice(i, 1);
            continue;
          }
          p.y -= dt * 4.5;
          p.x += dt * (2.5 + Math.sin(now / 700 + p.p) * 2);
          const size = 1 + Math.floor(p.age * 3.5);
          ctx.globalAlpha = 0.85 * (1 - p.age);
          ctx.fillStyle = p.age < 0.15 ? "#9aa4ad" : "#c3cbd2";
          ctx.fillRect(Math.round(p.x - size / 2), Math.round(p.y - size / 2), size, size);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = flake;
        for (const f of flakes) {
          f.y += f.v * dt;
          f.x += Math.sin(now / 900 + f.p) * dt * 3 - dt * 1.5;
          if (f.y > H) f.y -= H;
          if (f.x < 0) f.x += W;
          ctx.fillRect(Math.round(f.x), Math.round(f.y), 1, 1);
        }
      };

      if (still.matches) {
        for (let i = 0; i < 40; i++) step(i * 120, 0.12);
        return;
      }
      for (let i = 0; i < 30; i++) step(i * 120, 0.12);
      const loop = (now: number) => {
        if (seen) step(now, Math.min(0.05, (now - last) / 1000));
        last = now;
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    };

    const refit = () => {
      const { clientWidth, clientHeight } = canvas.parentElement ?? document.documentElement;
      if (size !== `${clientWidth}x${clientHeight}`) build();
    };
    const watcher = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
    });

    build();
    watcher.observe(canvas);
    window.addEventListener("resize", refit);
    desktop.addEventListener("change", build);
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      window.removeEventListener("resize", refit);
      desktop.removeEventListener("change", build);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 [image-rendering:pixelated]" />;
}
