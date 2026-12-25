type P = [number, number];
type Anchor = [number, number, number?];

// Hand-set tag strokes in a 60 x 100 box. A third value of 1 marks a sharp corner.
const glyphs: Record<string, Anchor[][]> = {
  A: [[[4,100,1],[30,2,1],[56,100,1]], [[10,70],[50,64]]],
  R: [[[8,100],[8,4,1],[38,2],[55,22],[44,46],[10,52]], [[26,52],[56,100]]],
  T: [[[2,6],[58,4]], [[30,6],[28,100]]],
  S: [[[54,18],[36,3],[14,10],[8,28],[22,46],[44,58],[54,76],[40,95],[16,97],[4,82]]],
  C: [[[56,20],[38,3],[16,10],[5,44],[8,78],[28,97],[54,86]]],
  O: [[[34,2],[12,16],[4,52],[14,90],[40,98],[56,66],[54,26],[34,2],[18,10]]],
  L: [[[8,2],[6,98,1],[54,92]]],
  H: [[[8,2],[6,100]], [[52,0],[54,100]], [[8,52],[52,48]]],
  E: [[[54,6],[12,8,1],[8,52],[10,94,1],[54,92]], [[8,50],[42,48]]],
  D: [[[8,2],[6,98]], [[8,6],[36,4],[56,38],[48,82],[10,96]]],
};

export type Tag = {
  letters: { ch: string; x: number; y: number; w: number; h: number }[];
  width: number;
  color: string;
  halo: string;
  outline?: string;
  outlineGrow?: number;
  shine: string;
  speed: number;
  start: number;
  dripLength: number;
  dripCount: number;
  slant?: number;
  seed: number;
};

export function row(text: string, x: number, y: number, w: number, h: number, gap: number) {
  const chars = [...text], lw = (w - gap * (chars.length - 1)) / chars.length;
  return chars.map((ch, i) => ({ ch, x: x + i * (lw + gap), y, w: lw, h }));
}
export function column(text: string, x: number, y: number, w: number, h: number, gap: number) {
  return [...text].map((ch, i) => ({ ch, x, y: y + i * (h + gap), w, h }));
}

function random(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}
const clamp = (v: number) => Math.max(0, Math.min(1, v));

function sample(anchors: Anchor[], step = 3): P[] {
  const n = anchors.length, out: P[] = [];
  const tangent = (i: number): P => {
    if (anchors[i][2]) return [0, 0];
    const a = anchors[Math.max(0, i - 1)], b = anchors[Math.min(n - 1, i + 1)];
    return [(b[0] - a[0]) * .5, (b[1] - a[1]) * .5];
  };
  for (let i = 0; i < n - 1; i++) {
    const a = anchors[i], b = anchors[i + 1], ta = tangent(i), tb = tangent(i + 1);
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
      out.push([h00 * a[0] + h10 * ta[0] + h01 * b[0] + h11 * tb[0], h00 * a[1] + h10 * ta[1] + h01 * b[1] + h11 * tb[1]]);
    }
  }
  const last = anchors[n - 1]; out.push([last[0], last[1]]);
  return out;
}

type Stroke = { pts: P[]; cum: number[]; length: number; t0: number; t1: number; tag: Tag };
type Drip = { x: number; y: number; length: number; width: number; t0: number; duration: number; phase: number; tag: Tag };
type Fleck = { x: number; y: number; r: number; a: number; t: number; tag: Tag };

/** Marker-and-spray tags that are painted stroke by stroke, with paint that
 * pools where a line sits flat or ends and then runs down the surface. */
export function createGraffiti(tags: Tag[]) {
  const strokes: Stroke[] = [], drips: Drip[] = [], flecks: Fleck[] = [];
  let duration = 0;
  for (const tag of tags) {
    const r = random(tag.seed);
    let clock = tag.start;
    const tagDrips: Drip[] = [];
    for (const letter of tag.letters) {
      const set = glyphs[letter.ch.toUpperCase()]; if (!set) continue;
      const tilt = (r() - .5) * .07, cx = letter.x + letter.w / 2, cy = letter.y + letter.h / 2, lean = tag.slant ?? -.1;
      for (const raw of set) {
        const anchors: Anchor[] = raw.map(([px, py, corner]) => {
          const jx = (r() - .5) * 3.2, jy = (r() - .5) * 3.2;
          let x = letter.x + (px + jx) / 60 * letter.w, y = letter.y + (py + jy) / 100 * letter.h;
          x += (50 - py) / 100 * letter.h * -lean;
          const dx = x - cx, dy = y - cy;
          return [cx + dx * Math.cos(tilt) - dy * Math.sin(tilt), cy + dx * Math.sin(tilt) + dy * Math.cos(tilt), corner];
        });
        const pts = sample(anchors), cum = [0];
        for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const length = cum[cum.length - 1], t0 = clock, t1 = clock + length / tag.speed;
        const stroke: Stroke = { pts, cum, length, t0, t1, tag };
        strokes.push(stroke); clock = t1 + .05;
        for (let i = 0; i < pts.length; i += 3) {
          const along = cum[i] / length, [x, y] = pts[i];
          const dx = pts[Math.min(pts.length - 1, i + 2)][0] - pts[Math.max(0, i - 2)][0], dy = pts[Math.min(pts.length - 1, i + 2)][1] - pts[Math.max(0, i - 2)][1];
          const nx = -dy, ny = dx, n = Math.hypot(nx, ny) || 1;
          for (let k = 0; k < 2; k++) {
            if (r() > .62) continue;
            const side = (r() < .5 ? -1 : 1) * tag.width * (.55 + r() * .65);
            flecks.push({ x: x + nx / n * side + (r() - .5) * 3, y: y + ny / n * side + (r() - .5) * 3, r: .5 + r() * 1.6, a: .22 + r() * .4, t: t0 + (t1 - t0) * along, tag });
          }
        }
        // Paint pools on near-flat runs and on the lowest points of curves.
        for (let i = 4; i < pts.length - 4; i++) {
          const dx = pts[i + 3][0] - pts[i - 3][0], dy = pts[i + 3][1] - pts[i - 3][1];
          const flat = Math.abs(dy) < Math.abs(dx) * .4;
          const low = pts[i][1] >= pts[i - 4][1] && pts[i][1] >= pts[i + 4][1] && pts[i][1] > pts[Math.max(0, i - 9)][1] + 1.5 && pts[i][1] >= pts[Math.min(pts.length - 1, i + 9)][1];
          if (!(low && r() < .55) && !(flat && r() < .06)) continue;
          pushDrip(pts[i][0], pts[i][1], t0 + (t1 - t0) * cum[i] / length);
        }
        const end = pts[pts.length - 1], before = pts[Math.max(0, pts.length - 8)];
        if (end[1] - before[1] > 4 && r() < .75) pushDrip(end[0], end[1], t1);
      }
    }
    function pushDrip(x: number, y: number, time: number) {
      if (tagDrips.length >= tag.dripCount) return;
      if (tagDrips.some(d => Math.abs(d.x - x) < tag.width * 1.15 && Math.abs(d.y - y) < tag.width * 2.4)) return;
      const length = tag.width * .5 + (tag.dripLength - tag.width * .5) * r() ** 2.1;
      const drip: Drip = { x: x + (r() - .5) * tag.width * .5, y: y + tag.width * .34, length, width: Math.max(3, tag.width * (.3 + r() * .2)), t0: time + .2 + r() * .75, duration: .7 + length / 105, phase: r() * 6.28, tag };
      tagDrips.push(drip); drips.push(drip);
    }
    duration = Math.max(duration, clock);
  }
  for (const d of drips) duration = Math.max(duration, d.t0 + d.duration);
  const pathTo = (ctx: CanvasRenderingContext2D, s: Stroke, progress: number) => {
    const reach = s.length * progress;
    ctx.beginPath(); ctx.moveTo(s.pts[0][0], s.pts[0][1]);
    for (let i = 1; i < s.pts.length; i++) {
      if (s.cum[i] <= reach) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
      else {
        const f = (reach - s.cum[i - 1]) / Math.max(.0001, s.cum[i] - s.cum[i - 1]);
        ctx.lineTo(s.pts[i - 1][0] + (s.pts[i][0] - s.pts[i - 1][0]) * f, s.pts[i - 1][1] + (s.pts[i][1] - s.pts[i - 1][1]) * f); break;
      }
    }
  };
  const tip = (s: Stroke, progress: number): P => {
    const reach = s.length * progress;
    for (let i = 1; i < s.pts.length; i++) if (s.cum[i] >= reach) return s.pts[i];
    return s.pts[s.pts.length - 1];
  };
  const draw = (ctx: CanvasRenderingContext2D, t: number) => {
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    const active = strokes.filter(s => t > s.t0);
    for (const s of active) if (s.tag.outline) {
      ctx.strokeStyle = s.tag.outline; ctx.lineWidth = s.tag.width + (s.tag.outlineGrow ?? 7);
      pathTo(ctx, s, clamp((t - s.t0) / (s.t1 - s.t0))); ctx.stroke();
    }
    for (const f of flecks) if (t >= f.t) { ctx.globalAlpha = f.a; ctx.fillStyle = f.tag.color; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill(); }
    ctx.globalAlpha = 1;
    for (const s of active) {
      const p = clamp((t - s.t0) / (s.t1 - s.t0));
      ctx.save(); ctx.shadowColor = s.tag.halo; ctx.shadowBlur = s.tag.width * .62; ctx.strokeStyle = s.tag.color; ctx.lineWidth = s.tag.width;
      pathTo(ctx, s, p); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = s.tag.color; ctx.lineWidth = s.tag.width * .96; pathTo(ctx, s, p); ctx.stroke();
    }
    for (const d of drips) {
      if (t < d.t0) continue;
      const u = clamp((t - d.t0) / d.duration), len = d.length * (1 - (1 - u) ** 2.6), w = d.width;
      ctx.fillStyle = d.tag.color; ctx.strokeStyle = d.tag.color; ctx.lineWidth = w;
      ctx.beginPath(); ctx.arc(d.x, d.y - 1, w * .74, 0, 6.2832); ctx.fill();
      if (len < 1.5) continue;
      const run: P[] = [], reachY = Math.max(len, 1);
      for (let y = 0; y < len; y += 4) run.push([d.x + Math.sin((d.y + y) * .045 + d.phase) * w * .16, d.y + y]);
      run.push([d.x + Math.sin((d.y + len) * .045 + d.phase) * w * .16, d.y + len]);
      const half = (p: P) => w * (.66 - .2 * (p[1] - d.y) / reachY);
      ctx.beginPath(); ctx.moveTo(run[0][0] - half(run[0]), run[0][1]);
      for (const p of run) ctx.lineTo(p[0] - half(p), p[1]);
      for (let i = run.length - 1; i >= 0; i--) ctx.lineTo(run[i][0] + half(run[i]), run[i][1]);
      ctx.closePath(); ctx.fill();
      const end = run[run.length - 1], bulb = w * (.6 + .24 * Math.min(1, len / 45));
      ctx.beginPath(); ctx.arc(end[0], end[1], bulb, 0, 6.2832); ctx.fill();
      if (len > 10) { ctx.strokeStyle = d.tag.shine; ctx.lineWidth = Math.max(1, w * .24); ctx.beginPath(); ctx.moveTo(d.x - w * .2, d.y + 2); ctx.lineTo(d.x - w * .2, d.y + len - w * .35); ctx.stroke(); }
    }
    // A short-lived cloud of mist travels with each nozzle.
    for (const s of strokes) {
      if (t < s.t0 || t > s.t1) continue;
      const [x, y] = tip(s, clamp((t - s.t0) / (s.t1 - s.t0))), reach = s.tag.width * 1.5;
      const g = ctx.createRadialGradient(x, y, 0, x, y, reach);
      g.addColorStop(0, s.tag.halo + "66"); g.addColorStop(1, s.tag.halo + "00");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, reach, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  };
  return { duration: duration + .1, draw };
}
