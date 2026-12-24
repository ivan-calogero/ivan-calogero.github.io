import * as T from "three";
import { part, lit, box, halo, canvas, glow } from "./art";
const metal = (color: number, metalness = 0.7, roughness = 0.24) =>
  new T.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    side: T.DoubleSide,
  });
const carbon = metal(0x12171e, 0.42, 0.42),
  glass = metal(0x07121b, 0.72, 0.125),
  rim = metal(0x919999),
  rubber = metal(0x090b0f, 0.05, 0.78),
  red = lit(0xff0821, 5);
type Point = [number, number, number];
function skin(rows: number[][]) {
  const path = new T.CatmullRomCurve3(
    rows.map(([z, w, h]) => new T.Vector3(z, w, h)),
  );
  const pts: number[] = [],
    idx: number[] = [];
  const steps = rows.length * 5;
  for (let i = 0; i <= steps; i++) {
    const { x: z, y: w, z: h } = path.getPoint(i / steps);
    const arch = Math.exp(-((Math.abs(z) - 1.4) ** 2) / 0.32);
    const line = [
      [0, h - 0.06],
      [0.44, h - 0.045],
      [0.69, h],
      [0.83, h + 0.045 + arch * 0.055],
      [0.93, h + 0.022],
      [0.99, h - 0.05],
      [1, h - 0.14],
      [0.99, h * 0.61],
      [0.96, 0.29],
      [0.9, 0.18],
      [0, 0.16],
    ];
    const ring = [
      ...line
        .slice(1)
        .reverse()
        .map(([x, y]) => [-x, y]),
      ...line.slice(0, -1),
    ];
    ring.forEach(([x, y], j) => {
      pts.push(x * w, y, z);
      const a = i * 20 + j,
        b = i * 20 + ((j + 1) % 20);
      if (i < steps) idx.push(a, a + 20, b, b, a + 20, b + 20);
    });
  }
  for (let i = 1; i < 19; i++) {
    const k = steps * 20;
    idx.push(0, i, i + 1, k, k + i + 1, k + i);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function canopy() {
  const pts: number[] = [],
    idx: number[] = [];
  for (let i = 0; i <= 32; i++)
    for (let j = 0; j <= 32; j++) {
      const u = i / 32,
        v = j / 16 - 1;
      const a = Math.sin(Math.PI * u) ** 0.82;
      pts.push(
        v * (0.83 - 0.074 * a),
        0.71 + a * 0.535 * (1 - 0.13 * v ** 4 - 0.69 * v ** 16),
        u * 2.9 - 1.42,
      );
      const n = i * 33 + j;
      if (i < 32 && j < 32) idx.push(n, n + 33, n + 1, n + 1, n + 33, n + 34);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const shell = skin([
  [-2.25, 0.84, 0.54],
  [-2.03, 0.984, 0.68],
  [-1.42, 1.015, 0.82],
  [-0.65, 0.96, 0.78],
  [0.4, 0.938, 0.75],
  [1.37, 1.067, 0.87],
  [1.95, 1.052, 0.83],
  [2.21, 0.97, 0.81],
]);
const roof = canopy();
const wheel = new T.CylinderGeometry(0.368, 0.368, 0.294, 48),
  hub = new T.CylinderGeometry(0.25, 0.25, 0.301, 32);
const plate = canvas(256, 64, (c) => {
  c.fillStyle = "#11161a";
  c.fillRect(0, 0, 256, 64);
  c.strokeStyle = "#92afbe";
  c.strokeRect(3, 3, 250, 58);
  c.fillStyle = "#fff";
  c.font = "bold 46px monospace";
  c.fillText("UG · 017", 16, 49);
});
export function coupe() {
  const car = new T.Group(),
    paint = metal(0x49606a, 0.86, 0.137);
  part(car, shell, paint);
  const canopyPanel = part(car, roof, glass);
  function strip(points: Point[], r: number, m: T.Material) {
    part(
      car,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
        24,
        r,
        8,
      ),
      m,
    );
  }
  const brake = lit(0xff0311, 3);
  part(car, box, carbon, 0, 0.585, 2.214, 1.81, 0.32, 0.022);
  part(car, box, carbon, 0, 0.268, 2.18, 1.74, 0.215, 0.145);
  part(
    car,
    new T.PlaneGeometry(0.34, 0.085),
    new T.MeshBasicMaterial({ map: plate }),
    0,
    0.476,
    2.235,
  );
  for (let i = -5; i <= 5; i++)
    part(
      car,
      box,
      carbon,
      i * 0.154,
      0.208,
      2.22,
      0.025,
      0.112,
      0.22,
    ).rotation.x = 0.29;
  for (let i = 0; i < 6; i++)
    part(
      car,
      box,
      carbon,
      0,
      1.186 - i * 0.059,
      0.65 + i * 0.147,
      1.19 + i * 0.04,
      0.028,
      0.1,
    ).rotation.x = 0.37;
  const wheels: T.Mesh[] = [];
  for (const s of [-1, 1]) {
    for (const z of [-1.4, 1.4]) {
      const x = s * (z > 0 ? 0.953 : 0.912);
      const tire = part(car, wheel, rubber, x, 0.359, z);
      tire.rotation.order = "ZXY";
      tire.rotation.z = Math.PI / 2;
      wheels.push(tire);
      part(tire, hub, carbon);
      for (let i = 0; i < 10; i++) {
        const a = i * 0.6283;
        part(
          tire,
          box,
          rim,
          0.14 * Math.cos(a),
          -s * 0.155,
          0.14 * Math.sin(a),
          0.21,
          0.012,
          0.026,
        ).rotation.y = -a + 0.32;
      }
      part(
        tire,
        new T.TorusGeometry(0.252, 0.012, 8, 48),
        rim,
        0,
        -s * 0.16,
      ).rotation.x = 1.57;
      const arch: Point[] = [];
      for (let j = 0; j <= 16; j++) {
        const a = (j * Math.PI) / 16;
        arch.push([
          x + s * 0.113,
          0.34 + 0.397 * Math.sin(a),
          z + 0.404 * Math.cos(a),
        ]);
      }
      strip(arch, 0.025, paint);
    }
    strip(
      [
        [s * 0.82, 0.757, -1.3],
        [s * 0.654, 1.19, -0.27],
        [s * 0.689, 1.18, 0.45],
        [s * 0.82, 0.871, 1.38],
        [s * 0.96, 0.875, 1.91],
      ],
      0.045,
      paint,
    );
    strip(
      [
        [s * 0.94, 0.22, -1],
        [s * 0.981, 0.185, 0.25],
        [s * 1.04, 0.26, 1],
      ],
      0.048,
      carbon,
    );
    strip(
      [
        [s * 0.96, 0.62, 0.75],
        [s * 0.98, 0.54, 0.43],
        [s * 0.96, 0.285, 0.78],
      ],
      0.053,
      carbon,
    );
    part(
      car,
      new T.SphereGeometry(),
      paint,
      s * 1.05,
      0.86,
      -0.59,
      0.138,
      0.059,
      0.075,
    );
    strip(
      [
        [s * 0.11, 0.62, 2.24],
        [s * 0.54, 0.64, 2.24],
        [s * 0.89, 0.693, 2.24],
        [s * 0.98, 0.65, 2.2],
        [s * 1.042, 0.61, 1.96],
      ],
      0.014,
      red,
    );
    strip(
      [
        [s * 0.48, 0.6, 2.24],
        [s * 0.722, 0.595, 2.24],
        [s * 0.905, 0.545, 2.24],
        [s * 0.99, 0.516, 2.18],
      ],
      0.009,
      red,
    );
    for (let i = 0; i < 4; i++)
      strip(
        [
          [s * (0.78 - i * 0.046), 0.688, 2.24],
          [s * (0.73 - i * 0.046), 0.652, 2.24],
        ],
        0.009,
        red,
      );
    halo(car, s * 0.672, 0.646, 2.29, 0xff0525, 1.25, 0.32);
    halo(car, s * 0.744, 0.65, 2.29, 0xff1426, 0.58, 0.56);
    part(
      car,
      new T.TorusGeometry(0.078, 0.014, 12, 32),
      rim,
      s * 0.72,
      0.337,
      2.259,
      1,
      0.77,
      1,
    );
    part(
      car,
      new T.CircleGeometry(0.078, 32),
      lit(0x030507),
      s * 0.72,
      0.337,
      2.258,
      1,
      0.77,
      1,
    );
    strip(
      [
        [s * 0.82, 0.194, 2.19],
        [s * 0.934, 0.29, 2.21],
        [s * 0.975, 0.5, 2.193],
        [s * 0.956, 0.644, 2.202],
      ],
      0.046,
      paint,
    );
    strip(
      [
        [s * 0.37, 0.34, 2.267],
        [s * 0.57, 0.39, 2.264],
        [s * 0.81, 0.416, 2.26],
        [s * 0.91, 0.38, 2.203],
      ],
      0.018,
      paint,
    );
    strip(
      [
        [s * 0.19, 0.28, 2.274],
        [s * 0.52, 0.24, 2.27],
        [s * 0.815, 0.244, 2.26],
        [s * 0.949, 0.295, 2.21],
      ],
      0.017,
      rim,
    );
    for (let j = 0; j < 5; j++)
      part(
        car,
        box,
        carbon,
        s * 0.399,
        0.362 + j * 0.036,
        2.241,
        0.39,
        0.01,
        0.025,
      );
    part(car, box, carbon, s * 0.644, 0.843, 2, 0.046, 0.15, 0.152).rotation.x =
      0.32;
  }
  strip(
    [
      [-1.03, 0.947, 2.065],
      [-0.85, 0.921, 2.11],
      [0, 0.898, 2.134],
      [0.85, 0.921, 2.11],
      [1.03, 0.947, 2.065],
    ],
    0.026,
    carbon,
  );
  part(car, box, brake, 0, 0.863, 2.123, 0.54, 0.019, 0.04);
  // Mechanical details exposed when the car rolls.
  const under = new T.Group();
  car.add(under);
  for (const s of [-1, 1]) {
    part(under, box, rim, s * 0.59, 0.132, 0, 0.056, 0.076, 3.8);
    part(under, box, carbon, s * 0.41, 0.12, 0, 0.18, 0.08, 3.32);
    for (let j = 0; j < 7; j++)
      part(
        under,
        box,
        rim,
        s * 0.41,
        0.074,
        0.97 + j * 0.09,
        0.15,
        0.014,
        0.025,
      );
    strip(
      [
        [s * 0.37, 0.437, -2.262],
        [s * 0.76, 0.502, -2.256],
        [s * 0.897, 0.53, -2.12],
      ],
      0.021,
      lit(0xc9faff, 4),
    );
    part(car, box, carbon, s * 0.51, 0.32, -2.255, 0.53, 0.115, 0.04);
  }
  for (const z of [-1.4, 1.4])
    part(under, box, carbon, 0, 0.123, z, 1.78, 0.09, 0.19);
  const panels = [canopyPanel];
  for (const side of [-1, 1]) {
    const panel = part(
      car,
      box,
      paint,
      side * 0.96,
      0.39,
      -0.06,
      0.075,
      0.29,
      1.78,
    );
    panel.rotation.z = -side * 0.099;
    panels.push(panel);
  }
  return { car, brake, wheels, under, panels };
}
export function shadow(parent: T.Group) {
  const material = new T.MeshBasicMaterial({
    map: glow,
    transparent: true,
    color: 0,
    depthWrite: false,
    opacity: 2.9,
  });
  const mesh = part(parent, new T.PlaneGeometry(5, 9), material, 0, 0.022);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
