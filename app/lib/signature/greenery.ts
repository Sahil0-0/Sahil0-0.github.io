import * as T from "three";
import { rod, type P } from "./hardware";

type Kind = "ovate" | "lobed" | "blade";
export type Sprig = { angle: number; length: number; kind: Kind; width?: number; lean?: number; tone?: number };

const profiles: Record<Kind, [number, number][]> = {
  ovate: [[0, .05], [.1, .58], [.3, 1], [.54, .9], [.78, .48], [1, 0]],
  lobed: [[0, .08], [.05, .7], [.2, 1], [.3, .5], [.46, .82], [.58, .36], [.76, .4], [1, 0]],
  blade: [[0, .55], [.3, 1], [.66, .66], [1, 0]],
};
const breadth: Record<Kind, number> = { ovate: .3, lobed: .42, blade: .085 };
const droop: Record<Kind, number> = { ovate: .2, lobed: .16, blade: .42 };
const tones: [number, number][] = [[0xa3a560, 0x7c8649], [0x8a9a58, 0x5f7647], [0xc0ad68, 0x968a4e], [0x6f8a5c, 0x4d6847]];
const stem = 0x6d6a45, soil = 0x54424c, down = new T.Vector3(0, -1, 0);

function seeded(seed: number) {
  let state = seed * 9301 + 49297;
  return () => (state = (state * 9301 + 49297) % 233280) / 233280;
}

function half(group: T.Object3D, spine: T.Vector3[], edge: T.Vector3[], reach: number[], phase: number, color: number) {
  const points: number[] = [], sway: number[] = [];
  for (let i = 1; i < spine.length; i++) {
    for (const p of [spine[i - 1], edge[i - 1], edge[i], spine[i - 1], edge[i], spine[i]]) points.push(p.x, p.y, p.z);
    for (const at of [i - 1, i - 1, i, i - 1, i, i]) sway.push(reach[at], phase);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geometry.setAttribute("sway", new T.Float32BufferAttribute(sway, 2));
  geometry.computeVertexNormals();
  const material = new T.MeshStandardMaterial({ color, side: T.DoubleSide, flatShading: true });
  material.userData.breeze = true;
  group.add(new T.Mesh(geometry, material));
}

export function leaf(group: T.Object3D, at: P, along: T.Vector3, facing: T.Vector3, length: number, kind: Kind, tone = 0, width = breadth[kind]) {
  const base = new T.Vector3(...at), dir = along.clone().normalize();
  const side = new T.Vector3().crossVectors(dir, facing).normalize(), normal = new T.Vector3().crossVectors(side, dir);
  const spine = profiles[kind].map(([t]) => base.clone().addScaledVector(dir, length * t).addScaledVector(down, length * droop[kind] * t * t));
  const edge = (sign: number) => profiles[kind].map(([, w], i) => spine[i].clone().addScaledVector(side, sign * w * width * length).addScaledVector(normal, -w * width * length * .38));
  const [light, dark] = tones[tone % tones.length];
  const reach = profiles[kind].map(([t]) => t * t * length), phase = base.x * 1.1 + base.y * .8 + Math.sin(base.x * 91 + base.y * 57) * .9;
  half(group, spine, edge(1), reach, phase, light);
  half(group, spine, edge(-1), reach, phase, dark);
}

export function plant(group: T.Object3D, at: P, sprigs: Sprig[], mound = .2) {
  const clump = new T.Mesh(new T.IcosahedronGeometry(mound, 1), new T.MeshStandardMaterial({ color: soil, flatShading: true }));
  clump.scale.set(1.35, .5, .8);
  clump.position.set(...at);
  group.add(clump);
  const root = new T.Vector3(...at), facing = new T.Vector3(0, .12, 1);
  for (const [i, s] of sprigs.entries()) {
    const lean = s.lean ?? .3, along = new T.Vector3(Math.cos(s.angle), Math.sin(s.angle), lean);
    const from = root.clone().add(new T.Vector3(Math.cos(s.angle) * mound * .7, mound * .2, lean * .12));
    if (s.kind === "blade") { leaf(group, from.toArray(), along, facing, s.length, s.kind, s.tone ?? i, s.width); continue; }
    const reach = from.clone().addScaledVector(along.clone().normalize(), s.length * .5);
    rod(group, from.toArray(), reach.toArray(), .014, stem);
    leaf(group, reach.toArray(), along, facing, s.length * .72, s.kind, s.tone ?? i, s.width);
  }
}

export function vine(group: T.Object3D, path: P[], facing: (point: T.Vector3) => T.Vector3, { seed = 1, leaves = 12, size = .24, radius = .016, kind = "ovate" as Kind } = {}) {
  const curve = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p))), random = seeded(seed);
  group.add(new T.Mesh(new T.TubeGeometry(curve, path.length * 7, radius, 5, false), new T.MeshStandardMaterial({ color: stem, flatShading: true })));
  for (let i = 0; i < leaves; i++) {
    const t = (i + .5 + (random() - .5) * .5) / leaves, at = curve.getPointAt(t), out = facing(at).normalize();
    const across = new T.Vector3().crossVectors(curve.getTangentAt(t), out).normalize().multiplyScalar(i % 2 ? 1 : -1);
    const along = across.addScaledVector(down, .35 + random() * .5).addScaledVector(out, .35);
    leaf(group, at.toArray(), along, out, size * (.75 + random() * .55) * (1 - t * .25), kind, Math.floor(random() * tones.length));
  }
}

export function climb(from: number, to: number, turns: number, start: number, radius = .2): P[] {
  const steps = Math.max(8, Math.round(turns * 10));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, angle = start + t * turns * Math.PI * 2;
    return [Math.sin(angle) * radius, from + (to - from) * t, Math.cos(angle) * radius] as P;
  });
}
