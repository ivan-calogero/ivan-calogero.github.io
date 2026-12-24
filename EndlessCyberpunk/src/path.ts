import * as T from "three";
// Integrate a unit tangent. One tile stores only displacements, so the
// centreline can keep advancing for arbitrarily many tiles.
const period = 65536,
  step = 2;
const points = new Float64Array((period / step + 1) * 3);
const tangents = new Float64Array(points.length);
const phases = new Float64Array(6);
const tau = (2 * Math.PI) / period;
export function direction(s: number) {
  const a = s * tau;
  const yaw =
    0.32 * Math.sin(a * 111 + phases[0]) +
    0.143 * Math.sin(a * 198 + phases[1]) +
    0.19 * Math.sin(a * 57 + phases[2]);
  const pitch =
    0.071 * Math.sin(a * 101 + phases[3]) +
    0.036 * Math.sin(a * 185 + phases[4]) +
    0.015 * Math.sin(a * 307 + phases[5]);
  return { yaw, pitch };
}
function tangent(s: number) {
  const { yaw, pitch } = direction(s);
  return new T.Vector3(
    -Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    -Math.cos(yaw) * Math.cos(pitch),
  );
}
export function generate(seed: number) {
  for (let i = 0; i < 6; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    phases[i] = (seed / 4294967296) * Math.PI * 2;
  }
  for (let i = 0; i < period / step; i++) {
    tangent(i * step)
      .multiplyScalar(step)
      .toArray(tangents, i * 3);
    const v = tangent(i * step + step / 2);
    for (let k = 0; k < 3; k++)
      points[3 * i + 3 + k] = points[3 * i + k] + v.getComponent(k) * step;
  }
  tangents.set(tangents.subarray(0, 3), tangents.length - 3);
}
export const origin = new T.Vector3();
export function position(s: number, x = 0, height = 0, out = new T.Vector3()) {
  const tile = Math.floor(s / period),
    u = (s - tile * period) / step,
    i = Math.floor(u),
    j = i * 3,
    t = u - i;
  const { yaw } = direction(s);
  // Cubic Hermite with shared tangents, including the tile boundary.
  const blend = t * t * (3 - 2 * t),
    left = t * (1 - t) * (1 - t),
    right = t * t * (t - 1);
  for (let k = 0; k < 3; k++) {
    const j0 = j + k;
    out.setComponent(
      k,
      points[j0] +
        blend * (points[j0 + 3] - points[j0]) +
        left * tangents[j0] +
        right * tangents[j0 + 3] +
        tile * points[points.length - 3 + k],
    );
  }
  out.x += x * Math.cos(yaw);
  out.z -= x * Math.sin(yaw);
  out.y += height;
  return out;
}
export function align(obj: T.Object3D, s: number, x: number, h = 0) {
  position(s, x, h, obj.position).sub(origin);
  const { yaw, pitch } = direction(s);
  obj.rotation.set(pitch, yaw, 0, "YXZ");
}
export const tunnels = (s: number) => [7, 8].includes(Math.floor(s / 64) % 11);
