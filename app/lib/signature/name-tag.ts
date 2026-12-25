import * as T from "three";
import { aliases } from "./sign-art";

type XY = [number, number];

const PLATE = { x: 947, y: 656, width: 1772, world: 2.3 };
const unit = PLATE.world / PLATE.width;
export const nameTagSize = { width: PLATE.world, height: 1183 * unit };

const points = {
  b0: [150, 337, .02], b1: [205, 268, .02], b2: [250, 208, .02], b3: [297, 184, .03],
  t1: [360, 176, 0], t2: [700, 160, -.03], t3: [1035, 145, .01], pk: [1215, 66, .12], t4: [1365, 112, .03],
  r0: [1490, 117, .02], r1: [1600, 200, .02], r2: [1690, 245, .02], r3: [1783, 275, .07], r4: [1795, 505, 0],
  r5: [1812, 640, -.03], r6: [1832, 795, .09], r7: [1795, 910, .02], r8: [1745, 965, .02],
  q1: [1600, 1050, 0], q2: [1350, 1130, -.01], q3: [1190, 1165, .04], q4: [1160, 1135, .03],
  u1: [1100, 1160, 0], u2: [1015, 1222, -.03], u3: [620, 1243, 0],
  s0: [497, 1245, .02], s1: [330, 1196, .02], s2: [198, 1132, .02], s3: [140, 1040, .02], s4: [133, 995, .02],
  l1: [132, 858, -.03], l2: [62, 742, .12], l3: [100, 742, .08], l4: [180, 635, -.01], l5: [160, 555, 0], l6: [138, 553, 0],
  A: [400, 712, .11], B: [620, 490, -.03], D: [930, 300, .045], F: [1240, 465, .14], G: [1250, 1045, .1],
  I: [760, 900, .035], C: [640, 1080, -.035], J: [1600, 560, -.035], M: [1540, 360, 0], N: [950, 1000, -.025],
} satisfies Record<string, [number, number, number]>;

type Point = keyof typeof points;

const facets: [Point[], string?][] = [
  [["l6", "b0", "b1", "b2", "b3", "t1", "t2", "B"]],
  [["t2", "t3", "D", "B"], "rgba(120,20,80,.10)"],
  [["t3", "pk", "F", "D"], "rgba(72,26,104,.34)"],
  [["pk", "t4", "r0", "M", "F"]],
  [["r0", "r1", "r2", "r3", "r4", "M"], "rgba(90,20,90,.14)"],
  [["M", "r4", "r5", "J", "F"]],
  [["J", "r5", "r6", "r7", "r8"], "rgba(104,86,160,.34)"],
  [["J", "r8", "q1", "q2", "G"], "rgba(120,104,176,.16)"],
  [["F", "J", "G"], "rgba(150,136,200,.10)"],
  [["G", "q2", "q3", "q4", "u1"], "rgba(100,82,150,.30)"],
  [["F", "G", "N", "I", "D"]],
  [["D", "I", "A", "B"], "rgba(150,140,205,.09)"],
  [["G", "u1", "u2", "u3", "C", "N"], "rgba(128,110,180,.24)"],
  [["N", "C", "I"], "rgba(128,110,180,.12)"],
  [["I", "C", "A"]],
  [["A", "C", "u3", "s0", "s1", "s2", "s3", "s4", "l1"], "rgba(130,114,184,.20)"],
  [["A", "l1", "l2"], "rgba(96,76,152,.52)"],
  [["A", "l2", "l3"], "rgba(132,116,188,.40)"],
  [["A", "l3", "l4", "l5", "l6", "B"]],
];

const flaps: { fold: XY[]; edge: XY[]; lift: number }[] = [
  { fold: [[150, 337], [205, 268], [250, 208], [297, 184]], edge: [[150, 340], [240, 325], [290, 278], [297, 184]], lift: .13 },
  { fold: [[1490, 117], [1600, 200], [1690, 245], [1783, 275]], edge: [[1490, 120], [1535, 250], [1605, 352], [1783, 278]], lift: .15 },
  { fold: [[133, 995], [140, 1040], [198, 1132], [330, 1196], [497, 1245]], edge: [[133, 995], [212, 1078], [405, 1068], [452, 1118], [497, 1245]], lift: .15 },
  { fold: [[1560, 812], [1745, 965], [1600, 1050], [1350, 1130], [1160, 1140]], edge: [[1555, 815], [1505, 935], [1410, 1032], [1300, 1116], [1160, 1138]], lift: .2 },
];

const glyphs: Record<string, { w: number; strokes: XY[][] }> = {
  A: { w: 1, strokes: [[[0, 1], [.52, 0], [1, 1]], [[.16, .66], [.9, .55]]] },
  B: { w: .85, strokes: [[[.1, 0], [.08, 1]], [[.1, .02], [.8, .1], [.82, .34], [.12, .5], [.95, .66], [.86, .94], [.08, 1]]] },
  C: { w: .85, strokes: [[[.95, .14], [.55, 0], [.15, .2], [0, .55], [.12, .88], [.5, 1], [.95, .84]]] },
  D: { w: .9, strokes: [[[.1, 0], [.08, 1]], [[.08, .02], [.7, .1], [1, .45], [.8, .86], [.08, 1]]] },
  E: { w: .75, strokes: [[[.95, 0], [.1, .04], [.08, 1], [.9, .96]], [[.1, .5], [.75, .46]]] },
  H: { w: .9, strokes: [[[.08, 0], [.04, 1]], [[.96, 0], [.92, 1]], [[.05, .56], [.96, .44]]] },
  I: { w: .3, strokes: [[[.62, 0], [.4, 1]]] },
  L: { w: .72, strokes: [[[.14, 0], [.06, .98], [.95, .9]]] },
  N: { w: 1, strokes: [[[0, 1], [.24, .02], [.74, .98], [1, 0]]] },
  O: { w: .95, strokes: [[[.55, 0], [.15, .18], [0, .6], [.15, .92], [.5, 1], [.85, .8], [1, .4], [.85, .08], [.55, 0]]] },
  S: { w: .82, strokes: [[[.95, .12], [.55, 0], [.14, .14], [.16, .4], [.82, .58], [.9, .84], [.5, 1], [.02, .9]]] },
  Y: { w: .9, strokes: [[[0, 0], [.48, .5], [1, 0]], [[.48, .5], [.42, 1]]] },
  Z: { w: .9, strokes: [[[.04, .06], [.96, 0], [.04, 1], [.98, .92]]] },
};

function random(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}

function trace(ctx: CanvasRenderingContext2D, path: XY[], close = false) {
  ctx.beginPath();
  path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
}

function curve(path: XY[]): XY[] {
  const points = new T.CatmullRomCurve3(path.map(([x, y]) => new T.Vector3(x, y, 0)), false, "centripetal").getPoints(path.length * 8);
  return points.map(p => [p.x, p.y]);
}

function brush(ctx: CanvasRenderingContext2D, path: XY[], width: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  trace(ctx, path);
  ctx.stroke();
}

function drip(ctx: CanvasRenderingContext2D, x: number, y: number, length: number, width: number, color: string) {
  brush(ctx, [[x, y], [x + 1, y + length]], width, color);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x + 1, y + length, width * .85, width, 0, 0, Math.PI * 2);
  ctx.fill();
}

function splatter(ctx: CanvasRenderingContext2D, r: () => number, count: number, box: [number, number, number, number], color: string, size: number) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    ctx.arc(box[0] + r() * box[2], box[1] + r() * box[3], 2 + r() * r() * size, 0, Math.PI * 2);
    ctx.fill();
  }
}

const header: XY[] = [[-40, -40], [1960, -40], [1960, 512], [1795, 505], [1280, 468], [1245, 450], [1200, 466], [640, 492], [138, 556], [-40, 570]];
const border: XY[] = [[165, 552], [188, 632], [110, 745], [182, 855], [192, 1050], [260, 1120], [490, 1192], [1135, 1138], [1250, 1048], [1372, 1086], [1640, 1010], [1752, 912], [1795, 798], [1740, 505]];

function hello(ctx: CanvasRenderingContext2D, r: () => number) {
  const white = "#fffafc";
  const strokes: XY[][] = [
    [[498, 248], [524, 340], [556, 452]],
    [[592, 232], [630, 338], [662, 425]],
    [[540, 362], [628, 330], [722, 310]],
    [[758, 340], [838, 334], [908, 320]],
    [[908, 320], [872, 275], [820, 278], [786, 320], [794, 384], [840, 428], [896, 428], [926, 398]],
    [[1008, 196], [994, 300], [990, 415], [1042, 412], [1090, 402]],
    [[1124, 168], [1146, 290], [1164, 398], [1190, 394], [1214, 376]],
    [[1352, 208], [1290, 224], [1256, 282], [1272, 356], [1320, 400], [1384, 396], [1430, 346], [1436, 272], [1406, 222], [1352, 208]],
  ];
  strokes.forEach((s, i) => brush(ctx, i === 4 || i === 7 ? curve(s) : s, i < 3 ? 44 : 42, white));
  brush(ctx, [[1214, 116], [1262, 166], [1208, 184], [1214, 116]], 15, white);
  brush(ctx, [[1436, 190], [1480, 164], [1470, 228], [1436, 190]], 15, white);
  for (const [x, y, l] of [[524, 420, 42], [662, 420, 26], [868, 340, 34], [858, 428, 14], [1072, 420, 36], [1430, 345, 24], [1286, 330, 20]]) drip(ctx, x, y, l, 9, white);
  splatter(ctx, r, 16, [500, 240, 960, 230], white, 7);
}

function lettering(ctx: CanvasRenderingContext2D, name: string, r: () => number) {
  const ink = "#27102c";
  const lines = name === "codedbysahil" ? ["CODEDBY", "SAHIL"] : [name.toUpperCase()];
  lines.forEach((line, row) => {
    const letters = [...line].map(ch => glyphs[ch] ?? glyphs.O);
    const gap = .14;
    const units = letters.reduce((sum, g) => sum + g.w + gap, -gap);
    const tall = lines.length > 1 ? 232 : 430;
    const room = lines.length > 1 && row ? 860 : 1180;
    const em = Math.min(room / units, tall * .78);
    const stroke = Math.min(lines.length > 1 ? 46 : 82, em * .25);
    let x = 275 + (1240 - em * units) / 2;
    letters.forEach((glyph, i) => {
      const along = (x - 275) / 1240;
      const lift = (.5 - along) * 90;
      const top = (lines.length > 1 ? (row ? 850 : 570) : 600) + lift + (r() - .5) * 26;
      const place = ([u, v]: XY): XY => [x + u * glyph.w * em + (1 - v) * tall * .14 - tall * .07, top + v * tall];
      for (const s of glyph.strokes) brush(ctx, "COS".includes(line[i]) ? curve(s.map(place)) : s.map(place), stroke * (.92 + r() * .18), ink);
      const feet = glyph.strokes.flatMap(s => s).filter(([, v]) => v > .9).map(place);
      feet.slice(0, i % 2 ? 1 : 2).forEach(([dx, dy]) => drip(ctx, dx, dy, (lines.length > 1 ? 18 : 30) + r() * 44, stroke * .17, ink));
      x += (glyph.w + gap) * em;
    });
  });
  splatter(ctx, r, 18, [260, 620, 1380, 480], ink, 14);
}

function face(ctx: CanvasRenderingContext2D, index: number) {
  const r = random(73 + index * 19);
  ctx.fillStyle = "#f6f3f9";
  ctx.fillRect(0, 0, 1920, 1320);
  for (let i = 0; i < 260; i++) {
    ctx.globalAlpha = .03 + r() * .05;
    ctx.fillStyle = i % 3 ? "#9d8cc4" : "#ffffff";
    ctx.beginPath();
    ctx.ellipse(r() * 1920, 500 + r() * 780, 20 + r() * 110, 14 + r() * 60, r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  brush(ctx, border, 32, "#d5204a");
  ctx.save();
  trace(ctx, header, true);
  const red = ctx.createLinearGradient(0, 0, 0, 540);
  red.addColorStop(0, "#a8134c");
  red.addColorStop(1, "#d81c46");
  ctx.fillStyle = red;
  ctx.fill();
  ctx.clip();
  for (let i = 0; i < 1400; i++) {
    const x = r() * r() * 1500;
    const y = r() * r() * 520;
    ctx.globalAlpha = .07 + r() * .12;
    ctx.fillStyle = i % 5 ? "#4f0d48" : "#f0436a";
    ctx.beginPath();
    ctx.ellipse(x, y, 4 + r() * 26, 3 + r() * 16, r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  hello(ctx, r);
  lettering(ctx, aliases[index % aliases.length], r);
  for (const [names, tone] of facets) {
    if (!tone) continue;
    trace(ctx, names.map(n => [points[n][0], points[n][1]] as XY), true);
    ctx.fillStyle = tone;
    ctx.fill();
  }
  for (const [from, to, alpha] of [["pk", "F", .5], ["F", "G", .4], ["D", "I", .22], ["A", "l1", .25], ["I", "C", .25], ["F", "J", .2], ["B", "A", .18]] as [Point, Point, number][]) {
    brush(ctx, [[points[from][0], points[from][1]], [points[to][0], points[to][1]]], 5, `rgba(255,255,255,${alpha})`);
  }
}

function foil(across: number) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, "#57536e");
  g.addColorStop(.35, "#8d8aa4");
  g.addColorStop(.68, "#c7c6d5");
  g.addColorStop(1, "#8f8ca6");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 64);
  const r = random(across);
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,.07)" : "rgba(40,30,70,.07)";
    ctx.fillRect(r() * 256, r() * 64, 20 + r() * 70, 1);
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const material = new T.MeshStandardMaterial({ map, color: 0xffffff, flatShading: false, side: T.DoubleSide });
  material.userData.loosen = 1;
  return material;
}

function world(x: number, y: number, z: number) {
  return new T.Vector3((x - PLATE.x) * unit, (PLATE.y - y) * unit, z);
}

function resample(path: XY[], t: number): XY {
  const lengths = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]));
  let left = t * lengths.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
  const k = lengths[i] ? Math.min(1, left / lengths[i]) : 0;
  return [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k];
}

function geometry(vertices: T.Vector3[], uvs: number[], indices: number[]) {
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices.flatMap(v => [v.x, v.y, v.z]), 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const triangles = facets.flatMap(([names]) => {
  const flat = names.map(n => new T.Vector2(points[n][0], -points[n][1]));
  return T.ShapeUtils.triangulateShape(flat, []).map(t => t.map(i => points[names[i]] as number[]));
});

function surfaceAt(x: number, y: number) {
  let height = -Infinity;
  for (const [a, b, c] of triangles) {
    const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d;
    const v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d;
    const w = 1 - u - v;
    if (u >= -.001 && v >= -.001 && w >= -.001) height = Math.max(height, u * a[2] + v * b[2] + w * c[2]);
  }
  return height;
}

export function crumpledTag(group: T.Group) {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 660;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(.5, .5);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const print = new T.MeshStandardMaterial({ map, color: 0xffffff, flatShading: true });
  print.userData.loosen = .65;
  const back = new T.MeshStandardMaterial({ color: 0x9a97ae, flatShading: true });

  const thickness = .024;
  for (const [names] of facets) {
    const flat = names.map(n => new T.Vector2(points[n][0], -points[n][1]));
    const order = T.ShapeUtils.triangulateShape(flat, []);
    const front = names.map(n => world(points[n][0], points[n][1], points[n][2]));
    const uvs = names.flatMap(n => [points[n][0] / 1920, 1 - points[n][1] / 1320]);
    const facing = order.flatMap(([a, b, c]) => T.ShapeUtils.area([flat[a], flat[b], flat[c]]) > 0 ? [a, b, c] : [a, c, b]);
    group.add(new T.Mesh(geometry(front, uvs, facing), print));
    const rear = front.map(v => v.clone().setZ(v.z - thickness));
    group.add(new T.Mesh(geometry(rear, uvs, facing.map((_, i) => facing[i - (i % 3) + [0, 2, 1][i % 3]])), back));
  }

  const count = new Map<string, number>();
  const edges = facets.flatMap(([names]) => names.map((n, i) => [n, names[(i + 1) % names.length]] as const));
  for (const [a, b] of edges) count.set([a, b].sort().join(), (count.get([a, b].sort().join()) ?? 0) + 1);
  const cut = new T.MeshStandardMaterial({ color: 0xf4f1fa, flatShading: true, side: T.DoubleSide });
  for (const [a, b] of edges) {
    if (count.get([a, b].sort().join()) !== 1) continue;
    const p = world(points[a][0], points[a][1], points[a][2]);
    const q = world(points[b][0], points[b][1], points[b][2]);
    const corners = [p, q, q.clone().setZ(q.z - thickness), p.clone().setZ(p.z - thickness)];
    group.add(new T.Mesh(geometry(corners, [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3]), cut));
  }

  flaps.forEach((flap, f) => {
    const along = 40, across = 16, sweep = 2.1;
    const vertices: T.Vector3[] = [], uvs: number[] = [], indices: number[] = [], lip: T.Vector3[] = [];
    for (let i = 0; i <= along; i++) {
      const t = i / along;
      const from = resample(flap.fold, t), to = resample(flap.edge, t);
      const rise = flap.lift * Math.min(1, Math.sin(Math.PI * t) * 1.7);
      for (let j = 0; j <= across; j++) {
        const u = j / across;
        const k = Math.sin(u * Math.PI / 2);
        const x = from[0] + (to[0] - from[0]) * k;
        const y = from[1] + (to[1] - from[1]) * k;
        const under = surfaceAt(x, y);
        const base = Number.isFinite(under) ? under : surfaceAt(to[0], to[1]);
        const v = world(x, y, (Number.isFinite(base) ? base : 0) + .014 + rise * (1 - Math.cos(u * sweep)) / (1 - Math.cos(sweep)));
        vertices.push(v);
        uvs.push(u, t);
        if (j === across) lip.push(v);
      }
    }
    for (let i = 0; i < along; i++) for (let j = 0; j < across; j++) {
      const a = i * (across + 1) + j, b = a + across + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
    group.add(new T.Mesh(geometry(vertices, uvs, indices), foil(31 + f)));
    const curve = new T.CatmullRomCurve3(lip, false, "catmullrom", .15);
    group.add(new T.Mesh(new T.TubeGeometry(curve, 40, .009, 5, false), cut));
  });

  const redraw = (index: number) => {
    ctx.clearRect(0, 0, 1920, 1320);
    face(ctx, index);
    map.needsUpdate = true;
  };
  redraw(0);
  return { redraw };
}
