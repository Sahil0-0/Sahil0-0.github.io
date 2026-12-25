import * as T from "three";
import type { Seat } from "@/app/lib/flight";
import { buildDisk, buildDiskBack, disposeMast } from "./mast-scene";
import { applyPainterly } from "./painterly-style";
import { weld } from "./weld";

const reach = 3.6;
const poleHeight = 13.4;
const view = new T.Vector3(0.2, 0.73, 15);
const up = new T.Vector3(0, 1, 0);
const side = new T.Vector3(1, 0, 0);

type Pose = { x: number; y: number; unit: number; sharp: number; from: Seat["turn"]; loose: number; angle: number; lean: number };

export type WorkDiskModel = ReturnType<typeof createWorkDisk>;

export function createWorkDisk(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-reach / 2, reach / 2, reach / 2, -reach / 2, 0.1, 60);
  camera.position.copy(view);
  camera.lookAt(0, 0, 0);

  const disk = new T.Group();
  buildDisk(disk);
  buildDiskBack(disk);
  weld(disk);

  const kit = new T.Group();
  const ruler = new T.Mesh(new T.BoxGeometry(0.01, poleHeight, 0.01), new T.MeshStandardMaterial());
  kit.add(disk, ruler);
  applyPainterly(renderer, kit, { loosen: 0.45 });
  kit.remove(ruler);
  disposeMast(ruler);
  scene.add(disk);
  renderer.compile(scene, camera);

  const rest = new T.Quaternion().setFromEuler(new T.Euler(-0.05, 0, 0.07));
  const spin = new T.Quaternion();
  const tip = new T.Quaternion();
  let size = 0;

  return {
    rest,
    draw({ x, y, unit, sharp, from, loose, angle, lean }: Pose) {
      const wanted = Math.round(sharp * reach);
      if (wanted !== size) {
        size = wanted;
        renderer.setSize(size, size, false);
        canvas.style.width = `${size}px`;
        canvas.style.height = `${size}px`;
      }
      canvas.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) scale(${(unit * reach) / size})`;
      spin.setFromAxisAngle(up, angle);
      tip.setFromAxisAngle(side, lean);
      disk.quaternion.copy(from).slerp(rest, loose).premultiply(spin).premultiply(tip);
      renderer.render(scene, camera);
    },
    dispose() {
      disposeMast(disk);
      renderer.dispose();
    },
  };
}
