import * as T from "three";

export type P = [number, number, number];
const steel = 0xaaa6a2, worn = 0x7f7682, gap = 0x41374c, zinc = 0xc9c3bb;
const up = new T.Vector3(0, 1, 0);

function add(group: T.Object3D, geometry: T.BufferGeometry, color: number, at?: P) {
  const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, flatShading: true }));
  if (at) mesh.position.set(...at);
  group.add(mesh);
  return mesh;
}
const aim = (mesh: T.Object3D, direction: T.Vector3) => mesh.quaternion.setFromUnitVectors(up, direction.clone().normalize());

export function onFace(face: T.Object3D, x: number, y: number, z: number): P {
  return new T.Vector3(x, y, z).applyQuaternion(face.quaternion).add(face.position).toArray();
}

export function rod(group: T.Object3D, from: P, to: P, radius = .055, color = steel) {
  const a = new T.Vector3(...from), delta = new T.Vector3(...to).sub(a);
  const mesh = add(group, new T.CylinderGeometry(radius, radius, delta.length(), 9), color);
  mesh.position.copy(a).addScaledVector(delta, .5);
  aim(mesh, delta);
  return mesh;
}

export function arm(group: T.Object3D, path: P[], radius = .058) {
  for (let i = 1; i < path.length; i++) rod(group, path[i - 1], path[i], radius);
  for (const joint of path.slice(1, -1)) add(group, new T.SphereGeometry(radius * 1.2, 9, 7), worn, joint);
}

export function bolt(group: T.Object3D, at: P, normal: P, radius = .034) {
  const direction = new T.Vector3(...normal).normalize();
  for (const [r, length, lift, color, sides] of [[radius * 1.5, .012, .006, worn, 12], [radius, .032, .026, zinc, 6]] as const) {
    const mesh = add(group, new T.CylinderGeometry(r, r, length, sides), color);
    mesh.position.set(...at).addScaledVector(direction, lift);
    aim(mesh, direction);
  }
}

export function collar(group: T.Object3D, y: number, radius = .215, height = .06, color = worn) {
  add(group, new T.CylinderGeometry(radius, radius, height, 16), color, [0, y, 0]);
}

export function saddle(parent: T.Object3D, y: number, toward: P, height = .2) {
  const group = new T.Group();
  group.position.y = y;
  group.rotation.y = Math.atan2(toward[0], toward[2]);
  parent.add(group);
  collar(group, 0, .212, height, steel);
  for (const edge of [-1, 1]) collar(group, edge * height * .42, .226, .028);
  for (const side of [-1, 1]) {
    add(group, new T.BoxGeometry(.13, height * .86, .085), steel, [side * .25, 0, 0]);
    add(group, new T.BoxGeometry(.135, height * .9, .014), gap, [side * .25, 0, 0]);
    for (const row of [-1, 1]) for (const face of [-1, 1]) bolt(group, [side * .27, row * height * .23, face * .043], [0, 0, face], .022);
  }
  const socket = add(group, new T.CylinderGeometry(.092, .105, .11, 12), worn, [0, 0, .235]);
  socket.rotation.x = Math.PI / 2;
  const length = Math.hypot(toward[0], toward[2]);
  return [toward[0] / length * .27, y, toward[2] / length * .27] as P;
}

export function sleeve(group: T.Object3D, y: number, toward: P, height = .26) {
  collar(group, y, .228, height, steel);
  for (const edge of [-1, 1]) collar(group, y + edge * height * .44, .242, .03, zinc);
  const nipple = add(group, new T.CylinderGeometry(.022, .03, .07, 8), 0xe7b95e, [-.252, y, 0]);
  nipple.rotation.z = Math.PI / 2;
  const length = Math.hypot(toward[0], toward[2]);
  return [toward[0] / length * .22, y, toward[2] / length * .22] as P;
}

export function flange(group: T.Object3D, at: P, into: P, radius = .13) {
  const direction = new T.Vector3(...into).normalize();
  const disc = add(group, new T.CylinderGeometry(radius, radius, .04, 16), steel, at);
  aim(disc, direction);
  const side = new T.Vector3().crossVectors(direction, Math.abs(direction.y) > .9 ? new T.Vector3(1, 0, 0) : up).normalize();
  const other = new T.Vector3().crossVectors(direction, side);
  for (let i = 0; i < 4; i++) {
    const angle = Math.PI / 4 + i * Math.PI / 2;
    const spot = new T.Vector3(...at).addScaledVector(side, Math.cos(angle) * radius * .7).addScaledVector(other, Math.sin(angle) * radius * .7).addScaledVector(direction, -.02);
    bolt(group, spot.toArray(), direction.clone().negate().toArray(), .02);
  }
  const bead = add(group, new T.TorusGeometry(.066, .018, 6, 14), 0xb87a55);
  bead.position.set(...at).addScaledVector(direction, -.028);
  bead.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), direction);
}

export function rail(face: T.Object3D, x: number, y: number, z: number, length: number) {
  add(face, new T.BoxGeometry(length, .11, .07), steel, [x, y, z]);
  for (const end of [-1, 1]) add(face, new T.BoxGeometry(.04, .13, .085), gap, [x + end * length / 2, y, z]);
}

export function brace(group: T.Object3D, from: P, to: P, radius = .03) {
  rod(group, from, to, radius);
  for (const end of [from, to]) add(group, new T.SphereGeometry(radius * 1.9, 8, 6), worn, end);
  const middle = new T.Vector3(...from).lerp(new T.Vector3(...to), .5), along = new T.Vector3(...to).sub(new T.Vector3(...from));
  const turnbuckle = add(group, new T.CylinderGeometry(radius * 1.8, radius * 1.8, .2, 6), zinc);
  turnbuckle.position.copy(middle);
  aim(turnbuckle, along);
}

export function hanger(group: T.Object3D, top: P, eye: P) {
  const ring = (at: P, turn: number) => { add(group, new T.TorusGeometry(.05, .015, 6, 14), zinc, at).rotation.y = turn; };
  add(group, new T.BoxGeometry(.09, .08, .09), worn, top);
  ring([top[0], top[1] - .075, top[2]], 0);
  rod(group, [top[0], top[1] - .11, top[2]], [eye[0], eye[1] + .1, eye[2]], .018, zinc);
  ring([eye[0], eye[1] + .065, eye[2]], Math.PI / 2);
  add(group, new T.BoxGeometry(.11, .07, .05), worn, [eye[0], eye[1] + .005, eye[2]]);
  bolt(group, [eye[0], eye[1], eye[2] + .025], [0, 0, 1], .018);
}

export function cable(group: T.Object3D, points: P[], radius = .026, color = 0x503e5b) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
  add(group, new T.TubeGeometry(curve, points.length * 12, radius, 7, false), color);
  for (const [at, next] of [[points[0], points[1]], [points[points.length - 1], points[points.length - 2]]]) {
    const gland = add(group, new T.CylinderGeometry(radius * 1.9, radius * 1.9, .08, 8), zinc, at);
    aim(gland, new T.Vector3(...next).sub(new T.Vector3(...at)));
  }
}

export function junction(group: T.Object3D, at: P) {
  add(group, new T.BoxGeometry(.3, .36, .14), 0x6d8290, at);
  add(group, new T.BoxGeometry(.24, .3, .02), 0x8ca29a, [at[0], at[1], at[2] + .08]);
  for (const x of [-1, 1]) for (const y of [-1, 1]) bolt(group, [at[0] + x * .085, at[1] + y * .115, at[2] + .09], [0, 0, 1], .014);
}
