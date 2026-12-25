import { drip, fill, passes, red, slab, type Stroke } from "./mural";

const ink = "#17131b", chalk = "#fffaf2", border = 13, pad = 34;

// Same slab lettering as the PORTFOLIO wall, in a 100 × 150 cell per letter.
const glyphs: Record<string, Stroke[]> = {
  S: [[92, 16, 18, 14, 29], [20, 6, 16, 80, 30], [14, 72, 86, 76, 27], [82, 70, 86, 140, 30], [94, 134, 6, 138, 29]],
  C: [[94, 18, 18, 14, 29], [24, 6, 16, 142, 33], [12, 132, 96, 134, 29]],
  R: [[22, 4, 16, 146, 32], [6, 16, 90, 12, 27], [82, 8, 78, 76, 28], [84, 70, 20, 80, 24], [40, 76, 92, 146, 30]],
  O: [[24, 8, 16, 142, 32], [8, 16, 90, 12, 28], [82, 6, 88, 138, 31], [92, 134, 12, 136, 28]],
  L: [[24, 2, 18, 146, 33], [6, 134, 92, 130, 29]],
  A: [[14, 148, 44, 8, 31], [44, 8, 90, 148, 31], [24, 100, 76, 96, 25]],
  H: [[20, 4, 14, 146, 32], [84, 2, 80, 148, 32], [16, 80, 84, 72, 26]],
  E: [[22, 4, 16, 146, 32], [8, 16, 92, 8, 28], [18, 76, 76, 72, 25], [10, 136, 94, 132, 29]],
  D: [[22, 4, 16, 146, 32], [6, 14, 66, 14, 28], [58, 8, 88, 46, 29], [86, 36, 84, 112, 31], [88, 104, 58, 138, 29], [66, 134, 8, 136, 28]],
};

function seeded(seed: number) {
  let state = seed * 9301 + 49297;
  return () => (state = (state * 9301 + 49297) % 233280) / 233280;
}

function sheet(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  return { canvas, ctx: canvas.getContext("2d")! };
}

/** "SCROLL AHEAD" sprayed with the wall's slabs and drips, die-cut as a sticker. */
export function paintScrollSticker(target: HTMLCanvasElement) {
  const random = seeded(29), words = ["SCROLL", "AHEAD"], cell = 118, gap = 58, arrow = 130;
  const width = words.join("").length * cell + gap * words.length + arrow + pad * 2, height = 150 + pad * 2 + 46;
  const art = sheet(width, height), { ctx } = art;
  const placed: Stroke[][] = [];
  let x = pad;
  for (const [w, word] of words.entries()) {
    for (const [i, glyph] of [...word].entries()) {
      const lift = (random() - .5) * 14 + Math.sin((i + w * 3) * 1.3) * 4;
      placed.push(glyphs[glyph].map(([ax, ay, bx, by, size]): Stroke => [x + ax, pad + ay + lift, x + bx, pad + by + lift, size]));
      x += cell;
    }
    x += gap;
  }
  // A fat marker arrow pointing down, the way the page scrolls.
  placed.push([[x + 52, pad + 2, x + 50, pad + 112, 36], [x + 4, pad + 72, x + 52, pad + 142, 32], [x + 52, pad + 142, x + 98, pad + 70, 32]]);
  for (const strokes of placed) {
    ctx.fillStyle = ink;
    for (const [ax, ay, bx, by, size] of strokes) fill(ctx, slab([ax + 7, ay + 9, bx + 7, by + 9, size], 6, random));
    for (const s of strokes) fill(ctx, slab(s, 6, random));
    ctx.fillStyle = red;
    for (const s of strokes) fill(ctx, slab(s, -1, random));
    for (const s of strokes) passes(ctx, s, random);
    ctx.fillStyle = chalk;
    const [ax, ay, bx, by, size] = strokes[0], at = (t: number, side: number): [number, number] => [ax + (bx - ax) * t + side, ay + (by - ay) * t];
    fill(ctx, slab([...at(.08, -size * .2), ...at(.36, -size * .2), 5], 0, random));
  }
  for (const [index, [which, length]] of ([[0, 46], [4, 30], [7, 52], [10, 34]] as const).entries()) {
    const low = placed[which].reduce((found, s) => Math.max(found[1], found[3]) > Math.max(s[1], s[3]) ? found : s);
    const [ax, ay, bx, by, size] = low, end = ay > by ? [ax, ay] : [bx, by];
    drip(ctx, end[0], end[1] + size * .32, length, 11 - index, 0);
  }
  // The white die-cut edge: the artwork's silhouette, stamped around itself.
  const mask = sheet(width, height);
  mask.ctx.drawImage(art.canvas, 0, 0);
  mask.ctx.globalCompositeOperation = "source-in"; mask.ctx.fillStyle = "#fff"; mask.ctx.fillRect(0, 0, width, height);
  target.width = width; target.height = height;
  const out = target.getContext("2d")!;
  for (let i = 0; i < 32; i++) for (const reach of [border, border / 2]) out.drawImage(mask.canvas, Math.cos(i / 16 * Math.PI) * reach, Math.sin(i / 16 * Math.PI) * reach);
  out.drawImage(art.canvas, 0, 0);
}
