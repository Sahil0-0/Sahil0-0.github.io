import * as T from "three";

export function weld(root: T.Object3D) {
  const parents: T.Object3D[] = [];
  root.traverse(object => { if (object.children.some(child => child instanceof T.Mesh)) parents.push(object); });
  for (const parent of parents) {
    const batches = new Map<string, T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[]>();
    for (const child of parent.children) {
      if (!(child instanceof T.Mesh) || child.children.length) continue;
      const material = child.material as T.MeshStandardMaterial;
      if (material.map) continue;
      const key = `${material.side}:${material.flatShading}:${material.userData.loosen ?? ""}:${material.userData.breeze ?? ""}`;
      batches.set(key, [...(batches.get(key) ?? []), child]);
    }
    for (const meshes of batches.values()) {
      const positions: number[] = [], normals: number[] = [], colors: number[] = [], sways: number[] = [];
      for (const mesh of meshes) {
        mesh.updateMatrix();
        const geometry = (mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()).applyMatrix4(mesh.matrix);
        const position = geometry.getAttribute("position"), normal = geometry.getAttribute("normal"), color = mesh.material.color, sway = geometry.getAttribute("sway");
        for (let i = 0; i < position.count; i++) {
          positions.push(position.getX(i), position.getY(i), position.getZ(i));
          normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
          colors.push(color.r, color.g, color.b);
          if (sway) sways.push(sway.getX(i), sway.getY(i));
        }
        geometry.dispose();
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
      geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
      if (sways.length) geometry.setAttribute("sway", new T.Float32BufferAttribute(sways, 2));
      const source = meshes[0].material;
      const material = new T.MeshStandardMaterial({ vertexColors: true, flatShading: source.flatShading, side: source.side });
      material.userData = { ...source.userData };
      for (const mesh of meshes) { parent.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); }
      parent.add(new T.Mesh(geometry, material));
    }
  }
}
