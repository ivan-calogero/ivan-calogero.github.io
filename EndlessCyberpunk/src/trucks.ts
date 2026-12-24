import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { box, canvas, lit, part, halo } from "./art";
import { lengths, widths } from "./game";
import { align } from "./path";

const alloy = (color: number, m = 0.65, r = 0.29) =>
  new T.MeshStandardMaterial({ color, metalness: m, roughness: r });
const steel = alloy(0xa6b9c4),
  dark = alloy(0x162334),
  tire = alloy(0x090d11, 0.08, 0.8),
  glass = alloy(0x081722, 0.85, 0.1);
const red = lit(0xff1025, 4),
  amber = lit(0xff872c, 3),
  white = lit(0xd0ffff, 3);
const round = new RoundedBoxGeometry(1, 1, 1, 2, 0.095);
const cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 32),
  ring = new T.TorusGeometry(0.45, 0.034, 6, 40);
const palette = [0x287aab, 0xc3572b, 0x293d53, 0x137680, 0x763955, 0x58526e];
const decals = [
  "KAI   /  EXPRESS",
  "ROOK   LOGISTICS",
  "AXIOM   FREIGHT",
  "HELIOS   H₂",
];
function livery(n: number, v: number) {
  const map = canvas(512, 128, (c) => {
    c.fillStyle = "#0c1722";
    c.fillRect(0, 0, 512, 128);
    c.fillStyle = ["#74faff", "#ffae4d", "#ff477e"][v];
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.moveTo(6 + j * 24, 104);
      c.lineTo(42 + j * 24, 22);
      c.lineTo(59 + j * 24, 22);
      c.lineTo(23 + j * 24, 104);
      c.fill();
    }
    c.font = "italic 900 46px Arial";
    c.fillText(decals[n - 1], 122, 68, 368);
    c.fillStyle = "#e2f5ff";
    c.font = "bold 20px monospace";
    c.fillText("UG   //   09" + n + v + "     CITY   TRANSIT", 125, 104);
  });
  return new T.MeshBasicMaterial({ map });
}
// Bake static parts together once per livery. Clones share buffers and materials.
function bake(group: T.Group) {
  const buckets = new Map<T.Material, T.BufferGeometry[]>();
  for (const child of [...group.children]) {
    if (!(child instanceof T.Mesh)) continue;
    child.updateMatrix();
    const g = child.geometry.index
      ? child.geometry.toNonIndexed()
      : child.geometry.clone();
    g.applyMatrix4(child.matrix);
    if (!buckets.has(child.material)) buckets.set(child.material, []);
    buckets.get(child.material)!.push(g);
    group.remove(child);
  }
  for (const [m, gs] of buckets) part(group, mergeGeometries(gs), m);
}
function build(n: number, v: number) {
  const tractor = new T.Group(),
    cargo = new T.Group();
  const paint = alloy(palette[(n + v * 2 - 1) % 6]),
    trim = lit([0x38eaff, 0xff9634, 0xff3162][v], 2.7),
    badge = livery(n, v);
  const w = widths[n],
    L = lengths[n],
    small = n === 1,
    semi = n === 3,
    tank = n === 4;
  const cab = small ? 2 : semi ? 3.7 : 2.66,
    h = small ? 2.54 : semi ? 3.59 : 3.13;
  const len = L - cab - 0.18,
    tail = len * 0.5,
    r = small ? 0.37 : 0.5;
  function panel(
    g: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    soft = false,
  ) {
    return part(g, soft ? round : box, m, x, y, z, a, b, c);
  }
  function axle(g: T.Group, z: number) {
    panel(g, dark, 0, r, z, w * 0.84, 0.23, 0.26);
    for (const s of [-1, 1]) {
      const x = s * (w / 2 - 0.155);
      part(g, cylinder, tire, x, r, z, 2 * r, 0.32, 2 * r).rotation.z =
        Math.PI / 2;
      part(
        g,
        cylinder,
        steel,
        x + s * 0.16,
        r,
        z,
        1.31 * r,
        0.04,
        1.31 * r,
      ).rotation.z = Math.PI / 2;
      part(
        g,
        cylinder,
        dark,
        x + s * 0.18,
        r,
        z,
        0.82 * r,
        0.06,
        0.82 * r,
      ).rotation.z = Math.PI / 2;
      part(
        g,
        ring,
        trim,
        x + s * 0.186,
        r,
        z,
        r * 1.25,
        r * 1.25,
        r * 1.25,
      ).rotation.y = Math.PI / 2;
      panel(g, dark, x, r * 2 + 0.045, z, 0.35, 0.08, r * 2.35, true);
    }
  }
  panel(tractor, paint, 0, h * 0.54, 0, w * 0.97, h * 0.83, cab, true);
  panel(
    tractor,
    glass,
    0,
    h * 0.704,
    -cab * 0.14,
    w * 0.99,
    h * 0.285,
    cab * 0.76,
    true,
  );
  panel(tractor, paint, 0, h * 0.93, 0, w, h * 0.16, cab, true);
  panel(tractor, trim, 0, h * 1.015, -cab * 0.26, w * 0.7, 0.048, 0.12);
  panel(tractor, dark, 0, 0.65, -cab / 2, w, 0.48, 0.15, true);
  for (let m = 0; m < 7; m++)
    panel(
      tractor,
      steel,
      0,
      0.85 + 0.092 * m,
      -cab / 2 - 0.04,
      w * 0.58,
      0.033,
      0.075,
    );
  for (const s of [-1, 1]) {
    panel(
      tractor,
      white,
      s * w * 0.397,
      0.88,
      -cab / 2 - 0.075,
      0.32,
      0.107,
      0.079,
    );
    panel(
      tractor,
      paint,
      s * w * 0.478,
      h * 0.71,
      -cab * 0.399,
      0.095,
      h * 0.33,
      0.145,
    );
    panel(
      tractor,
      dark,
      s * (w * 0.5 + 0.08),
      h * 0.68,
      -cab * 0.35,
      0.14,
      0.4,
      0.22,
      true,
    );
    panel(tractor, trim, s * w * 0.49, h * 0.51, 0, 0.04, 0.05, cab * 0.85);
    panel(
      tractor,
      steel,
      s * w * 0.47,
      0.55,
      cab * 0.26,
      0.16,
      0.12,
      cab * 0.41,
    );
  }
  axle(tractor, -cab * 0.19);
  if (semi) axle(tractor, cab * 0.32);
  panel(cargo, dark, 0, 0.79, 0, w * 0.78, 0.39, len, true);
  const top = small ? 3.08 : semi ? 4.05 : 3.64;
  if (tank) {
    part(
      cargo,
      cylinder,
      steel,
      0,
      2.25,
      0,
      2.32,
      len - 0.45,
      2.32,
    ).rotation.x = Math.PI / 2;
    for (const s of [-1, 1])
      part(
        cargo,
        new T.SphereGeometry(1, 32, 14),
        steel,
        0,
        2.25,
        s * (tail - 0.24),
        1.16,
        1.16,
        0.27,
      );
    for (let j = 0; j <= 6; j++)
      part(
        cargo,
        ring,
        j % 3 ? dark : trim,
        0,
        2.25,
        (tail - 0.32) * (j / 3 - 1),
        2.52,
        2.52,
        1.5,
      );
    panel(cargo, dark, 0, 3.44, 0, 0.68, 0.12, len - 0.4);
    panel(cargo, amber, 0, 2.51, tail + 0.046, 0.4, 0.4, 0.055).rotation.z =
      Math.PI / 4;
    for (let j = 0; j < 9; j++)
      panel(
        cargo,
        steel,
        -0.76,
        1.23 + j * 0.239,
        tail + 0.06,
        0.37,
        0.036,
        0.056,
      );
    for (const x of [-0.94, -0.58])
      panel(cargo, dark, x, 2.19, tail + 0.08, 0.042, 2.11, 0.04);
  } else {
    panel(cargo, paint, 0, (top + 1) / 2, 0, w, top - 1, len, true);
    panel(
      cargo,
      dark,
      0,
      (top + 1) / 2,
      tail - 0.03,
      w * 0.943,
      top - 1.11,
      0.112,
    );
    for (const s of [-1, 1]) {
      panel(
        cargo,
        paint,
        s * w * 0.228,
        (top + 1) / 2,
        tail + 0.028,
        w * 0.442,
        top - 1.27,
        0.064,
      );
      for (const x of [0.116, 0.405])
        panel(
          cargo,
          steel,
          s * w * x,
          (top + 1) / 2,
          tail + 0.095,
          0.034,
          top - 1.37,
          0.049,
        );
      for (const y of [1.32, top - 0.32])
        panel(cargo, steel, s * w * 0.401, y, tail + 0.138, 0.27, 0.078, 0.04);
      panel(
        cargo,
        trim,
        s * w * 0.46,
        (top + 1) / 2,
        tail + 0.077,
        0.04,
        top - 1.27,
        0.038,
      );
      for (let j = 0; j < len * 2; j++)
        panel(
          cargo,
          dark,
          s * w * 0.5,
          (top + 1) / 2,
          -tail + 0.16 + j * 0.49,
          0.04,
          top - 1.38,
          0.05,
        );
    }
    panel(cargo, trim, 0, top - 0.147, tail + 0.07, w * 0.915, 0.036, 0.04);
  }
  for (const s of [-1, 1]) {
    panel(cargo, steel, s * w * 0.45, 0.68, 0, 0.09, 0.13, len);
    panel(cargo, trim, s * w * 0.49, 1.12, 0, 0.06, 0.06, len);
    for (let j = 0; j < len; j++)
      panel(
        cargo,
        amber,
        s * w * 0.5,
        1.01,
        j - tail + 0.26,
        0.045,
        0.072,
        0.15,
      );
    part(
      cargo,
      new T.PlaneGeometry(
        Math.min(4.5, len * 0.75),
        Math.min(1.13, len * 0.19),
      ),
      badge,
      s * (w * 0.5 + 0.034),
      2.23,
      0,
    ).rotation.y = (s * Math.PI) / 2;
    panel(cargo, tire, s * w * 0.399, 0.38, tail - 0.2, 0.44, 0.61, 0.09);
  }
  part(
    cargo,
    new T.PlaneGeometry(w * 0.598, w * 0.15),
    badge,
    0,
    tank ? 1.87 : top - 0.73,
    tail + 0.16,
  );
  panel(cargo, dark, 0, 0.71, tail, w, 0.45, 0.32, true);
  panel(cargo, steel, 0, 0.39, tail, w * 0.94, 0.092, 0.17);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      panel(
        cargo,
        red,
        s * (w * 0.41 - j * 0.167),
        0.74,
        tail + 0.17,
        0.128,
        v === 1 ? 0.23 : 0.103,
        0.052,
      );
    halo(cargo, s * w * 0.37, 0.74, tail + 0.21, 0xff1423, 1.38, 0.61);
    panel(
      cargo,
      amber,
      s * w * 0.4,
      top - 0.11,
      tail + 0.08,
      0.15,
      0.058,
      0.042,
    );
  }
  axle(cargo, tail - 0.92);
  if (!small) axle(cargo, tail - 2.06);
  if (semi || tank) axle(cargo, tail - 3.2);
  if (semi) axle(cargo, -tail + 0.79);
  bake(tractor);
  bake(cargo);
  return { tractor, cargo, cab, len, L, semi };
}
const models = new Map<number, ReturnType<typeof build>>();
export function truck(n: number, v: number) {
  const key = n * 3 + v;
  if (!models.has(key)) models.set(key, build(n, v));
  const model = models.get(key)!;
  return {
    ...model,
    tractor: model.tractor.clone(),
    cargo: model.cargo.clone(),
  };
}
export function placeTruck(
  m: ReturnType<typeof truck>,
  station: number,
  x: number,
  spin: number,
) {
  const a = station + (m.L - m.cab) / 2,
    b = station - (m.L - m.len) / 2;
  const slope = Math.sin(spin);
  align(
    m.tractor,
    m.semi ? a : station,
    x - (m.semi ? (a - station) * slope : 0),
  );
  align(
    m.cargo,
    m.semi ? b : station,
    x - (m.semi ? (b - station) * slope : 0),
  );
  m.tractor.rotateY(spin);
  m.cargo.rotateY(spin);
  if (!m.semi) {
    m.tractor.translateZ(station - a);
    m.cargo.translateZ(station - b);
  }
}
