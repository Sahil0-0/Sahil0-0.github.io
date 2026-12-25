import * as T from "three";

const length = 1.1, decay = .26;
const up = new T.Vector3(0, 1, 0);

export function pluckable(group: T.Group, center: T.Vector3, pitch: number, reach: number) {
  const swing = new T.Group();
  if (group.children.length) swing.add(...group.children);
  group.add(swing);
  const flat = new T.Vector3(center.x, 0, center.z);
  const radius = Math.max(.7, flat.length());
  const along = flat.normalize(), across = new T.Vector3().crossVectors(along, up);
  const pivot = new T.Vector3(0, center.y, 0);
  const bend = new T.Quaternion(), twist = new T.Quaternion();
  let started = -Infinity, moving = false;
  return {
    pluck(now: number) { started = now; moving = true; },
    step(now: number) {
      if (!moving) return false;
      const seconds = (now - started) / 1000;
      moving = seconds < length;
      const wave = moving ? Math.sin(seconds * Math.PI * 2 * pitch) * Math.exp(-seconds / decay) * (1 - seconds / length) : 0;
      bend.setFromAxisAngle(across, wave * reach / radius);
      twist.setFromAxisAngle(along, wave * reach * .3);
      swing.quaternion.copy(bend).multiply(twist);
      swing.position.copy(pivot).sub(pivot.clone().applyQuaternion(swing.quaternion));
      return true;
    },
  };
}
