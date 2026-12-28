import { blackwell } from "./blackwell";
import { depot } from "./depot";
import { outside } from "./places";
import { buildNorth } from "./north";
import * as T from "three";
import { scene, cfg } from "./render";
import { names, type Area } from "./places";
import { furnish } from "./interiors";
export type { Area };
const areas = Object.keys(names) as Area[];
export const rooms = Object.fromEntries(
  areas.map((a) => [a, new T.Group()]),
) as Record<Area, T.Group>;
scene.add(...Object.values(rooms));
let area: Area = "street",
  root: T.Object3D = rooms.street;
export const solids: Record<Area, number[][]> = Object.fromEntries(
  areas.map((a) => [a, [] as number[][]]),
) as Record<Area, number[][]>;
function block(x: number, z: number, w: number, d: number) {
  solids[area].push([x, z, w / 2 + 0.24, d / 2 + 0.24]);
}
export function clear(a: Area, x: number, z: number) {
  if (
    a === "north"
      ? x < -22 || x > 23 || z < -7.52 || z > 5.66
      : a === "yard"
        ? Math.abs(x) > 10.55 || Math.abs(z) > 7.44
        : a === "street"
          ? x < -6 ||
            x > 68 ||
            (z < 0.38 &&
              !(
                (x > 30.45 && x < 39.55 && z >= -11.2) ||
                (x > 52.45 && x < 55.55 && z >= -6.86)
              )) ||
            z > (x > 30 && x < 53 ? 17 : 10.9)
          : Math.abs(x) >
              (a === "garage" || a === "works"
                ? 7.25
                : a === "depot"
                  ? 6.21
                  : 4.65) || Math.abs(z) > 3.65
  )
    return false;
  return !solids[a].some(
    ([cx, cz, w, d]) => Math.abs(cx - x) < w && Math.abs(cz - z) < d,
  );
}
// A save from an earlier edition can lie just inside a newly solid prop.
export function safePosition(a: Area, x: number, z: number) {
  if (!clear(a, x, z)) {
    for (let i = 1; i <= 38; i++)
      for (let j = 0; j < 32; j++) {
        const u = x + i * 0.06 * Math.cos((j * Math.PI) / 16),
          v = z + i * 0.06 * Math.sin((j * Math.PI) / 16);
        if (clear(a, u, v)) return [u, v];
      }
  }
  return [x, z];
}
const cube = new T.BoxGeometry(),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 16),
  ball = new T.SphereGeometry(0.5, 16, 10);
const grey = (v: number) => new T.Color().setHex(v * 65793);
const matte = new T.MeshLambertMaterial(),
  lit = new T.MeshBasicMaterial();
// Remove only foreground fragments crossing the sightline to Jack.
// Keep nearby geometry and its shadow intact outside that small region.
export const sightline = new T.Vector4(0, 0, 0, -1);
for (const material of [matte, lit]) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.sightline = { value: sightline };
    shader.vertexShader =
      "varying vec3 worldPoint;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `
 #include <project_vertex>
 vec4 w=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 w=instanceMatrix*w;
 #endif
 worldPoint=(modelMatrix*w).xyz;`,
      );
    shader.fragmentShader =
      "varying vec3 worldPoint; uniform vec4 sightline;\n" +
      shader.fragmentShader.replace(
        "#include <clipping_planes_fragment>",
        `
 #include <clipping_planes_fragment>
 vec3 v=worldPoint-sightline.xyz;
 float front=dot(v.xz,vec2(.51,.86));
 float side=dot(v.xz,vec2(.86,-.51));
 float h=v.y-front*sightline.w;
 if(sightline.w>=0. && front>.46){
 // Height projected back onto the vertical plane through Mercer.
 float radius=length(vec2(side/1.26,(h-1.10)/1.92));
 float fade=(1.-smoothstep(.48,1.,radius))*smoothstep(.46,.79,front)*smoothstep(-.04,.61,h);
 // Stable screen-door coverage before sampling the ASCII atlas.
 float grain=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
 if(grain<fade)discard;
 }`,
      );
  };
}
function shape(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  v: number,
  g: T.BufferGeometry = cube,
) {
  const m = new T.Mesh(g, v < 0 ? lit : matte);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.userData.v = Math.abs(v);
  root.add(m);
  return m;
}
const box = shape;
function post(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  v: number,
) {
  return shape(x, y, z, w, h, w, v, tube);
}
function bake() {
  for (const g of [cube, tube, ball])
    for (const mat of [matte, lit]) {
      const list = root.children.filter(
        (m): m is T.Mesh =>
          m instanceof T.Mesh && m.geometry === g && m.material === mat,
      );
      if (!list.length) continue;
      const inst = new T.InstancedMesh(g, mat, list.length);
      list.forEach((m, i) => {
        m.updateMatrix();
        inst.setMatrixAt(i, m.matrix);
        inst.setColorAt(i, grey(m.userData.v));
        root.remove(m);
      });
      inst.castShadow = mat === matte;
      inst.receiveShadow = true;
      root.add(inst);
    }
}
function sign(
  label: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  invert = false,
  arrow = false,
) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = invert ? "#eee" : "#111";
  ctx.fillRect(0, 0, 1024, 192);
  ctx.strokeStyle = ctx.fillStyle = invert ? "#111" : "#eee";
  ctx.lineWidth = 7;
  ctx.strokeRect(8, 9, 1008, 174);
  ctx.font = "bold 142px Arial";
  ctx.textAlign = "center";
  ctx.fillText(label, arrow ? 398 : 512, 148, arrow ? 726 : 970);
  if (arrow) {
    ctx.fillRect(782, 77, 134, 38);
    ctx.beginPath();
    ctx.moveTo(889, 30);
    ctx.lineTo(990, 96);
    ctx.lineTo(889, 162);
    ctx.fill();
  }
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }),
  );
  m.material.onBeforeCompile = lit.onBeforeCompile;
  m.position.set(x, y, z);
  root.add(m);
  return m;
}
function windowFrame(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  on: boolean,
) {
  box(x, y, z, w + 0.22, h + 0.22, 0.15, 18);
  box(x, y, z + 0.09, w, h, 0.04, on ? -214 : 55);
  for (let i = -1; i <= 1; i++)
    box(x + i * w * 0.5, y, z + 0.15, 0.065, h + 0.1, 0.08, 27);
  box(x, y + 0.12, z + 0.15, w, 0.07, 0.07, 24);
  box(x, y - h / 2 - 0.06, z + 0.15, w + 0.36, 0.13, 0.32, 168);
  for (let i = 0; i < 3; i++)
    box(x, y + h / 2 - 0.09 - i * 0.12, z + 0.15, w, 0.05, 0.07, 56);
}
function door(x: number, z: number) {
  if (area !== "street" && area !== "north") block(x, z + 0.075, 1.76, 0.39);
  box(x, 1.35, z, 1.75, 2.7, 0.26, 130);
  box(x, 1.3, z + 0.1, 1.52, 2.6, 0.18, 29);
  windowFrame(x, 1.83, z + 0.19, 1.16, 1.04, true);
  box(x, 0.66, z + 0.21, 1.18, 0.79, 0.07, 65);
  post(x + 0.56, 1.12, z + 0.31, 0.13, 0.14, -211);
  for (let i = 0; i < 2; i++)
    box(
      x,
      0.05 + i * 0.07,
      z + 0.32,
      2.35 - i * 0.2,
      0.1,
      0.95 - i * 0.33,
      197,
    );
}
function building(x: number, label: string, h: number, wood = false) {
  const shell = box(x, h / 2, -4.1, 11.86, h, 8, wood ? 82 : 59);
  if (label === "POLICE" || label === "ROOSEVELT")
    cornerSign(shell, label === "ROOSEVELT");
  for (let j = 1; j < h * 4; j++) {
    box(x, j * 0.25, -0.08, 11.85, 0.022, 0.05, wood ? 31 : 105);
    if (!wood)
      for (let k = -8; k < 8; k++)
        box(
          x + k * 0.7 + (j % 2) * 0.35,
          j * 0.25 - 0.12,
          -0.08,
          0.026,
          0.23,
          0.04,
          98,
        );
  }
  for (const s of [-1, 1]) {
    box(x + s * 5.77, h / 2, 0, 0.24, h, 0.28, 131);
    for (let i = 0; i < 2; i++)
      windowFrame(
        x + s * (2.08 + i * 2.35),
        1.69,
        0,
        2,
        1.84,
        label === "DINER" || (i === 0 && x !== 24),
      );
  }
  for (let y = 5.99; y < h - 0.55; y += 3.1)
    for (let i = -2; i <= 2; i++)
      windowFrame(x + i * 2.35, y, 0, 1.19, 1.86, (i + x) % 3 === 1);
  door(x, 0);
  box(x, 3.04, 0.24, 11.9, 0.18, 1, 34);
  box(x, 3.18, 0.24, 11.98, 0.12, 1.05, 239);
  if (wood) {
    sign("114", 0, 2.92, 0.78, 1.1, 0.38);
    for (const s of [-1, 1]) {
      box(s * 3.16, 2.91, 1.29, 3.8, 0.22, 0.19, 113);
      for (const a of [1.48, 5.3]) {
        box(s * a, 1.49, 1.25, 0.17, 3, 0.18, 99);
        block(s * a, 1.25, 0.17, 0.18);
      }
      fence(s * 3.4, 1.25, 3.8);
    }
    box(0, 3.13, 0.77, 11.8, 0.15, 1.85, 221);
  } else
    sign(
      label,
      x,
      3.91,
      0.16,
      label === "DINER" ? 5.8 : 8.7,
      1.17,
      label === "DINER",
    );
  for (let i = 0; i < 3; i++)
    box(x, h + i * 0.13, -4, 12, 0.14, 8.5 + i * 0.25, [120, 38, 235][i]);
  box(x - 3, h + 0.8, -2, 0.75, 1.6, 0.8, 79);
  box(x - 3, h + 1.6, -2, 0.94, 0.18, 1, 221);
}
function fence(x: number, z: number, w: number) {
  block(x, z, w, 0.16);
  for (let i = -w / 2; i < w / 2; i += 0.28)
    box(x + i, 0.47, z, 0.15, 0.94, 0.12, 50);
  box(x, 0.84, z, w, 0.14, 0.18, 80);
  box(x, 0.94, z, w, 0.07, 0.22, 233);
}
const lights: T.PointLight[] = [];
function light(x: number, y: number, z: number, power: number, range: number) {
  const l = new T.PointLight(0xfffaf1, power, range, 2);
  l.position.set(x, y, z);
  l.userData.base = power;
  lights.push(l);
  root.add(l);
}
function lamp(x: number, z: number) {
  block(x, z, 0.38, 0.38);
  post(x, 2, z, 0.135, 4, 19);
  for (const [y, w, h] of [
    [0.33, 0.34, 0.66],
    [0.12, 0.52, 0.24],
    [3.86, 0.52, 0.14],
    [4.63, 0.97, 0.16],
    [4.77, 0.58, 0.21],
    [4.94, 0.14, 0.22],
  ])
    post(x, y, z, w, h, -19);
  box(x, 4.25, z, 0.55, 0.68, 0.55, -255);
  for (const i of [-0.29, 0.29])
    for (const j of [-0.29, 0.29])
      box(x + i, 4.25, z + j, 0.08, 0.7, 0.08, -15);
  light(x, 3.8, z, 39, 9);
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!,
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "#fff");
  grad.addColorStop(0.24, "#ffffff50");
  grad.addColorStop(1, "#ffffff00");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(c),
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.position.set(x + 0.22, 4.5, z + 0.4);
  glow.scale.setScalar(3.9);
  root.add(glow);
}
const sedan = new T.Group();
const beams = [-1, 1].map((s) => {
  const l = new T.SpotLight(0xffefd2, 0, 10, 0.39, 0.61, 1.3);
  l.position.set(5.25, 1.03, 5.45 + s * 0.77);
  l.target.position.set(11, 0, 5.45 + s * 1.14);
  sedan.add(l, l.target);
  return l;
});
export const vehicles: [Area, number, number][] = [];
function car(x: number, z: number) {
  vehicles.push([area, x, z]);
  block(x, z, 5.42, 2.46);
  box(x, 0.65, z, 5, 0.61, 1.83, 24);
  shape(x - 0.48, 1.17, z, 3.46, 1.91, 1.99, 19, ball);
  box(x - 0.47, 1.43, z, 2.51, 0.79, 1.72, 24);
  box(x + 1.54, 1.03, z, 1.94, 0.58, 1.44, 36);
  shape(
    x - 0.52,
    1.98,
    z,
    2.92,
    0.36,
    1.97,
    area === "garage" ? 81 : 199,
    ball,
  );
  box(x + 0.84, 1.56, z, 0.055, 0.59, 1.62, 119).rotation.z = 0.34;
  for (const s of [-1, 1]) {
    box(x - 0.49, 1.55, z + s * 0.89, 2.37, 0.54, 0.035, 154);
    for (const a of [-1.69, -0.55, 0.69])
      box(x + a, 1.53, z + s * 0.92, 0.1, 0.69, 0.08, 19);
    box(x, 1.2, z + s * 0.95, 4.6, 0.046, 0.054, 183);
    box(x, 0.38, z + s, 2.55, 0.14, 0.31, 58);
    for (const a of [-1.65, 1.65]) {
      shape(x + a, 0.75, z + s * 0.91, 1.75, 0.72, 0.68, 45, ball);
      for (const [w, offset, v] of [
        [0.99, 1, 12],
        [0.58, 1.16, 174],
        [0.39, 1.19, 60],
      ])
        post(
          x + a,
          0.51,
          z + s * offset,
          w,
          offset === 1 ? 0.36 : 0.08,
          v,
        ).rotation.x = Math.PI / 2;
    }
    post(
      x + 2.44,
      1,
      z + s * 0.77,
      0.37,
      0.31,
      area === "garage" ? 106 : x === 2.6 ? 156 : -227,
    ).rotation.z = Math.PI / 2;
    box(x + s * 2.62, 0.45, z, 0.17, 0.15, 2.14, 168);
  }
  for (let i = -4; i <= 4; i++)
    box(x + 2.52, 0.88, z + i * 0.119, 0.07, 0.88, 0.05, 190);
}
// On the east wall, the right edge of a plaque points down the lane (-Z).
function cornerSign(shell: T.Mesh, garage: boolean) {
  const wall = shell.position.x + shell.scale.x / 2;
  const width = garage ? 5.9 : 6.3;
  const z = shell.position.z + shell.scale.z / 2 - 0.48 - width / 2;
  const y = 3.27;
  box(wall + 0.04, y, z, 0.08, 2.08, width + 0.12, 31);
  box(wall + 0.07, y + 1.08, z, 0.14, 0.13, width + 0.25, 222);
  const plaque = (label: string, dy: number, h: number, arrow: boolean) => {
    sign(
      label,
      wall + 0.085,
      y + dy,
      z,
      width,
      h,
      garage && !arrow,
      arrow,
    ).rotation.y = Math.PI / 2;
  };
  if (garage) {
    plaque("BLACKWELL", 0.47, 1.06, false);
    plaque("MOTOR WORKS", -0.55, 0.9, true);
  } else {
    plaque("CITY HALL", 0.52, 0.98, true);
    plaque("STATION", -0.52, 0.98, true);
  }
}

// Offset the high crest outside the walkable edge and feather the foot
// towards the road. Reuse the instanced snow geometry of the kerbs.
function snowbank(
  edge: number,
  start: number,
  end: number,
  side: -1 | 1,
  alongX = false,
) {
  for (let i = 0; i <= Math.ceil(end - start); i++) {
    const u = start + (i * (end - start)) / Math.ceil(end - start);
    const wave = Math.sin(u * 1.32 + edge) + 0.5 * Math.cos(u * 3.7 + edge);
    const gust = Math.cos(u * 0.74 - edge);
    const ridge = alongX ? 0.84 : 1.48;
    for (const [offset, depth, width, height, shade] of [
      [1.73, 3.25, 3.2 + gust, ridge + 0.32 * wave, 212],
      [
        0.98,
        1.87,
        2.3 + wave * 0.38,
        ridge * (0.54 + gust * 0.26) + wave * 0.11,
        235,
      ],
      [0.21, 0.96, 1.46, 0.23 + 0.07 * wave, 216],
    ]) {
      const v = edge + side * (offset + wave * 0.09);
      shape(
        alongX ? u : v,
        0.03,
        alongX ? v : u,
        alongX ? width : depth,
        height * 2,
        alongX ? depth : width,
        shade,
        ball,
      );
    }
  }
}
const swinging: T.Mesh[] = [];
function extension() {
  for (const [x, name, h] of [
    [46, "ROOSEVELT", 11],
    [62, "HERALD", 7.6],
    [74, "BARBER", 6.9],
  ] as const) {
    const g = new T.Group();
    rooms.street.add(g);
    root = g;

    building(x, name, h);
    if (x === 46) {
      box(x, 3, 1.31, 5.1, 0.23, 2.52, 49);
      box(x, 3.2, 1.31, 5.18, 0.16, 2.57, 208);
      for (const i of [-1, 1]) {
        post(x + i * 2.28, 1.5, 2.31, 0.2, 3, 89);
        block(x + i * 2.28, 2.31, 0.22, 0.22);
      }
      for (let i = 0; i < 18; i++)
        post(x - 2.38 + i * 0.28, 2.89, 2.55, 0.09, 0.16, i % 7 ? -223 : 39);
    }
    bake();
  }
  root = rooms.street;
  for (const x of [40, 56]) {
    box(x + 5.9, 0.095, -4, 11.8, 0.16, 8, 46);
    for (let j = 0; j < 5; j++)
      box(x + 0.095, j * 0.21 + 0.1, -4, 0.19, 0.201, 8, 77 + j * 8);
    box(x + 0.095, 1.12, -4, 0.34, 0.087, 8, 213);
    box(x + 6, 0.38, -0.2, 11.9, 0.74, 0.23, 77);
  }
  for (let j = 0; j < 20; j++) {
    const z = 4 - j;
    for (const x of [31.42, 38.58]) box(x, 0.05, z, 2.86, 0.13, 0.98, 195);
    for (const x of [34, 35.63]) box(x, 0.004, z, 0.17, 0.018, 1, 112);
  }
  for (const x of [23, 47, 59, 71]) {
    box(x, 4, -17, 11.86, 8, 7, 67);
    box(x, 8.05, -17, 12, 0.18, 7.53, 223);
    for (const y of [2, 5.67])
      for (let i = -2; i < 3; i++)
        windowFrame(x + i * 2.25, y, -13.43, 1.32, 2, (i + x) % 3 === 0);
  }
  snowbank(-6, 0, 11, -1);
  snowbank(68, 0, 11, 1);
  snowbank(10.9, -6, 29, 1, true);
  snowbank(10.9, 54, 68, 1, true);
  snowbank(30, 12, 17, -1);
  snowbank(53, 12, 17, 1);
  sign("HARDWARE", 47, 3.76, -13.22, 8, 0.93);
  fence(31.3, -11.63, 2.4);
  fence(38.7, -11.63, 2.4);
  door(54, -7.3);
  box(54, 1.65, -7.56, 4.1, 3.3, 0.22, 67);
  fence(41.5, 17.42, 23);
  for (const [x, z, title] of [
    [32.7, -10.88, "STATION"],
    [54, -6.91, "BLACKWELL"],
    [35, 14.52, "PARKING"],
    [14.7, 2.3, "NOTICE"],
  ] as const) {
    post(x, 1, z, 0.1, 2.31, 44);
    block(x, z, 0.13, 0.13);
    swinging.push(sign(title, x, 2, z + 0.11, 2.18, 0.58, true));
  }
  for (const [x, z] of [
    [35, 12.6],
    [43, 15.3],
    [50, 15.3],
  ]) {
    car(x, z);
    box(x - 0.42, 2.09, z, 2.54, 0.12, 1.52, 222);
    box(x + 1.6, 1.34, z, 1.6, 0.1, 1.29, 213);
  }
  for (const x of [9.5, 27, 42, 59]) {
    block(x, 2.6, 0.42, 0.41);
    post(x, 0.49, 2.6, 0.36, 0.91, 73);
    post(x, 0.94, 2.6, 0.46, 0.12, 128);
    post(x, 0.53, 2.6, 0.22, 0.76, 51).rotation.z = Math.PI / 2;
  }
  for (const z of [-4.3, -3.36, -2.42]) {
    block(52.79, z, 0.68, 0.68);
    post(52.79, 0.55, z, 0.68, 1.08, 80);
    post(52.79, 1.13, z, 0.74, 0.1, 195);
  }
  for (const [x, z] of [
    [38, -4],
    [41, 2.87],
    [55, -4],
    [65, 2.81],
    [40, 12],
  ])
    lamp(x, z);
  for (const x of [12, 24, 46, 62])
    for (let j = 0; j < 37; j++) {
      const y = 3.14 - 0.42 * Math.abs(Math.sin((j * Math.PI) / 18));
      box(x - 5.4 + j * 0.3, y, 1, 0.32, 0.067, 0.085, 27);
      if (j % 2 === 0)
        post(
          x - 5.4 + j * 0.3,
          y - 0.09,
          1,
          0.12,
          0.17,
          j % 6 && x !== 24 ? -205 : 51,
        );
    }
}
function street() {
  box(32, -0.12, 5, 130, 0.22, 60, 186);
  for (let i = -20; i < 83; i++) {
    if (i > 30 && i < 40) continue;
    box(i, 0.033, 1.55, 0.99, 0.1, 3.1, 224);
    box(i, 0.05, 3.11, 0.975, 0.14, 0.23, 145);
    for (const z of [4.6, 6.18, 8.2, 9.78]) {
      box(i, 0.002, z, 1, 0.01, 0.18, 108);
      for (let j = 0; j < 4; j++)
        box(i + j * 0.25 - 0.39, 0.012, z, 0.04, 0.01, 0.2, 146).rotation.y =
          0.4;
    }
    for (let j = 0; j < 3; j++)
      shape(
        i + j * 0.36,
        0.08,
        3.34,
        0.83,
        0.16 + 0.2 * Math.abs(Math.sin(i * 54 + j * 36)),
        0.56,
        219,
        ball,
      );
  }
  for (const [i, l, h] of [
    [-2, "MOTEL", 10],
    [-1, "REXALL  DRUGS", 7.4],
    [0, "", 5],
    [1, "DINER", 7.6],
    [2, "POLICE", 7.6],
  ] as const)
    building(i * 12, l, h, i === 0);
  for (const x of [-5, 7.65, 17.7, 29.3]) lamp(x, 2.84);
  for (const x of [-10, 2, 14, 26, 38]) {
    if (x === 38) block(x, 13.4, 0.22, 0.22);
    post(x, 3.6, 13.4, 0.21, 7.2, 35);
    box(x, 6.6, 13.4, 0.17, 0.15, 2, 47);
    for (const dz of [-0.77, 0.77]) {
      post(x, 6.78, 13.4 + dz, 0.1, 0.28, 159);
      for (let i = 0; i < 12; i++)
        box(
          x + i + 0.5,
          6.8 - 0.6 * Math.sin(((i + 0.5) * Math.PI) / 12),
          13.4 + dz,
          1.03,
          0.038,
          0.038,
          16,
        ).rotation.z = -0.156 * Math.cos(((i + 0.5) * Math.PI) / 12);
    }
  }
  for (const x of [2.4, 14.7, 22]) {
    post(x, 0.64, 2.37, 0.13, 1.27, 33);
    box(x, 1.28, 2.37, 0.64, 0.41, 0.42, 32);
    box(x, 1.51, 2.37, 0.68, 0.09, 0.46, 222);
    block(x, 2.37, 0.6, 0.4);
  }
  root.add(sedan);
  root = sedan;
  car(2.6, 5.45);
  bake();
  root = rooms.street;
  car(21, 8.95);
  extension();
  bake();
}
function table(x: number, z: number, w: number, d: number, h = 0.9) {
  block(x, z, w, d);
  box(x, h - 0.07, z, w, 0.14, d, 126);
  for (const i of [-1, 1])
    for (const j of [-1, 1])
      box(
        x + i * (w / 2 - 0.1),
        h / 2,
        z + j * (d / 2 - 0.1),
        0.115,
        h,
        0.115,
        49,
      );
}
function bottle(x: number, z: number, y = 0.9) {
  post(x, y + 0.19, z, 0.18, 0.38, 23);
  post(x, y + 0.45, z, 0.08, 0.2, 33);
  post(x, y + 0.2, z, 0.19, 0.16, 192);
}
function paper(x: number, z: number, y = 0.9) {
  box(x, y + 0.02, z, 0.36, 0.025, 0.46, 204).rotation.y = Math.sin(x * 63);
}
function chair(x: number, z: number) {
  table(x, z, 0.65, 0.64, 0.47);
  box(x, 0.84, z + 0.28, 0.62, 0.78, 0.09, 84);
}
const kit = {
  car,
  windowFrame,
  lamp,
  fence,
  box,
  post,
  table,
  block,
  sign,
  light,
  chair,
  paper,
  door,
  ball,
};
export type Kit = typeof kit;
function interior(a: Area) {
  area = a;
  root = rooms[a];
  if (["works", "garage", "office", "parts"].includes(a)) {
    blackwell(a, kit);
    bake();
    return;
  }
  if (["depot", "study", "service"].includes(a)) {
    depot(a, kit);
    bake();
    return;
  }
  if (outside(a)) {
    buildNorth(a, kit);
    if (a === "north") {
      snowbank(-22, -7.6, 5.7, -1);
      snowbank(23, -7.6, 5.7, 1);
      snowbank(5.66, -22, -3, 1, true);
      snowbank(5.66, 3, 23, 1, true);
      snowbank(-7.52, -10, -7, -1, true);
    }
    bake();
    return;
  }
  if (a === "police")
    for (let i = -6; i <= 6; i++)
      for (let j = -5; j <= 5; j++)
        box(
          i * 0.75,
          0.003,
          j * 0.7,
          0.741,
          0.012,
          0.69,
          (i + j) % 2 === 0 ? 153 : 104,
        );
  for (let j = 0; j < 32; j++)
    box(0, -0.08, j * 0.25 - 3.875, 10, 0.16, 0.244, 104 + ((j * 17) % 29));
  for (const s of [-1, 1]) {
    const h = s < 0 ? 4 : 0.36;
    box(0, h / 2, s * 4, 10, h, 0.16, 92);
    box(s * 5, h / 2, 0, 0.16, h, 8, 76);
    for (const y of [0.15, 1.23, 3.89])
      if (y < h) {
        box(0, y, s * 3.9, 10, 0.15, 0.12, 37);
        box(s * 4.9, y, 0, 0.12, 0.15, 8, 43);
      }
    windowFrame(2.67 * s, 2.26, -3.84, 2.12, 2.21, true);
  }
  box(0, 0.01, 3.49, 1.88, 0.04, 0.96, 31);
  box(0, 0.2, 4, 1.8, 0.4, 0.21, 170);
  if (a !== "home" && a !== "diner") {
    if (["station", "archive", "keeper"].includes(a)) buildNorth(a, kit);
    else furnish(a, kit);
    bake();
    return;
  }
  if (a === "home") {
    light(-2, 2.3, -1, 24, 7);
    light(3.2, 1.96, 1.64, 13, 6);
    table(-3, -2.62, 3.36, 1.27);
    chair(-3.87, -1.34);
    for (let j = 0; j < 8; j++)
      paper(-3.77 + j * 0.28, -2.61 + 0.28 * Math.sin(j * 4));
    // The diner receipt sits at the front of the desk, clear of the loose papers.
    box(-2.78, 0.96, -2.22, 0.26, 0.022, 0.42, 239);
    for (let j = 0; j < 4; j++)
      box(
        -2.78,
        0.973,
        -2.33 + j * 0.065,
        j === 3 ? 0.12 : 0.2,
        0.004,
        0.02,
        48,
      );

    // Framed portrait on the left wall by the entrance.
    box(-4.84, 2.03, 2.9, 0.14, 1.53, 1.78, 33);
    box(-4.76, 2.03, 2.9, 0.035, 1.33, 1.58, 205);
    box(-4.73, 2.03, 2.9, 0.035, 1.12, 1.36, 144);
    for (const z of [2.62, 3.18]) {
      const y = z < 2.9 ? 2.24 : 2.16;
      shape(-4.69, y, z, 0.07, 0.39, 0.32, 54, ball);
      shape(-4.69, 1.75, z, 0.07, 0.53, 0.57, 39, ball);
    }
    box(-4.65, 2.38, 2.62, 0.04, 0.06, 0.52, 23);
    box(-4.65, 2.47, 2.62, 0.04, 0.16, 0.31, 33);
    post(-1.85, 1.23, -2.7, 0.09, 0.66, 36);
    post(-1.85, 1.66, -2.7, 0.66, 0.48, -244);
    table(0, -3.3, 1.9, 1, 1.04);
    box(0, 0.46, -3.3, 1.81, 0.92, 0.92, 72);
    for (let i = 0; i < 3; i++)
      box(0, 0.24 + i * 0.29, -2.8, 1.65, 0.23, 0.08, 113);
    post(0, 1.07, -3.13, 0.33, 0.06, -224);
    table(3.54, -2.58, 2.28, 1.63, 0.52);
    box(3.54, 0.75, -2.58, 2.31, 0.45, 1.67, 164);
    box(4.29, 1.05, -2.58, 0.65, 0.26, 1.38, 211);
    for (let j = 0; j < 9; j++)
      box(2.55 + j * 0.14, 1, -2.58, 0.15, 0.11, 1.7, j % 2 ? 70 : 85);
    table(-3, 0.77, 2.6, 1.39);
    chair(-3.94, 1.86);
    for (let i = 0; i < 4; i++)
      bottle(-3.82 + i * 0.46, 0.65 + Math.cos(i) * 0.27);
    for (let i = 0; i < 11; i++)
      paper(-2.42 + Math.sin(i), 2.35 + 0.73 * Math.cos(i), 0.01);
    table(3.52, 1.71, 2.43, 1.35);
    for (let j = 0; j < 6; j++)
      paper(2.67 + j * 0.24, 1.52 + Math.sin(j) * 0.34);
    box(4.12, 1.23, 1.62, 0.86, 0.66, 0.58, 55);
    for (let j = 0; j < 6; j++)
      box(3.84 + j * 0.11, 1.22, 1.92, 0.039, 0.41, 0.03, 155);
    box(0.14, 0.02, 0.1, 2.23, 0.03, 3.21, 58);
    for (const s of [-1, 1]) box(0.14 + s, 0.044, 0.1, 0.06, 0.02, 3.1, 167);
  } else {
    sign("HOT  COFFEE   •   5¢", 0, 2.86, -3.7, 3.15, 0.62);
    table(-1, -1.52, 7.5, 1.18, 1.23);
    box(-1, 0.58, -1.52, 7.4, 1.15, 1.1, 83);
    for (let i = -4; i < 3; i++) {
      post(i, 0.45, -0.27, 0.12, 0.9, 168);
      post(i, 0.87, -0.27, 0.64, 0.17, 41);
      block(i, -0.27, 0.55, 0.55);
      post(i, 1.33, -1.57, 0.23, 0.2, 206);
      if (i % 3 === 0) {
        post(i, 3.5, -1.43, 0.04, 1.74, 33);
        post(i, 2.69, -1.43, 0.75, 0.26, -247);
        light(i, 2.58, -1.45, 17, 5);
      }
    }
    box(-3.66, 1.63, -1.48, 0.78, 0.81, 0.65, 51);
    for (let i = 0; i < 6; i++)
      box(-3.92 + i * 0.106, 1.67, -1.13, 0.07, 0.09, 0.09, 213);
    for (const x of [-3, 3]) {
      table(x, 2.01, 1.64, 1.19);
      chair(x, 3.09);
      chair(x, 0.96);
      paper(x, 2);
      post(x + 0.48, 1, 2, 0.22, 0.2, 202);
    }
    light(2, 2.6, 2, 17, 7);
  }
  bake();
}
const sun = new T.DirectionalLight(0xeef4ff, 1.6),
  ambient = new T.HemisphereLight(0xe1eaff, 0x626264, 0.58);
sun.position.set(-15, 13, -13);
sun.target.position.x = 9;
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -26,
  right: 26,
  top: 17,
  bottom: -17,
  far: 65,
});
sun.shadow.normalBias = 0.033;
sun.shadow.bias = -0.0002;
const fill = new T.DirectionalLight(0xe4eeff, 0.52);
fill.position.set(6, 4, 8);
scene.add(sun, sun.target, ambient, fill);
street();
areas.slice(1).forEach(interior);
export const jack = new T.Group();
root = jack;
scene.add(jack);
const legs = [-0.135, 0.135].map((x) => box(x, 0.36, 0, 0.19, 0.71, 0.24, 16));
const arms = [-0.31, 0.31].map((x) => box(x, 1.13, 0, 0.19, 0.74, 0.29, 25));
const coat = shape(
  0,
  0.92,
  0,
  0.76,
  1.19,
  0.55,
  44,
  new T.CylinderGeometry(0.37, 0.61, 1, 10),
);
shape(0, 1.45, 0, 0.88, 0.34, 0.52, 58, ball);
post(0, 1.57, 0, 0.53, 0.2, 17);
post(0, 1.76, 0, 0.38, 0.39, 105);
post(0, 1.96, 0.034, 0.93, 0.067, 69).rotation.x = 0.095;
shape(
  0,
  2.11,
  0,
  0.54,
  0.31,
  0.59,
  68,
  new T.CylinderGeometry(0.39, 0.5, 1, 16),
);
post(0, 2, 0, 0.5, 0.086, 9);
post(0, 1.08, 0, 0.719, 0.072, 52).scale.z = 0.54;
for (const s of [-1, 1])
  box(s * 0.23, 1.54, 0.01, 0.12, 0.37, 0.56, 103).rotation.z = s * 0.45;
box(0, 1.34, 0.244, 0.09, 0.41, 0.038, 159);
const boots = [-0.135, 0.135].map((x) =>
  shape(x, 0.095, 0.07, 0.224, 0.19, 0.405, 34, ball),
);
jack.children.forEach((m) => {
  const mesh = m as T.Mesh;
  mesh.material = new T.MeshLambertMaterial({ color: grey(m.userData.v) });
  mesh.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      "outgoingLight += vec3(.108)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.)*max(0.,dot(normal,normalize(vec3(-1.,1.,.04))));\n#include <opaque_fragment>",
    );
  };
  mesh.castShadow = true;
});
const shadow = new T.Mesh(
  new T.CircleGeometry(0.47, 24),
  new T.MeshBasicMaterial({
    color: 0x050505,
    transparent: true,
    opacity: 0.59,
    depthWrite: false,
  }),
);
shadow.rotation.x = -Math.PI / 2;
shadow.scale.y = 0.74;
scene.add(shadow);
export function animate(
  a: Area,
  x: number,
  z: number,
  angle: number,
  phase: number,
  walk: boolean,
  t: number,
  controllable: boolean,
) {
  for (const k of Object.keys(rooms) as Area[]) rooms[k].visible = k === a;
  const outdoor = outside(a);
  swinging.forEach(
    (m, i) =>
      (m.rotation.x =
        0.115 *
        Math.sin(t * 2.6 + i) *
        Math.pow(0.5 + 0.5 * Math.sin(t * 0.57), 2)),
  );
  sun.position.x = Math.round(x / 10) * 10 - 24;
  sun.target.position.x = sun.position.x + 24;
  sun.target.updateMatrixWorld();
  fill.intensity = cfg.lights * (outdoor ? 0.51 : 0.43);
  sun.intensity = cfg.lights * (a === "yard" ? 0.51 : outdoor ? 0.84 : 0.32);
  ambient.intensity =
    cfg.lights *
    (a === "yard" ? 0.59 : a === "north" ? 0.41 : outdoor ? 0.25 : 0.55);
  for (const l of lights)
    l.intensity =
      l.userData.base *
      cfg.lights *
      (outdoor && Math.sin(t * 1.6 + l.position.x) > 0.984
        ? 0.78 + 0.19 * Math.sin(t * 42)
        : 1);
  jack.position.set(
    x,
    (a === "north" && Math.abs(x) < 6.6 && z < -4.18
      ? 0.219
      : a === "street" &&
          z < 3.25 &&
          (x < 32.86 || (x > 37.14 && x < 52) || x > 56)
        ? 0.11
        : 0) + (walk ? 0.037 * Math.sin(phase) ** 2 : 0.012 * Math.sin(2 * t)),
    z,
  );
  sightline.set(
    x,
    jack.position.y,
    z,
    controllable && (outdoor || a === "depot" || a === "garage")
      ? Math.tan(((cfg.tilt - (a === "north" ? 5 : 0)) * Math.PI) / 180)
      : -1,
  );
  shadow.position.set(
    x,
    a === "north" && jack.position.y > 0.18
      ? 0.245
      : outdoor
        ? jack.position.y > 0.09
          ? 0.15
          : 0.024
        : 0.053,
    z,
  );
  jack.rotation.y +=
    Math.atan2(
      Math.sin(angle - jack.rotation.y),
      Math.cos(angle - jack.rotation.y),
    ) * (walk ? 0.38 : 1);
  coat.rotation.x = walk ? 0.069 * Math.sin(phase) : 0.018 * Math.sin(t * 2);
  coat.rotation.z = walk ? 0.04 * Math.cos(phase) : 0;
  weather(a, outdoor, x, z, phase, walk, t);
  legs.forEach((m, i) => {
    const f = (phase / Math.PI) % 1;
    const planted = Math.floor(phase / Math.PI) % 2 === i;
    const s = walk ? (planted ? 2 * f - 1 : 1 - 2 * f * f * (3 - 2 * f)) : 0;
    const lift = walk && !planted ? 0.15 * Math.sin(Math.PI * f) ** 2 : 0;
    m.rotation.x = Math.atan2(0.48 * s, 0.62 - lift);
    m.scale.y = Math.hypot(0.48 * s, 0.62 - lift) / 0.62;
    m.position.z = -0.24 * s;
    m.position.y = 0.36 + lift / 2;
    boots[i].position.z = 0.08 - 0.48 * s;
    boots[i].position.y = 0.095 + lift;
    arms[i].rotation.x = -0.48 * s;
    arms[i].position.z = 0.15 * s;
    arms[i].position.y = 1.13 + 0.044 * s * s;
  });
}
const prints = Array.from({ length: 26 }, () => {
  const m = new T.Mesh(
    cube,
    new T.MeshBasicMaterial({
      transparent: true,
      color: 0x151515,
      depthWrite: false,
    }),
  );
  m.scale.set(0.144, 0.012, 0.33);
  m.visible = false;
  rooms.street.add(m);
  return m;
});
const vapor = new T.Mesh(
  ball,
  new T.MeshBasicMaterial({
    transparent: true,
    color: 0xffffff,
    depthWrite: false,
  }),
);
scene.add(vapor);
let stepIndex = 0;
function weather(
  a: Area,
  out: boolean,
  x: number,
  z: number,
  phase: number,
  walk: boolean,
  t: number,
) {
  const i = Math.floor(phase / Math.PI);
  if (out && walk && i !== stepIndex) {
    const foot = prints[i % prints.length],
      s = i % 2 ? 0.13 : -0.13;
    rooms[a].add(foot);
    foot.position.set(
      x +
        s * Math.cos(jack.rotation.y) +
        (0.56 - 0.96 * ((phase / Math.PI) % 1)) * Math.sin(jack.rotation.y),
      shadow.position.y,
      z -
        s * Math.sin(jack.rotation.y) +
        (0.56 - 0.96 * ((phase / Math.PI) % 1)) * Math.cos(jack.rotation.y),
    );
    foot.rotation.y = jack.rotation.y;
    foot.userData.born = t;
    foot.visible = true;
  }
  stepIndex = i;
  for (const m of prints)
    if (m.visible) {
      m.material.opacity = 0.65 * (1 - (t - m.userData.born) / 14);
      if (m.material.opacity <= 0) m.visible = false;
    }
  const b = t % 3.8;
  vapor.visible = out && b < 1.46;
  vapor.position.set(
    x + 0.29 * Math.sin(jack.rotation.y) - b * 0.45,
    1.74 + b * 0.22,
    z + 0.29 * Math.cos(jack.rotation.y),
  );
  vapor.scale.set(0.22 + b * 0.65, 0.12 + b * 0.29, 0.21 + b * 0.27);
  vapor.material.opacity = 0.28 * Math.max(0, 1 - b / 1.46);
}
export function departure(t: number) {
  const leaving = t >= 2.6;
  jack.visible = shadow.visible = !leaving;
  if (leaving) vapor.visible = false;
  const travel = Math.max(0, t - 5);
  sedan.position.x = Math.min(17, 0.68 * travel * travel);
  for (const lamp of beams)
    lamp.intensity = t > 4.16 ? 172 * Math.min(1, (t - 4.16) * 9) : 0;
}
