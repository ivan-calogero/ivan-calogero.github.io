// Il treno in sezione: scena 3D filtrata in ASCII, con sopra le etichette a colori.
import * as T from "./lib/three.min.js";
import { asciiFilter } from "./ascii.js";
import * as D from "./data.js";

const worldX = (x) => (x - 800) / 50;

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
// Cilindro con la faccia rivolta alla camera (ruote, quadrante).
function disc(x, y, z, size, depth, v) {
  shape(x, y, z, size, depth, size, v, tube).rotation.x = Math.PI / 2;
}

function wagon({ x }) {
  const c = worldX(x + 255);
  shape(c, -0.15, -0.4, 10.2, 0.3, 3.4, 95);
  shape(c, 1.9, -2.1, 10.2, 3.9, 0.2, 58);
  shape(c, 0.45, -1.98, 10.2, 0.1, 0.05, 120);
  shape(c, 4, -0.9, 10.5, 0.28, 2.6, 135);
  for (const side of [-1, 1]) shape(c + side * 5.05, 1.9, -0.9, 0.14, 4, 2.4, 110);
  for (let i = 0; i < 4; i++) {
    const wx = c - 3.6 + i * 2.4;
    shape(wx, 2.75, -1.98, 1.45, 1.1, 0.08, 150);
    shape(wx, 2.75, -1.92, 1.22, 0.88, 0.08, 12);
  }
  for (const dx of [-3.8, -2.4, 2.4, 3.8]) {
    disc(c + dx, -0.75, 0.6, 1.05, 0.3, 75);
    disc(c + dx, -0.75, 0.8, 0.35, 0.2, 175);
  }
  const lamp = new T.PointLight(0xffffff, 14, 9, 1.8);
  lamp.position.set(c, 3.4, 0.2);
  scene.add(lamp);
}

const props = {
  orologio(x) {
    shape(x, 0.45, -0.9, 1.5, 0.9, 0.9, 80);
    disc(x, 1.55, -0.9, 1.3, 0.3, 225);
    disc(x, 1.55, -0.72, 1, 0.1, 160);
    shape(x - 0.14, 1.67, -0.64, 0.09, 0.45, 0.05, 15).rotation.z = 0.8;
    shape(x + 0.12, 1.45, -0.64, 0.09, 0.35, 0.05, 15).rotation.z = 0.9;
  },
  porta(x) {
    shape(x, 1.55, -1.92, 1.9, 3.1, 0.15, 180);
    shape(x, 1.5, -1.82, 1.55, 2.85, 0.1, 85);
    for (const y of [0.85, 2.15]) shape(x, y, -1.74, 1.05, 0.9, 0.05, 115);
    shape(x + 0.55, 1.45, -1.65, 0.24, 0.24, 0.24, 250, ball);
  },
  comande(x) {
    shape(x, 0.95, -0.8, 2.2, 0.16, 1.3, 185);
    shape(x, 0.45, -0.8, 0.2, 0.9, 0.2, 100);
    for (const side of [-1, 1]) {
      const page = shape(x + side * 0.4, 1.35, -0.7, 0.75, 0.12, 0.9, 240);
      page.rotation.set(0.7, 0, side * 0.12);
    }
  },
  vassoio(x) {
    shape(x, 0.5, -0.8, 0.25, 1, 0.25, 90);
    shape(x, 1.05, -0.8, 1.9, 0.14, 1.1, 170, tube);
    shape(x - 0.3, 1.5, -0.8, 0.75, 0.7, 0.75, 235, ball);
    shape(x - 0.3, 1.9, -0.8, 0.18, 0.18, 0.18, 250, ball);
    shape(x - 0.75, 1.55, -0.8, 0.5, 0.13, 0.13, 220).rotation.z = -0.6;
    shape(x + 0.5, 1.3, -0.7, 0.35, 0.35, 0.35, 225, tube);
  },
  turni(x) {
    shape(x, 1.6, -1.9, 1.9, 1.7, 0.1, 110);
    shape(x, 1.6, -1.82, 1.6, 1.45, 0.06, 230);
    for (let i = 0; i < 4; i++)
      shape(x - 0.08, 2.05 - i * 0.3, -1.76, 1.2 - (i % 2) * 0.3, 0.09, 0.03, 25);
  },
  valigia(x) {
    shape(x, 0.65, -0.7, 2, 1.3, 0.8, 120);
    for (const dx of [-0.6, 0.6]) shape(x + dx, 0.65, -0.27, 0.16, 1.34, 0.06, 65);
    for (const dx of [-0.35, 0.35]) shape(x + dx, 1.45, -0.7, 0.14, 0.3, 0.14, 225);
    shape(x, 1.62, -0.7, 0.85, 0.14, 0.14, 225);
  },
};

function furnish() {
  // Vagone letti: cuccette a castello.
  for (const x of [-13.6, -8]) {
    for (const y of [0.55, 1.9]) {
      shape(x, y, -1.45, 2.2, 0.25, 1, 120);
      shape(x - 0.7, y + 0.22, -1.45, 0.65, 0.22, 0.8, 200);
    }
  }
  // Ristorante: sedie e lampade da tavolo.
  for (const x of [-4.6, -1.3, 3.3]) {
    shape(x, 0.55, -1.3, 0.8, 0.14, 0.7, 105);
    shape(x - 0.34, 1.1, -1.3, 0.12, 1.1, 0.7, 105);
  }
  // Bagagliaio: casse accatastate.
  for (const [x, y, s] of [
    [6.1, 0.55, 1.1],
    [10, 0.5, 1],
    [10.1, 1.45, 0.8],
    [14.6, 0.65, 1.3],
  ]) {
    shape(x, y, -1.4, s, s, s, 90);
    shape(x, y, -1.4 + s / 2, s, 0.1, 0.04, 140);
  }
}

D.WAGONS.forEach(wagon);
furnish();
D.SPOTS.forEach((s) => props[s.id](worldX(s.x)));
// Ganci, binari e neve a terra.
for (const x of [-5.5, 5]) shape(worldX(800) + x, 0.1, -0.4, 0.5, 0.25, 0.4, 130);
shape(0, -1.4, 0.6, 90, 0.14, 0.3, 160);
shape(0, -2.3, -0.5, 90, 1.4, 5, 115);

scene.add(new T.HemisphereLight(0xdde4ea, 0x30302c, 1.5));
const moon = new T.DirectionalLight(0xffffff, 1.3);
moon.position.set(-8, 14, 16);
moon.castShadow = true;
moon.shadow.mapSize.set(2048, 1024);
Object.assign(moon.shadow.camera, { left: -26, right: 26, top: 12, bottom: -12 });
scene.add(moon);

const figures = new Map(); // id -> sagoma 3D
function figure(n) {
  const group = new T.Group();
  // Cappotto pieno e volto chiarissimo: la sagoma stacca dalla parete scura.
  const coat = 165 + (n % 3) * 20;
  const legs = [-0.18, 0.18].map((x) => shape(x, 0.4, 0, 0.2, 0.8, 0.25, 190, cube, group));
  shape(0, 1.2, 0, 0.72, 0.95, 0.45, coat, cube, group);
  for (const x of [-0.5, 0.5]) shape(x, 1.2, 0, 0.18, 0.85, 0.2, 200, cube, group);
  shape(0, 1.94, 0, 0.56, 0.56, 0.56, 255, ball, group);
  shape(0, 2.2, 0, 0.95, 0.1, 0.7, 150, tube, group);
  shape(0, 2.42, 0, 0.52, 0.36, 0.52, 150, tube, group);
  group.scale.setScalar(1.2);
  group.userData.legs = legs;
  scene.add(group);
  return group;
}

let size = "";
function resize() {
  const width = world.clientWidth;
  const height = world.clientHeight;
  if (!width || !height) return false;
  if (size === width + "x" + height) return true;
  size = width + "x" + height;
  filter.resize(width, height);
  labels.width = width;
  labels.height = height;
  // Il treno (32,6 unità) deve starci tutto, qualunque sia il formato dello schermo.
  const h = Math.max(16.4 / (width / height), 3.9);
  const w = (h * width) / height;
  Object.assign(camera, { left: -w, right: w, top: h, bottom: -h });
  camera.position.set(0, 1.6 + 36 * Math.sin(0.22), 36 * Math.cos(0.22));
  camera.lookAt(0, 1.6, 0);
  camera.updateProjectionMatrix();
  return true;
}

const point = new T.Vector3();
function write(text, x, y, z, color, px) {
  point.set(x, y, z).project(camera);
  const sx = ((point.x + 1) / 2) * labels.width;
  const sy = ((1 - point.y) / 2) * labels.height;
  ctx.font = `bold ${px}px Consolas, ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#000c";
  ctx.strokeText(text, sx, sy);
  ctx.fillStyle = color;
  ctx.fillText(text, sx, sy);
}

// players: tutti i giocatori; waiting: oggetti cooperativi con i presenti.
export function draw(players, waiting, now) {
  if (!resize()) return;
  const slots = players.length;
  players.forEach((p, i) => {
    let body = figures.get(p.id);
    if (!body) figures.set(p.id, (body = figure(p.n)));
    body.visible = p.online;
    // Sagome affiancate, così restano leggibili anche davanti allo stesso oggetto.
    body.position.set(
      worldX(p.x) + (i - (slots - 1) / 2) * 1.15,
      0,
      1 + (i % 2) * 0.3,
    );
    const step = p.dir ? Math.sin(now / 90 + i) * 0.5 : 0;
    body.userData.legs[0].rotation.x = step;
    body.userData.legs[1].rotation.x = -step;
  });
  filter.render(scene, camera, now / 1000);

  ctx.clearRect(0, 0, labels.width, labels.height);
  const px = Math.max(12, Math.round(labels.width / 90));
  for (const w of D.WAGONS)
    write(w.name, worldX(w.x + 255), 4.5, -0.9, "#d8d4c8", px);
  for (const s of D.SPOTS)
    write("▼", worldX(s.x), 3.35, -0.8, "#e9d8a6", px);
  for (const { spot, text } of waiting)
    write(text, worldX(spot.x), -1.45, 1, "#ffd166", px + 2);
  players.forEach((p, i) => {
    if (!p.online) return;
    const { x, z } = figures.get(p.id).position;
    write(String(p.n), x, -0.6, z + 0.6, p.color, px + 4);
    write(p.name, x, 3.15 + (i % 3) * 0.38, z, p.color, px);
  });
}
