import type { Spray } from "./wall";

const shell: Record<Spray["paint"], [string, string, string]> = {
  red: ["#f0404a", "#d81f2b", "#96101d"],
  ink: ["#4a4252", "#2a2431", "#121016"],
  chalk: ["#ffffff", "#ece5da", "#b9aeb0"],
};

export function createCan() {
  const at = { x: 0, y: 0, tilt: 0, ready: false };
  return (ctx: CanvasRenderingContext2D, spray: Spray, size: number, now: number, seconds: number) => {
    if (spray.away >= 1) { at.ready = false; return; }
    const before = at.x;
    if (!at.ready) { at.x = spray.x; at.y = spray.y; at.ready = true; }
    const pull = 1 - Math.exp(-seconds * 26);
    at.x += (spray.x - at.x) * pull; at.y += (spray.y - at.y) * pull;
    const speed = seconds ? (at.x - before) / seconds / size : 0;
    at.tilt += (Math.max(-.2, Math.min(.2, speed * .028)) - at.tilt) * (1 - Math.exp(-seconds * 9));
    const sway = Math.sin(now * .0031) * .014 + Math.sin(now * .0073) * .008;
    const [light, body, dark] = shell[spray.paint], u = size / 100;
    ctx.save();
    ctx.translate(at.x + sway * size, at.y + spray.away * size * 5);
    ctx.rotate(-.3 + at.tilt + sway);
    ctx.scale(u, u); ctx.translate(17, 4);
    const box = (x: number, y: number, w: number, h: number, r: number | number[], color: string) => { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
    ctx.shadowColor = "rgba(24,16,28,.34)"; ctx.shadowBlur = 16 * u; ctx.shadowOffsetX = 9 * u; ctx.shadowOffsetY = 14 * u;
    box(-17, 20, 38, 84, [9, 9, 6, 6], body);
    ctx.shadowColor = "transparent";
    box(-17, 20, 9, 84, [9, 0, 0, 6], light); box(9, 20, 12, 84, [0, 9, 6, 0], dark);
    ctx.fillStyle = "#c9c3bb"; ctx.beginPath(); ctx.moveTo(-15, 23); ctx.lineTo(-9, 11); ctx.lineTo(13, 11); ctx.lineTo(19, 23); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8f8790"; ctx.beginPath(); ctx.moveTo(7, 11); ctx.lineTo(13, 11); ctx.lineTo(19, 23); ctx.lineTo(9, 23); ctx.closePath(); ctx.fill();
    box(-17, 22, 38, 4, 2, "#a8a0a4"); box(-17, 99, 38, 5, [1, 1, 5, 5], "#a8a0a4");
    box(-9, -2, 21, 14, [5, 4, 2, 2], "#fbf5ea"); box(5, -2, 7, 14, [0, 4, 2, 0], "#d3c9c4");
    box(-11.5, 1.5, 4, 5, 1.5, "#4a4252");
    box(-17, 46, 38, 31, 0, "#f5ead3"); box(9, 46, 12, 31, 0, "#d8c8b4");
    ctx.strokeStyle = "#2d0a2a"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    for (const x of [-8, 5]) { ctx.beginPath(); ctx.moveTo(x - 3, 55); ctx.lineTo(x + 3, 61); ctx.moveTo(x + 3, 55); ctx.lineTo(x - 3, 61); ctx.stroke(); }
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, 69); ctx.quadraticCurveTo(-3.5, 66, -1.5, 69); ctx.quadraticCurveTo(1, 72, 3.5, 69); ctx.stroke();
    ctx.restore();
  };
}
