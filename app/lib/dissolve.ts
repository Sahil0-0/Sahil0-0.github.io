import { coupon } from "@/app/config/coupon";
import { ticket } from "@/app/config/motion";

type Look = {
  icon: string[];
  label: string;
  ink: string;
  seam: string;
  paper: string;
  font: string;
};

type Pose = {
  left: number;
  top: number;
  x: number;
  y: number;
  rotate: number;
  scale: number;
};

type Grain = {
  x: number;
  y: number;
  at: number;
  life: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
  alpha: number;
};

type Cell = {
  x: number;
  y: number;
  at: number;
  grain?: Grain;
};

const random = (min: number, max: number) => min + Math.random() * (max - min);
const drift = (t: number) => 1 - (1 - t) ** 1.6;

function paint(ctx: CanvasRenderingContext2D, look: Look) {
  ctx.fillStyle = look.paper;
  ctx.fill(new Path2D(coupon.paper));
  ctx.strokeStyle = look.seam;
  ctx.lineWidth = coupon.dot;
  ctx.lineCap = "round";
  ctx.setLineDash(coupon.dots);
  ctx.stroke(new Path2D(coupon.seam));
  ctx.setLineDash([]);
  ctx.save();
  ctx.translate(coupon.icon.x, coupon.icon.y);
  ctx.strokeStyle = look.ink;
  ctx.lineWidth = coupon.icon.stroke;
  ctx.lineJoin = "round";
  for (const d of look.icon) ctx.stroke(new Path2D(d));
  ctx.restore();
  ctx.fillStyle = look.ink;
  ctx.font = look.font;
  ctx.letterSpacing = `${parseFloat(coupon.label.tracking) * coupon.label.size}px`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(look.label, coupon.label.x, coupon.label.y);
}

export function dissolve(
  canvas: HTMLCanvasElement,
  look: Look,
  pose: Pose,
  onStart: () => void,
  onDone: () => void,
) {
  const dpr = window.devicePixelRatio || 1;
  const layer = document.createElement("canvas");
  layer.width = Math.ceil(coupon.width * dpr);
  layer.height = Math.ceil(coupon.height * dpr);
  const lctx = layer.getContext("2d", { willReadFrequently: true })!;
  lctx.scale(dpr, dpr);
  paint(lctx, look);
  const pixels = lctx.getImageData(0, 0, layer.width, layer.height).data;

  const angle = (pose.rotate * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const unit = pose.scale;
  const pivotX = pose.left + pose.x * unit;
  const pivotY = pose.top + (coupon.height + pose.y) * unit;
  const toView = (lx: number, ly: number) => {
    const vy = ly - coupon.height;
    return [pivotX + (lx * cos - vy * sin) * unit, pivotY + (lx * sin + vy * cos) * unit];
  };

  const { grain, drift: wind } = ticket;
  const reach = (wind.distance * 1.5 + grain.size[1] + 4) * unit;
  const corners = [toView(0, 0), toView(coupon.width, 0), toView(0, coupon.height), toView(coupon.width, coupon.height)];
  const left = Math.max(0, Math.min(...corners.map((c) => c[0])) - reach);
  const top = Math.max(0, Math.min(...corners.map((c) => c[1])) - reach);
  const right = Math.min(window.innerWidth, Math.max(...corners.map((c) => c[0])) + reach);
  const bottom = Math.min(window.innerHeight, Math.max(...corners.map((c) => c[1])) + reach);
  const width = right - left;
  const height = bottom - top;

  canvas.style.left = `${left}px`;
  canvas.style.top = `${top}px`;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.width = Math.ceil(width * dpr);
  canvas.height = Math.ceil(height * dpr);
  const ctx = canvas.getContext("2d")!;

  const heading = (wind.angle * Math.PI) / 180;
  const ahead = [Math.cos(heading), Math.sin(heading)];
  const sample = (lx: number, ly: number) => {
    const px = Math.min(layer.width - 1, Math.floor(lx * dpr));
    const py = Math.min(layer.height - 1, Math.floor(ly * dpr));
    const i = (py * layer.width + px) * 4;
    return pixels.slice(i, i + 4);
  };

  const cells: Cell[] = [];
  const step = grain.cell;
  let low = Infinity;
  let high = -Infinity;
  for (let ly = 0; ly < coupon.height; ly += step) {
    for (let lx = 0; lx < coupon.width; lx += step) {
      let best: Uint8ClampedArray | undefined;
      let seen = 0;
      for (let sy = 0; sy < step; sy += 1 / dpr) {
        for (let sx = 0; sx < step; sx += 1 / dpr) {
          const p = sample(lx + sx, ly + sy);
          if (p[3] > 24 && Math.random() * ++seen < 1) best = p;
        }
      }
      if (!best) continue;
      const [vx, vy] = toView(lx + step / 2, ly + step / 2);
      const lead = vx * ahead[0] + vy * ahead[1];
      low = Math.min(low, lead);
      high = Math.max(high, lead);
      const cell: Cell = { x: lx, y: ly, at: lead };
      if (Math.random() < grain.shed) {
        const direction = heading + random(-wind.spread, wind.spread);
        const distance = wind.distance * unit * random(0.4, 1);
        cell.grain = {
          x: vx - left,
          y: vy - top,
          at: 0,
          life: random(grain.life[0], grain.life[1]),
          dx: Math.cos(direction) * distance,
          dy: Math.sin(direction) * distance,
          size: random(grain.size[0], grain.size[1]) * unit,
          color: `rgb(${best[0]} ${best[1]} ${best[2]})`,
          alpha: best[3] / 255,
        };
      }
      cells.push(cell);
    }
  }

  const range = high - low || 1;
  for (const cell of cells) {
    const order = 1 - (cell.at - low) / range;
    cell.at = (order * (1 - grain.noise) + Math.random() * grain.noise) * grain.sweep;
    if (cell.grain) {
      cell.grain.at = cell.at;
      cell.grain.life = Math.min(cell.grain.life, 1 - cell.at);
    }
  }
  cells.sort((a, b) => a.at - b.at);
  const grains = cells.flatMap((cell) => (cell.grain ? [cell.grain] : []));

  const duration = ticket.dissolve * 1000;
  let start = 0;
  let frame = 0;
  let cleared = 0;

  const draw = (now: number) => {
    if (!start) {
      start = now;
      onStart();
    }
    const t = Math.min(1, (now - start) / duration);
    while (cleared < cells.length && cells[cleared].at <= t) {
      const cell = cells[cleared++];
      lctx.clearRect(cell.x, cell.y, step, step);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (cleared < cells.length) {
      ctx.save();
      ctx.setTransform(
        dpr * unit * cos,
        dpr * unit * sin,
        -dpr * unit * sin,
        dpr * unit * cos,
        dpr * (pivotX - left + coupon.height * unit * sin),
        dpr * (pivotY - top - coupon.height * unit * cos),
      );
      ctx.drawImage(layer, 0, 0, coupon.width, coupon.height);
      ctx.restore();
    }

    for (const g of grains) {
      if (t < g.at) break;
      const local = (t - g.at) / g.life;
      if (local >= 1) continue;
      const travel = drift(local);
      const size = g.size * (1 - local * 0.5);
      ctx.globalAlpha = g.alpha * (1 - local) ** 1.5;
      ctx.fillStyle = g.color;
      ctx.fillRect(g.x + g.dx * travel - size / 2, g.y + g.dy * travel - size / 2, size, size);
    }
    ctx.globalAlpha = 1;

    if (t < 1) {
      frame = requestAnimationFrame(draw);
      return;
    }
    ctx.clearRect(0, 0, width, height);
    onDone();
  };

  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}
