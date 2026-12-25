import { ledDigits, type LedFace } from "@/app/lib/signature/sign-art";

const letters: Record<string, number[]> = {
  A: [0x7c, 0x12, 0x11, 0x12, 0x7c], B: [0x7f, 0x49, 0x49, 0x49, 0x36], C: [0x3e, 0x41, 0x41, 0x41, 0x22],
  D: [0x7f, 0x41, 0x41, 0x41, 0x3e], E: [0x7f, 0x49, 0x49, 0x49, 0x41], F: [0x7f, 0x09, 0x09, 0x09, 0x01],
  G: [0x3e, 0x41, 0x41, 0x51, 0x73], H: [0x7f, 0x08, 0x08, 0x08, 0x7f], I: [0x41, 0x7f, 0x41],
  J: [0x20, 0x40, 0x41, 0x3f, 0x01], K: [0x7f, 0x08, 0x14, 0x22, 0x41], L: [0x7f, 0x40, 0x40, 0x40, 0x40],
  M: [0x7f, 0x02, 0x1c, 0x02, 0x7f], N: [0x7f, 0x04, 0x08, 0x10, 0x7f], O: [0x3e, 0x41, 0x41, 0x41, 0x3e],
  P: [0x7f, 0x09, 0x09, 0x09, 0x06], Q: [0x3e, 0x41, 0x51, 0x21, 0x5e], R: [0x7f, 0x09, 0x19, 0x29, 0x46],
  S: [0x26, 0x49, 0x49, 0x49, 0x32], T: [0x03, 0x01, 0x7f, 0x01, 0x03], U: [0x3f, 0x40, 0x40, 0x40, 0x3f],
  V: [0x1f, 0x20, 0x40, 0x20, 0x1f], W: [0x3f, 0x40, 0x38, 0x40, 0x3f], X: [0x63, 0x14, 0x08, 0x14, 0x63],
  Y: [0x03, 0x04, 0x78, 0x04, 0x03], Z: [0x61, 0x59, 0x49, 0x4d, 0x43], "&": [0x36, 0x49, 0x56, 0x20, 0x50],
  "'": [0x07], "-": [0x08, 0x08, 0x08, 0x08], ".": [0x60, 0x60], "!": [0x5f], "?": [0x02, 0x01, 0x59, 0x09, 0x06],
  "(": [0x1c, 0x22, 0x41], ")": [0x41, 0x22, 0x1c], ",": [0x50, 0x30], "/": [0x20, 0x10, 0x08, 0x04, 0x02], ":": [0x14], " ": [0, 0],
};
for (const digit of "0123456789") letters[digit] = [0, 1, 2, 3, 4].map((x) => ledDigits[digit].reduce((bits, row, y) => bits | (row[x] === "1" ? 1 << y : 0), 0));

export const barCount = 7;
const beatTime = 860;
const heartTime = beatTime * 7;
const barsTime = beatTime * 6;
const held = heartTime + barsTime;
const morph = 720;
const turnover = 320;
const column = 67;
const across = 31;
const red = [255, 75, 92];
const amber = [255, 208, 131];
const redCore = [255, 179, 176];
const amberCore = [255, 244, 199];

const written = new Map<string, number[]>();
function write(text: string) {
  let columns = written.get(text);
  if (!columns) {
    const plain = text.normalize("NFKD").replace(/[\u2018\u2019]/g, "'").replace(/[\u2013\u2014]/g, "-").toUpperCase();
    const known = [...plain].filter((letter) => letters[letter]);
    columns = known.some((letter) => /[A-Z0-9]/.test(letter)) ? known.flatMap((letter) => [...letters[letter], 0]) : [];
    written.clear();
    written.set(text, columns);
  }
  return columns;
}

function heartEdge(x: number, y: number) {
  const side = Math.abs(x);
  if (side + y > 1) return Math.hypot(side - 0.25, y - 0.75) - Math.SQRT2 / 4;
  const foot = Math.max(side + y, 0) / 2;
  return Math.min(Math.hypot(side, y - 1), Math.hypot(side - foot, y - foot)) * Math.sign(side - y);
}

function barsEdge(x: number, y: number, halves: number[]) {
  const near = Math.max(0, Math.min(barCount - 1, Math.round(x / 3 + 3)));
  return Math.max(Math.abs(x - (near - 3) * 3) - 0.5, Math.abs(y) - halves[near] - 0.5);
}

const smooth = (t: number) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const mix = (from: number[], to: number[], k: number) => from.map((value, i) => Math.round(value + (to[i] - value) * k)).join();
const round = (value: number) => Math.round(value * 12) / 12;

function shape(size: number, halves: number[], turned: number, shown: number): LedFace {
  const scale = round(size), k = Math.round(turned * 60) / 60, seen = Math.round(shown * 30) / 30;
  const bars = halves.map((half) => round(half * seen));
  const lamp = mix(red, amber, k);
  return {
    key: `${k < 1 ? scale : ""}:${k > 0 ? bars : ""}:${k}:${seen}`,
    color: { lamp: `rgb(${lamp})`, core: `rgb(${mix(redCore, amberCore, k)})`, glow: `rgb(${lamp},.25)` },
    lit: (x, y) => {
      if (!seen || scale < 1 && k < 1) return 0;
      const heart = k < 1 ? heartEdge(x / scale, 0.57 - y / scale) * scale : 0;
      const edge = heart * (1 - k) + (k > 0 ? barsEdge(x, y, bars) * k : 0);
      return Math.max(0, Math.min(1, 0.5 - edge)) * (k > 0 ? seen : 1);
    },
  };
}

const bump = (at: number, middle: number, width: number) => Math.exp(-(((at - middle) / width) ** 2));
const steady = (at: number) => 4 * bump(at / beatTime % 1, 0.3, 0.1) + 2.2 * bump(at / beatTime % 1, 0.58, 0.12);
const wave = (at: number) => Array.from({ length: barCount }, (_, i) => 4.5 - 2.5 * Math.cos(at / 123 + (i + 1) * 1.36));

export type SongPulse = { beat: number; levels: number[] };

export function songFace(now: number, { still, text, pulse }: { still: boolean; text: string; pulse: SongPulse | null }): LedFace {
  if (still) return shape(17, [], 0, 1);
  const columns = pulse ? [] : write(text);
  const at = now % (held + (columns.length && (columns.length + across) * column));
  if (at >= held) {
    const shift = Math.floor((at - held) / column) - across;
    return { key: `${text}:${shift}`, lit: (x, y) => y >= -3 && y <= 3 && ((columns[x + 15 + shift] ?? 0) >> (y + 3) & 1) === 1 };
  }
  const shown = columns.length ? smooth(at / turnover) * smooth((held - at) / turnover) : 1;
  const turned = smooth((at - heartTime) / morph) * (columns.length ? 1 : smooth((held - at) / morph));
  const size = pulse ? 14.5 + Math.max(6 * pulse.beat, steady(at) / 2) : 15.5 + steady(at);
  const halves = pulse ? pulse.levels.map((level, i) => level * (9.5 - Math.abs(i - 3))) : wave(now);
  return shape(size * shown, halves, turned, shown);
}
