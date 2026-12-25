type P = [number, number];
export type Stroke = [number, number, number, number, number];
type Box = [number, number, number, number];
type Ctx = CanvasRenderingContext2D;

export const red = "#e2222d", deep = "#a80f1f", hot = "#ff5a50", ink = "#17131b", chalk = "#fffaf2", marker = "#17132d";

const letters: { tilt: number; strokes: Stroke[]; shine: Stroke[] }[] = [
  { tilt: -.05, strokes: [[24, 4, 14, 152, 32], [2, 18, 96, 4, 26], [86, 4, 76, 86, 27], [84, 76, 20, 97, 25]], shine: [[-3, 3, 38, -2, 7], [33, 57, 58, 47, 5]] },
  { tilt: .03, strokes: [[20, 26, 10, 132, 31], [4, 40, 88, 12, 26], [82, 10, 94, 116, 30], [100, 108, 2, 142, 27]], shine: [[34, 58, 66, 45, 5], [6, 150, 44, 141, 6]] },
  { tilt: -.02, strokes: [[24, 0, 18, 152, 32], [4, 16, 92, 6, 26], [84, 2, 74, 74, 27], [82, 64, 24, 86, 24], [42, 78, 100, 150, 30]], shine: [[36, 44, 60, 38, 5], [102, 128, 112, 143, 6]] },
  { tilt: .04, strokes: [[52, -8, 42, 138, 31], [0, 48, 100, 30, 25], [38, 130, 98, 112, 26]], shine: [[66, 2, 63, 22, 6], [52, 152, 88, 142, 6]] },
  { tilt: -.03, strokes: [[26, 0, 14, 154, 33], [4, 14, 108, 0, 27], [22, 76, 86, 63, 25]], shine: [[42, 39, 92, 31, 6]] },
  { tilt: .02, strokes: [[24, 28, 6, 112, 31], [10, 40, 60, 0, 27], [52, -2, 92, 52, 28], [88, 40, 78, 126, 30], [90, 116, 0, 122, 28]], shine: [[-3, 142, 66, 137, 7], [38, 66, 54, 50, 5]] },
  { tilt: -.02, strokes: [[26, -4, 18, 146, 33], [4, 140, 104, 118, 29]], shine: [[45, 6, 42, 46, 6], [44, 122, 82, 113, 5]] },
  { tilt: .05, strokes: [[42, 44, 32, 136, 32], [26, 12, 58, 6, 29]], shine: [[56, 56, 53, 84, 6]] },
  { tilt: -.04, strokes: [[22, 26, 8, 116, 31], [6, 40, 96, 4, 27], [88, -2, 96, 104, 31], [104, 92, 0, 128, 28]], shine: [[80, -14, 118, 6, 7], [34, 58, 62, 46, 5], [92, 134, 122, 118, 6]] },
];

function seeded(seed: number) {
  let state = seed * 9301 + 49297;
  return () => (state = (state * 9301 + 49297) % 233280) / 233280;
}

export function slab([ax, ay, bx, by, width]: Stroke, grow: number, random: () => number): P[] {
  const length = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / length, dy = (by - ay) / length, half = width / 2 + grow, cut = width * .16;
  const at = (along: number, across: number): P => [ax + dx * along - dy * across, ay + dy * along + dx * across];
  const rim: P[] = [];
  const steps = Math.max(3, Math.round(length / 9));
  for (let i = 0; i <= steps; i++) rim.push(at(-grow + (length + grow * 2) * i / steps - (i ? 0 : cut), -half + (random() - .5) * 1.1));
  for (let i = steps; i >= 0; i--) rim.push(at(-grow + (length + grow * 2) * i / steps + (i === steps ? cut : 0), half + (random() - .5) * 1.1));
  return rim;
}

export function fill(ctx: Ctx, rim: P[]) {
  ctx.beginPath(); rim.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
}

export function passes(ctx: Ctx, [ax, ay, bx, by, width]: Stroke, random: () => number) {
  const length = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / length, dy = (by - ay) / length;
  ctx.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const across = (random() - .5) * width * .7, from = random() * length * .5, to = Math.min(length, from + (.3 + random() * .6) * length);
    ctx.globalAlpha = .05 + random() * .07; ctx.strokeStyle = random() > .45 ? deep : hot; ctx.lineWidth = 3 + random() * 6;
    ctx.beginPath(); ctx.moveTo(ax + dx * from - dy * across, ay + dy * from + dx * across); ctx.lineTo(ax + dx * to - dy * across, ay + dy * to + dx * across); ctx.stroke();
  }
  for (let i = 0; i < 90; i++) {
    const across = (random() - .5) * width * 1.5, along = random() * length;
    ctx.globalAlpha = .12 + random() * .3; ctx.fillStyle = random() > .5 ? deep : red;
    ctx.beginPath(); ctx.arc(ax + dx * along - dy * across, ay + dy * along + dx * across, .12 + random() ** 3 * .6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drip(ctx: Ctx, x: number, y: number, length: number, width: number, slope: number) {
  const half = width / 2, tip = y + length, bead = half * 1.3, wide = half * 2.3, left = y - wide * slope - 1, right = y + wide * slope - 1;
  ctx.fillStyle = red;
  ctx.beginPath(); ctx.moveTo(x - wide, left - 6); ctx.lineTo(x - wide, left); ctx.quadraticCurveTo(x - half * 1.1, y - half * slope + half * .5, x - half, y + half * 3.6);
  ctx.lineTo(x - half * .82, tip - bead * 2.4); ctx.quadraticCurveTo(x - bead, tip - bead * 1.1, x - bead, tip); ctx.arc(x, tip, bead, Math.PI, 0, true);
  ctx.quadraticCurveTo(x + bead, tip - bead * 1.1, x + half * .82, tip - bead * 2.4); ctx.lineTo(x + half, y + half * 3.6);
  ctx.quadraticCurveTo(x + half * 1.1, y + half * slope + half * .5, x + wide, right); ctx.lineTo(x + wide, right - 6); ctx.closePath(); ctx.fill();
}

function scrawl(ctx: Ctx, points: P[], width: number, color: string, random: () => number) {
  ctx.strokeStyle = color; ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (let pass = 0; pass < 5; pass++) {
    const shift = (pass - 2) * width * .2;
    ctx.lineWidth = width * (.3 + random() * .2); ctx.globalAlpha = pass === 2 ? 1 : .8;
    ctx.beginPath();
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1], [bx, by] = points[i], steps = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 34));
      for (let k = i > 1 ? 1 : 0; k <= steps; k++) {
        const t = k / steps, x = ax + (bx - ax) * t + (random() - .5) * width * .22, y = ay + (by - ay) * t + shift + (random() - .5) * width * .22;
        if (i === 1 && !k) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function extent(strokes: Stroke[]): Box {
  const xs: number[] = [], ys: number[] = [];
  for (const [ax, ay, bx, by, width] of strokes) {
    const length = Math.hypot(bx - ax, by - ay), across = Math.abs(by - ay) / length * width / 2, down = Math.abs(bx - ax) / length * width / 2;
    xs.push(ax - across, ax + across, bx - across, bx + across); ys.push(ay - down, ay + down, by - down, by + down);
  }
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

type Sheet = { width: number; height: number; boxes: Box[]; frame: P[]; crown: P[]; };

const landscape: Sheet = {
  width: 2600, height: 1625,
  boxes: [[50, 60, 560, 730], [560, 190, 1085, 720], [1600, 50, 2090, 740], [2080, 80, 2560, 700], [50, 850, 450, 1480], [440, 960, 810, 1440], [800, 820, 1200, 1470], [1960, 900, 2160, 1460], [2150, 850, 2560, 1450]],
  frame: [[36, 1290], [26, 30], [2574, 22], [2566, 1500], [1900, 1540], [1960, 1586], [1290, 1600]],
  crown: [[716, 196], [676, 66], [766, 128], [812, 20], [868, 118], [960, 44], [934, 186], [716, 196]],
};

const portrait: Sheet = {
  width: 1200, height: 2600,
  boxes: [[34, 60, 520, 640], [730, 130, 1166, 640], [34, 720, 540, 1280], [720, 730, 1166, 1270], [34, 1370, 470, 1910], [700, 1390, 1166, 1900], [34, 1990, 430, 2510], [452, 2020, 600, 2500], [730, 2000, 1166, 2500]],
  frame: [[24, 2100], [16, 20], [1184, 14], [1180, 2540], [820, 2560], [860, 2584], [420, 2588]],
  crown: [[850, 138], [826, 44], [892, 92], [940, 16], [986, 88], [1060, 36], [1036, 134], [850, 138]],
};

export type Move = { from: P; to: P; radius: number; start: number; end: number; bend: number; layer: 0 | 1 | 2 | 3; crown?: boolean; frame?: boolean };
const spread = .76, begins = .3, relay = .12, rowOf = (letter: number) => (letter < 4 ? 0 : 1);
const pacing = { fills: .0003, borders: .000104, lights: .000108, trims: .00012 };

function pace(moves: Move[], groups: number[], start: number, scale: number, ready?: number[]) {
  const ends: number[] = [];
  let at = start;
  moves.forEach((move, i) => {
    const fresh = groups[i] !== groups[i - 1];
    if (i) at += (fresh ? 120 : 34) * scale;
    if (fresh) at = Math.max(at, ready?.[groups[i]] ?? 0);
    move.start = at; at += (60 + Math.hypot(move.to[0] - move.from[0], move.to[1] - move.from[1]) ** .8 * 2.2) * scale; move.end = at;
    ends[groups[i]] = at;
  });
  return ends;
}

export function paintMural(tall: boolean) {
  const sheet = tall ? portrait : landscape, random = seeded(17);
  const page = () => {
    const canvas = document.createElement("canvas");
    canvas.width = sheet.width; canvas.height = sheet.height;
    return { canvas, ctx: canvas.getContext("2d")! };
  };
  const colour = page(), detail = page();
  const fills: Move[] = [], borders: Move[] = [], lights: Move[] = [], extras: Move[] = [];
  const order = { fills: [] as number[], borders: [] as number[], lights: [] as number[] };
  const slabs: { index: number; a: P; b: P; half: number }[] = [];
  const step = (from: P, to: P, radius: number, layer: Move["layer"], start = 0, end = 0, bend = 1): Move => ({ from, to, radius, start, end, bend, layer });
  scrawl(detail.ctx, sheet.frame, 15, "#e22246", random);
  for (const [index, { tilt, strokes, shine }] of letters.entries()) {
    const box = sheet.boxes[index], [left, top, right, bottom] = extent(strokes);
    const turn = tilt * .7, sx = (box[2] - box[0]) / (right - left), sy = (box[3] - box[1]) / (bottom - top), cos = Math.cos(turn), sin = Math.sin(turn);
    const place = (x: number, y: number): P => {
      const u = (x - (left + right) / 2) * sx, v = (y - (top + bottom) / 2) * sy;
      return [(box[0] + box[2]) / 2 + u * cos - v * sin, (box[1] + box[3]) / 2 + u * sin + v * cos];
    };
    for (const { ctx } of [colour, detail]) {
      ctx.save(); ctx.translate((box[0] + box[2]) / 2, (box[1] + box[3]) / 2); ctx.rotate(turn); ctx.scale(sx, sy); ctx.translate(-(left + right) / 2, -(top + bottom) / 2);
    }
    colour.ctx.fillStyle = red; colour.ctx.shadowColor = red; colour.ctx.shadowBlur = 58; colour.ctx.globalAlpha = .55;
    for (const s of strokes) fill(colour.ctx, slab(s, -1, random));
    colour.ctx.shadowColor = "transparent"; colour.ctx.globalAlpha = 1;
    for (const s of strokes) fill(colour.ctx, slab(s, 0, random));
    for (const s of strokes) passes(colour.ctx, s, random);
    detail.ctx.fillStyle = ink;
    for (const s of strokes) fill(detail.ctx, slab([s[0] + 5, s[1] + 6, s[2] + 5, s[3] + 6, s[4]], 3.6, random));
    for (const s of strokes) fill(detail.ctx, slab(s, 3.6, random));
    detail.ctx.globalCompositeOperation = "destination-out";
    for (const s of strokes) fill(detail.ctx, slab(s, -1.2, random));
    detail.ctx.globalCompositeOperation = "source-over"; detail.ctx.fillStyle = chalk;
    for (const s of shine) fill(detail.ctx, slab(s, 0, random));
    colour.ctx.restore(); detail.ctx.restore();
    const reach = Math.max(sx, sy);
    for (const [ax, ay, bx, by, width] of strokes) {
      const length = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / length * width / 2, ny = (bx - ax) / length * width / 2, thick = Math.hypot(nx * sx, ny * sy) * 2;
      fills.push(step(place(ax, ay), place(bx, by), thick * spread, 0)); order.fills.push(index);
      borders.push(step(place(ax + nx, ay + ny), place(bx + nx, by + ny), 22 * reach, 1), step(place(bx - nx, by - ny), place(ax - nx, ay - ny), 22 * reach, 1)); order.borders.push(index, index);
      slabs.push({ index, a: place(ax, ay), b: place(bx, by), half: thick / 2 });
    }
    for (const [ax, ay, bx, by, width] of shine) { lights.push(step(place(ax, ay), place(bx, by), width * 1.4 * reach, 2)); order.lights.push(index); }
  }
  const along = (points: P[], radius: number, layer: Move["layer"]) => points.slice(1).map((to, i) => step(points[i], to, radius, layer));
  const crown = along(sheet.crown, 26, 2).map(move => ({ ...move, crown: true })), corner = sheet.frame.slice(0, 3).reverse(), rest = sheet.frame.slice(2);
  const frames = [corner, rest].map(points => along(points, 30, 2).map(move => ({ ...move, frame: true })));
  const row = (moves: Move[], groups: number[], wanted: number): [Move[], number[]] => [moves.filter((_, i) => rowOf(groups[i]) === wanted), groups.filter(letter => rowOf(letter) === wanted)];
  const last = (moves: Move[]) => moves[moves.length - 1].end;
  const filled: number[] = [], bordered: number[] = [], trails: Move[][] = [];
  for (const side of [0, 1]) {
    const [paint, painted] = row(fills, order.fills, side), [line, lined] = row(borders, order.borders, side);
    Object.assign(filled, pace(paint, painted, begins + side * relay, pacing.fills));
    Object.assign(bordered, pace(line, lined, 0, pacing.borders, filled));
    pace(frames[side], frames[side].map(() => 0), last(paint) + relay, pacing.trims);
    if (!side) pace(crown, crown.map(() => 0), last(line) + relay, pacing.trims);
    trails.push([...paint, ...frames[side]], side ? line : [...line, ...crown]);
  }
  const turns = lights.map((_, i) => i).sort((a, b) => bordered[order.lights[a]] - bordered[order.lights[b]] || a - b), glints = turns.map(i => lights[i]);
  pace(glints, turns.map(i => order.lights[i]), 0, pacing.lights, bordered); trails.push(glints);
  const coloured = Math.max(...filled), ends = Math.max(...trails.map(last));
  const passed = (x: number, y: number, { from, to }: Move) => {
    const dx = to[0] - from[0], dy = to[1] - from[1], h = Math.max(0, Math.min(1, ((x - from[0]) * dx + (y - from[1]) * dy) / (dx * dx + dy * dy)));
    return { h, far: Math.hypot(x - from[0] - dx * h, y - from[1] - dy * h) };
  };
  const landed = (x: number, y: number) => Math.min(coloured, ...fills.map(move => {
    const { h, far } = passed(x, y, move);
    return far < move.radius ? move.start + (move.end - move.start) * h : coloured;
  }));
  const inside = ({ a, b, half }: (typeof slabs)[number], x: number, y: number) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy), along = ((x - a[0]) * dx + (y - a[1]) * dy) / length;
    return along > 0 && along < length && Math.abs((y - a[1]) * dx - (x - a[0]) * dy) / length < half;
  };
  const covered = (x: number, y: number) => slabs.some(slab => inside(slab, x, y));
  for (const [index, [left, top, right, bottom]] of sheet.boxes.entries()) {
    const own = slabs.filter(slab => slab.index === index), pools: { x: number; y: number; depth: number; slope: number; score: number }[] = [];
    const edges = new Map<number, { y: number; depth: number }[]>();
    for (let x = Math.ceil(left); x <= right; x += 4) {
      const found: { y: number; depth: number }[] = [];
      let entered = -1;
      for (let y = top - 60; y <= bottom + 60; y += 3) {
        const wet = own.some(slab => inside(slab, x, y));
        if (wet && entered < 0) entered = y;
        if (!wet && entered >= 0) { found.push({ y, depth: y - entered }); entered = -1; }
      }
      edges.set(x, found);
    }
    for (const [x, found] of edges) for (const { y, depth } of found) {
      const side = (shift: number) => edges.get(x + shift)?.find(edge => Math.abs(edge.y - y) < 40);
      const near = side(-16), far = side(16);
      if (!near || !far || covered(x, y + 18) || covered(x, y + 60)) continue;
      pools.push({ x, y, depth, slope: (far.y - near.y) / 32, score: (y - top) / (bottom - top) * 1.2 + Math.min(1, depth / 320) + (y - (near.y + far.y) / 2) / 30 + (y - Math.min(near.y, far.y)) / 60 });
    }
    pools.sort((a, b) => b.score - a.score);
    const chosen: typeof pools = [];
    for (const pool of pools) {
      if (chosen.length === (right - left > 300 ? 3 : 2)) break;
      if (chosen.every(other => Math.abs(other.x - pool.x) > 66)) chosen.push(pool);
    }
    for (const [rank, { x, y, depth, slope }] of chosen.entries()) {
      const width = 13 - rank * 2.2, wanted = (52 + Math.min(300, depth) * .3) * (1 - rank * .24) * (.85 + random() * .3);
      let length = 24;
      while (length < wanted && !covered(x, y + length + 46)) length += 4;
      drip(detail.ctx, x, y, length, width, slope);
      const start = landed(x, y - 8) + .22 + rank * .16;
      extras.push(step([x, y - 6], [x, y + length + width], width * 2.6, 3, start, start + .8 + length / 110, 2.2));
    }
  }
  scrawl(detail.ctx, sheet.crown, 13, marker, random);
  const moves = [...trails.flat(), ...extras];
  return { width: sheet.width, height: sheet.height, colour: colour.canvas, detail: detail.canvas, moves, trails, begins, ends, dry: Math.max(...moves.map(move => move.end)) + .3 };
}
