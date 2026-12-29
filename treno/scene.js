// La stazione e il treno in vista isometrica, filtrati in ASCII, con sopra le etichette.
import * as T from "./lib/three.min.js";
import { asciiFilter } from "./ascii.js";
import * as D from "./data.js";

const world = document.getElementById("world");
const labels = document.getElementById("labels");
const ctx = labels.getContext("2d");
const renderer = new T.WebGLRenderer({ canvas: world, antialias: false });
renderer.shadowMap.enabled = true;
const filter = asciiFilter(renderer);

const scene = new T.Scene();
scene.background = new T.Color(0x16181a);
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 95);

const cube = new T.BoxGeometry();
const tube = new T.CylinderGeometry(0.5, 0.5, 1, 16);
const cone = new T.ConeGeometry(0.5, 1, 9);
const ball = new T.SphereGeometry(0.5, 16, 10);
const materials = new Map();
const material = (v) => {
  if (!materials.has(v))
    materials.set(
      v,
      new T.MeshLambertMaterial({ color: new T.Color().setHex(v * 65793) }),
    );
  return materials.get(v);
};

// v è il livello di grigio (0-255): il filtro lo traduce in caratteri.
function shape(x, y, z, w, h, d, v, geometry = cube, parent = scene) {
  const mesh = new T.Mesh(geometry, material(v));
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
const box = (x, y, z, w, h, d, v) => shape(x, y, z, w, h, d, v);
const post = (x, y, z, w, h, v) => shape(x, y, z, w, h, w, v, tube);

// Muro lungo x, con un eventuale varco per la porta.
function wall(x1, x2, z, h, v, gap) {
  const piece = (a, b) =>
    b > a && box((a + b) / 2, h / 2, z, b - a, h, 0.25, v);
  if (gap === undefined) return piece(x1, x2);
  piece(x1, gap - 1);
  piece(gap + 1, x2);
}

function car(c, door) {
  box(c, -0.05, -6.5, 10, 0.2, 5, 38);
  wall(c - 5, c + 5, -9.1, 2.8, 45);
  box(c, 2.85, -9.1, 10.2, 0.15, 0.4, 170);
  for (let i = 0; i < 4; i++) {
    box(c - 3.6 + i * 2.4, 1.85, -8.96, 1.4, 1.1, 0.05, 170);
    box(c - 3.6 + i * 2.4, 1.85, -8.92, 1.15, 0.85, 0.05, 10);
  }
  wall(c - 5, c + 5, -4, 0.45, 150, door);
  for (const side of [-1, 1]) {
    box(c + side * 5.1, 0.6, -8.2, 0.2, 1.2, 1.8, 120);
    box(c + side * 5.1, 0.6, -4.9, 0.2, 1.2, 1.8, 120);
  }
  for (const dx of [-3.8, -2.4, 2.4, 3.8])
    shape(c + dx, -0.05, -3.8, 0.9, 0.3, 0.9, 40, tube).rotation.x = Math.PI / 2;
}

function room(c, label) {
  box(c, -0.02, 5.1, 10, 0.16, 5.6, label);
  wall(c - 5, c + 5, 2.3, 1.1, 135, c === 11 ? 11 : c === -11 ? -11 : 0);
  wall(c - 5, c + 5, 8, 0.4, 135);
  for (const side of [-1, 1]) box(c + side * 5.1, 0.55, 5.1, 0.2, 1.1, 5.8, 120);
}

function tree(x, z, s) {
  post(x, 0.3 * s, z, 0.3 * s, 0.6 * s, 60);
  for (let i = 0; i < 3; i++)
    shape(x, (0.9 + i * 0.6) * s, z, (1.7 - i * 0.4) * s, s, (1.7 - i * 0.4) * s, 75 + i * 35, cone);
}

function lamp(x, z) {
  post(x, 1.3, z, 0.18, 2.6, 150);
  shape(x, 2.75, z, 0.45, 0.45, 0.45, 255, ball);
  const light = new T.PointLight(0xffffff, 10, 7, 1.8);
  light.position.set(x, 2.7, z);
  scene.add(light);
}

function scenery() {
  box(0, -0.45, 0, 90, 0.5, 60, 28);
  for (const z of [-5.2, -7.8]) box(0, -0.15, z, 60, 0.12, 0.2, 110);
  car(-11, -11);
  car(0, 0);
  car(11);
  for (const x of [-5.5, 5.5]) box(x, 0.02, -6.6, 1.2, 0.12, 1.4, 130);
  // Locomotiva in testa.
  shape(-18.2, 1, -6.6, 1.9, 3.4, 1.9, 90, tube).rotation.z = Math.PI / 2;
  box(-16.6, 1.4, -6.6, 0.9, 2.8, 2.6, 120);
  post(-19, 2.5, -6.6, 0.6, 1.1, 60);
  for (let i = 0; i < 3; i++)
    shape(-18.6 + i * 0.9, 3.6 + i * 0.5, -6.6, 0.7 + i * 0.3, 0.6 + i * 0.2, 0.7, 210 - i * 40, ball);
  // Banchina.
  box(0, -0.12, -1, 34, 0.2, 5, 62);
  for (let x = -16; x <= 16; x += 2) box(x, 0, -1, 0.06, 0.02, 4.8, 25);
  for (const x of [-7.5, 7.5]) lamp(x, -3);
  for (const x of [-4, 4]) {
    box(x, 0.45, -2.9, 1.8, 0.14, 0.6, 160);
    box(x, 0.8, -3.15, 1.8, 0.4, 0.1, 140);
  }
  // Stazione.
  room(-11, 42);
  room(0, 48);
  room(11, 36);
  for (const x of [-5.5, 5.5]) tree(x, 5.5, 1.2);
  for (const [x, z, s] of [[-18, 2, 1.3], [-17.5, 6.5, 1], [18, 3, 1.1], [17.6, 7, 1.4], [18, -8, 1.2], [-5.5, 9, 0.8], [5.5, 2.8, 0.7]])
    tree(x, z, s);
  // Vagone letti: cuccette.
  for (const x of [-14.6, -8.9, -12.1]) {
    for (const y of [0.45, 1.5]) {
      box(x, y, -6, 0.9, 0.18, 1.8, 110);
      box(x, y + 0.18, -6.6, 0.7, 0.18, 0.45, 210);
    }
    for (const z of [-6.85, -5.15]) post(x, 0.9, z, 0.12, 1.8, 140);
  }
  // Ristorante: tavoli apparecchiati.
  for (const x of [-2.2, 1.8]) {
    post(x, 0.4, -5.2, 0.2, 0.8, 90);
    post(x, 0.82, -5.2, 1.3, 0.08, 200);
    for (const side of [-1, 1]) {
      box(x + side, 0.45, -5.2, 0.55, 0.12, 0.55, 110);
      box(x + side * 1.3, 0.85, -5.2, 0.1, 0.9, 0.55, 110);
    }
  }
  // Bagagliaio: casse e sacchi.
  for (const [x, z, s] of [[7, -8.3, 1.2], [8.3, -8.4, 0.9], [15, -6, 1.1], [15, -4.8, 0.8], [11, -8.4, 1]]) {
    box(x, s / 2, z, s, s, s, 105);
    box(x, s / 2, z + s / 2, s, 0.1, 0.05, 165);
  }
  for (const x of [10.6, 11.4, 12]) shape(x, 0.35, -5, 0.8, 0.7, 0.7, 145, ball);
  // Sala d'attesa: panche, stufa, orologio a pendolo.
  for (const x of [-12.6, -10.2]) {
    box(x, 0.45, 5.4, 1.9, 0.14, 0.7, 150);
    box(x, 0.8, 5.75, 1.9, 0.55, 0.12, 130);
  }
  post(-6.9, 0.6, 5.4, 0.9, 1.2, 60);
  post(-6.9, 1.8, 5.4, 0.25, 1.4, 50);
  box(-6.9, 0.55, 4.95, 0.4, 0.3, 0.05, 255);
  // Biglietteria: bancone con vetrata.
  box(0.4, 0.5, 4.9, 4.4, 1, 0.7, 115);
  box(0.4, 1.04, 4.9, 4.6, 0.1, 0.85, 190);
  for (let x = -1.8; x <= 2.6; x += 0.55) post(x, 1.55, 4.9, 0.07, 1, 200);
  box(-4, 0.9, 6.6, 0.8, 1.8, 1.4, 95);
  // Cabina: banco leve e quadro segnali.
  box(9, 0.55, 6.8, 3, 1.1, 0.8, 105);
  for (let i = 0; i < 6; i++) {
    post(7.9 + i * 0.45, 1.5, 6.8, 0.1, 0.9, 190);
    shape(7.9 + i * 0.45, 2, 6.8, 0.22, 0.22, 0.22, 240, ball);
  }
  box(8, 0.35, 4, 1, 0.7, 1, 130);
  // Semaforo.
  post(16.6, 2, 1, 0.2, 4, 160);
  box(16.6, 4.1, 1, 0.6, 1, 0.4, 70);
  shape(16.6, 4.3, 1.25, 0.3, 0.3, 0.1, 255, ball);
}

function figure(coat, hat = true) {
  const group = new T.Group();
  const part = (x, y, z, w, h, d, v, g) => shape(x, y, z, w, h, d, v, g, group);
  group.userData.legs = [-0.18, 0.18].map((x) => part(x, 0.4, 0, 0.22, 0.8, 0.25, 190));
  part(0, 1.2, 0, 0.72, 0.95, 0.5, coat);
  for (const x of [-0.5, 0.5]) part(x, 1.2, 0, 0.18, 0.85, 0.2, 210);
  part(0, 1.94, 0, 0.58, 0.58, 0.58, 255, ball);
  if (hat) {
    part(0, 2.2, 0, 0.95, 0.1, 0.95, 120, tube);
    part(0, 2.42, 0, 0.52, 0.36, 0.52, 120, tube);
  }
  group.scale.setScalar(1.35);
  scene.add(group);
  return group;
}

function npc(x, z, coat, hat) {
  const body = figure(coat, hat);
  body.position.set(x, 0, z);
  return body;
}

// Un modello per ogni oggetto esaminabile (le porte hanno il loro pannello).
const props = {
  scompartimento({ x, z }) {
    box(x, 1.2, z - 0.55, 1.5, 2.4, 0.15, 200);
    box(x, 1.2, z - 0.45, 1.2, 2.15, 0.1, 100);
    shape(x + 0.4, 1.15, z - 0.35, 0.22, 0.22, 0.22, 255, ball);
  },
  orologio({ x, z }) {
    box(x, 0.45, z, 1, 0.9, 0.6, 95);
    shape(x, 1.35, z, 0.9, 0.2, 0.9, 235, tube).rotation.x = Math.PI / 2;
    box(x, 1.5, z + 0.14, 0.08, 0.34, 0.04, 15);
    box(x - 0.13, 1.35, z + 0.14, 0.28, 0.08, 0.04, 15);
  },
  cappotto({ x, z }) {
    post(x, 1.1, z, 0.12, 2.2, 160);
    box(x, 1.2, z + 0.1, 0.9, 1.4, 0.3, 180);
    shape(x, 2.25, z, 0.7, 0.3, 0.7, 220, tube);
  },
  menu({ x, z }) {
    box(x, 1.5, z - 0.45, 1.8, 1.5, 0.12, 190);
    box(x, 1.5, z - 0.37, 1.55, 1.25, 0.05, 20);
    for (let i = 0; i < 4; i++) box(x - 0.1, 1.95 - i * 0.3, z - 0.32, 1.1 - (i % 2) * 0.3, 0.09, 0.03, 250);
  },
  comanda({ x, z }) {
    box(x, 0.55, z, 2.2, 1.1, 0.7, 100);
    box(x, 1.14, z, 2.35, 0.1, 0.8, 170);
    box(x, 1.24, z, 0.8, 0.12, 0.55, 250);
  },
  aldo: ({ x, z }) => npc(x, z, 235, false),
  carte({ x, z }) {
    for (let i = 0; i < 5; i++)
      box(x - 0.4 + i * 0.2, 0.9, z + (i % 2) * 0.25 - 0.1, 0.2, 0.03, 0.3, 255).rotation.y = i;
    for (const side of [-1, 1]) post(x + side * 0.45, 1.05, z - 0.3, 0.18, 0.35, 235);
  },
  baule({ x, z }) {
    box(x, 0.6, z, 1.9, 1.2, 1.1, 135);
    for (const dx of [-0.65, 0, 0.65]) box(x + dx, 0.62, z, 0.14, 1.26, 1.15, 55);
    box(x, 1.24, z, 1.95, 0.12, 1.15, 210);
  },
  valigia({ x, z }) {
    box(x, 0.65, z, 1.6, 1.3, 0.7, 185);
    for (const dx of [-0.45, 0.45]) box(x + dx, 0.66, z + 0.37, 0.14, 1.32, 0.05, 60);
    box(x, 1.55, z, 0.7, 0.12, 0.14, 255);
    for (const dx of [-0.3, 0.3]) box(x + dx, 1.4, z, 0.1, 0.24, 0.1, 255);
  },
  macchinista: ({ x, z }) => npc(x, z, 130, true),
  neve({ x, z }) {
    shape(x, 0.05, z, 1.8, 0.55, 1.4, 220, ball);
    shape(x + 0.4, 0.33, z + 0.3, 0.12, 0.12, 0.12, 255, ball);
  },
  "leva-ovest": lever,
  "leva-est": lever,
  tabellone({ x, z }) {
    for (const dx of [-1.1, 1.1]) post(x + dx, 0.8, z + 0.2, 0.12, 1.6, 150);
    box(x, 1.8, z + 0.2, 2.6, 1.3, 0.12, 30);
    for (let i = 0; i < 4; i++) box(x, 2.25 - i * 0.3, z + 0.28, 2.2, 0.1, 0.03, 245);
  },
  bruno: ({ x, z }) => npc(x, z, 90, true),
  ferri: ({ x, z }) => npc(x, z, 200, true),
  regolamento({ x, z }) {
    post(x, 0.6, z, 0.12, 1.2, 130);
    box(x, 1.65, z, 0.12, 1.4, 1.1, 240);
    for (let i = 0; i < 4; i++) box(x + 0.09, 2.1 - i * 0.3, z, 0.03, 0.08, 0.8, 30);
  },
  armadietto({ x, z }) {
    box(x, 1.1, z + 0.15, 1.3, 2.2, 0.6, 155);
    box(x, 1.1, z - 0.18, 0.05, 2.1, 0.05, 30);
    for (const dx of [-0.2, 0.2]) box(x + dx, 1.2, z - 0.18, 0.1, 0.3, 0.06, 255);
  },
  registro({ x, z }) {
    post(x, 0.5, z, 0.25, 1, 120);
    box(x, 1.08, z, 1.1, 0.14, 0.8, 250).rotation.x = 0.35;
    box(x, 1.17, z, 0.06, 0.14, 0.8, 40).rotation.x = 0.35;
  },
  cassaforte({ x, z }) {
    box(x, 0.8, z, 1.4, 1.6, 1.1, 75);
    box(x, 0.8, z - 0.58, 1.15, 1.35, 0.06, 165);
    shape(x - 0.2, 0.9, z - 0.66, 0.45, 0.1, 0.45, 250, tube).rotation.x = Math.PI / 2;
    box(x + 0.35, 0.8, z - 0.66, 0.1, 0.55, 0.08, 250);
  },
  telegrafo({ x, z }) {
    box(x, 0.5, z, 1.8, 1, 1, 110);
    box(x - 0.3, 1.2, z, 0.6, 0.4, 0.5, 190);
    shape(x + 0.4, 1.3, z, 0.6, 0.15, 0.6, 245, tube).rotation.x = Math.PI / 2;
    box(x + 0.9, 0.7, z - 0.3, 0.1, 0.9, 0.3, 255);
  },
};

function lever({ x, z }) {
  box(x, 0.2, z, 1.1, 0.4, 0.8, 90);
  box(x, 1, z, 0.14, 1.5, 0.14, 220).rotation.z = -0.45;
  shape(x + 0.38, 1.7, z, 0.35, 0.35, 0.35, 255, ball);
}

scenery();
for (const s of D.SPOTS) {
  // Oggetti un po' più grandi del vero, per leggerli dal divano.
  const before = scene.children.length;
  props[s.id]?.(s);
  const model = new T.Group();
  model.position.set(s.x, 0, s.z);
  for (const child of scene.children.slice(before)) {
    child.position.x -= s.x;
    child.position.z -= s.z;
    model.add(child);
  }
  model.scale.multiplyScalar(1.3);
  scene.add(model);
}

// Porte chiuse: spariscono quando l'enigma è risolto.
const doors = {
  bagagliaio: box(5.5, 1.2, -6.6, 0.25, 2.4, 1.8, 175),
  biglietteria: box(0, 0.9, 2.3, 2, 1.8, 0.2, 180),
  cabina: box(11, 0.9, 2.3, 2, 1.8, 0.2, 180),
};

// Neve che cade, solo all'aperto.
const flakes = Array.from({ length: 260 }, () => {
  for (;;) {
    const x = Math.random() * 44 - 22;
    const z = Math.random() * 28 - 14;
    const inside = Math.abs(x) < 16.5 && ((z < -3.5 && z > -9.5) || (z > 2 && z < 8.5));
    if (!inside) return { x, z, y: Math.random() * 6, speed: 0.5 + Math.random() };
  }
});
const snow = new T.InstancedMesh(cube, new T.MeshBasicMaterial({ color: 0xffffff }), flakes.length);
scene.add(snow);
const dummy = new T.Object3D();
dummy.scale.setScalar(0.07);

scene.add(new T.HemisphereLight(0xdde4ea, 0x30302c, 1.3));
const moon = new T.DirectionalLight(0xffffff, 1.2);
moon.position.set(-6, 22, 9);
moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
Object.assign(moon.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22 });
scene.add(moon);
for (const { x, z } of D.PLACES) {
  const light = new T.PointLight(0xffffff, 12, 9, 1.8);
  light.position.set(x, 3, z < 0 ? -6.5 : 5);
  scene.add(light);
}

const azimuth = D.AZIMUTH;
const elevation = 0.72;
camera.position.set(
  36 * Math.cos(elevation) * Math.sin(azimuth),
  36 * Math.sin(elevation),
  36 * Math.cos(elevation) * Math.cos(azimuth),
);
camera.lookAt(0, 0, 0);
camera.updateMatrixWorld();
// Angoli di ciò che deve stare sempre sullo schermo.
const corners = [];
for (const x of [-20, 17])
  for (const z of [-9.2, 8.2])
    for (const y of [0, 2.8])
      corners.push(new T.Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse));

let size = "";
function resize() {
  const width = world.clientWidth;
  const height = world.clientHeight;
  if (!width || !height || size === width + "x" + height) return;
  size = width + "x" + height;
  filter.resize(width, height);
  labels.width = width;
  labels.height = height;
  const xs = corners.map((c) => c.x);
  const ys = corners.map((c) => c.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const h = Math.max(
    (Math.max(...ys) - cy) * 1.02,
    ((Math.max(...xs) - cx) * 1.02 * height) / width,
  );
  const w = (h * width) / height;
  Object.assign(camera, { left: cx - w, right: cx + w, top: cy + h, bottom: cy - h });
  camera.updateProjectionMatrix();
}

const point = new T.Vector3();
function write(text, x, y, z, color, px, atY) {
  point.set(x, y, z).project(camera);
  const sx = ((point.x + 1) / 2) * labels.width;
  const sy = atY ?? ((1 - point.y) / 2) * labels.height;
  ctx.font = `bold ${px}px Consolas, ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#000c";
  ctx.strokeText(text, sx, sy);
  ctx.fillStyle = color;
  ctx.fillText(text, sx, sy);
}

const figures = new Map(); // id del telefono -> sagoma

export function draw(game, players, waiting, now) {
  resize();
  players.forEach((p, i) => {
    let body = figures.get(p.id);
    if (!body) figures.set(p.id, (body = figure(165 + (p.n % 3) * 20)));
    body.visible = p.online;
    // Piccolo scarto, così chi si ferma nello stesso punto resta visibile.
    const angle = (i / Math.max(1, players.length)) * Math.PI * 2;
    body.position.set(p.x + Math.cos(angle) * 0.35, 0, p.z + Math.sin(angle) * 0.35);
    const walking = p.dx || p.dy;
    const swing = walking ? Math.sin(now / 90 + i) * 0.5 : 0;
    body.userData.legs[0].rotation.x = swing;
    body.userData.legs[1].rotation.x = -swing;
  });
  for (const [id, mesh] of Object.entries(doors)) mesh.visible = !game.doors.has(id);
  flakes.forEach((f, i) => {
    dummy.position.set(
      f.x + Math.sin(now / 900 + i) * 0.3,
      6 - ((f.y + (now / 1000) * f.speed) % 6),
      f.z,
    );
    dummy.updateMatrix();
    snow.setMatrixAt(i, dummy.matrix);
  });
  snow.instanceMatrix.needsUpdate = true;
  filter.render(scene, camera, now / 1000);

  ctx.clearRect(0, 0, labels.width, labels.height);
  const px = Math.max(11, Math.round(labels.width / 110));
  for (const place of D.PLACES)
    write(place.name, place.x, place.z < 0 ? 3.3 : 0.5, place.z + (place.z < 0 ? 0 : 0.6), "#d8d4c8", px);
  for (const s of D.SPOTS) {
    if (s.hidden || (s.opens && game.doors.has(s.opens))) continue;
    if (s.lock?.pair && game.doors.has(s.lock.pair)) continue;
    const locked = s.lock && !game.solved.has(s.id);
    write(locked ? "◆" : "▼", s.x, 2.7, s.z, locked ? "#ff9f6b" : "#e9d8a6", px);
  }
  for (const { spot, text } of waiting)
    write(text, spot.x, 3.3, spot.z, "#ffd166", px + 2);
  const placed = [];
  players.forEach((p) => {
    if (!p.online) return;
    const { x, z } = figures.get(p.id).position;
    // Se due nomi si coprono, quello successivo sale di una riga.
    point.set(x, 2.95, z).project(camera);
    const sx = ((point.x + 1) / 2) * labels.width;
    let sy = ((1 - point.y) / 2) * labels.height;
    const text = `${p.n} ${p.name}`;
    const half = (text.length * px * 0.6) / 2;
    while (placed.some((o) => Math.abs(o.sx - sx) < o.half + half && Math.abs(o.sy - sy) < px)) sy -= px;
    placed.push({ sx, sy, half });
    write(text, x, 2.95, z, p.color, px, sy);
    write("●", x, 0.05, z + 0.45, p.color, px);
  });
}
