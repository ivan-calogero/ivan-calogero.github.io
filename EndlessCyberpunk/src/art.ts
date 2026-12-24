import * as T from "three";
import { random } from "./game";
export function canvas(
  w: number,
  h: number,
  paint: (c: CanvasRenderingContext2D) => void,
) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  paint(el.getContext("2d")!);
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
export function studio() {
  const rand = random(55);
  const tex = canvas(1024, 512, (c) => {
    c.fillStyle = "#061322";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 350; i++) {
      const x = rand() * 1024,
        y = rand() * 234;
      c.fillStyle = [
        "#243953",
        "#518095",
        "#13202b",
        "#668898",
        "#142035",
        "#b14b38",
      ][i % 6];
      c.fillRect(x, y, rand() * 60, 266 - y);
      for (let j = y; j < 240; j += 7) {
        c.fillStyle = rand() < 0.4 ? "#bdfaff" : "#0a1422";
        c.fillRect(x, j, 22, 2);
      }
    }
    c.fillStyle = "#fff";
    c.fillRect(0, 114, 1024, 16);
    c.fillRect(0, 217, 1024, 4);
  });
  tex.mapping = T.EquirectangularReflectionMapping;
  return tex;
}
export const glow = canvas(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  ["white", "#ffffff60", "#ffffff18", "#ffffff00"].forEach((a, i) =>
    g.addColorStop([0, 0.09, 0.38, 1][i], a),
  );
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
export function halo(
  parent: T.Object3D,
  x: number,
  y: number,
  z: number,
  color: number,
  w: number,
  h: number,
) {
  const s = new T.Sprite(
    new T.SpriteMaterial({
      map: glow,
      color,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  s.scale.set(w, h, 1);
  s.position.set(x, y, z);
  parent.add(s);
  return s;
}
export const box = new T.BoxGeometry();
export function part(
  parent: T.Object3D,
  geo: T.BufferGeometry,
  mat: T.Material,
  x = 0,
  y = 0,
  z = 0,
  w = 1,
  h = 1,
  d = 1,
) {
  const obj = new T.Mesh(geo, mat);
  obj.position.set(x, y, z);
  obj.scale.set(w, h, d);
  parent.add(obj);
  return obj;
}
export const lit = (color: number, intensity = 1) =>
  new T.MeshBasicMaterial({
    color: new T.Color(color).multiplyScalar(intensity),
  });
