// La stazione e il treno in vista isometrica, filtrati in ASCII, con sopra le etichette.
import * as T from "./lib/three.min.js";
import { asciiFilter } from "./ascii.js";
import * as D from "./data.js";

// Pensata per schermi molto grandi: poco margine attorno e oggetti piccoli.
const MARGIN = 1.06;
const PROP_SCALE = 1.1;
const FIGURE_SCALE = 1.15;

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

function room(c, shade, z = 5.1, width = 10) {
  const half = width / 2;
  box(c, -0.02, z, width, 0.16, 5.6, shade);
  wall(c - half, c + half, z - 2.8, 1.55, 135, c);
  wall(c - half, c + half, z + 2.8, 0.4, 135);
  for (const side of [-1, 1]) box(c + side * half, 0.75, z, 0.24, 1.5, 5.8, 115);
}

// La caldaia e la biella devono leggersi anche a distanza.
function engine() {
  box(-19.6, 0.7, -6.5, 7, 0.6, 3.8, 130);
  box(-17.4, 2, -6.5, 2.1, 2.6, 3.6, 125);
  box(-17.4, 2.4, -4.65, 1.3, 1.1, 0.1, 245);
  box(-17.4, 3.45, -6.5, 2.6, 0.22, 4.1, 210);
  shape(-20.7, 1.9, -6.5, 2.5, 4.6, 2.5, 105, tube).rotation.z = Math.PI / 2;
  for (const x of [-22.7, -21, -19.2])
    shape(x, 1.9, -6.5, 2.58, 0.13, 2.58, 190, tube).rotation.z = Math.PI / 2;
  post(-22, 3.5, -6.5, 0.8, 1.8, 90);
  post(-22, 4.4, -6.5, 1.2, 0.32, 215);
  for (const x of [-22, -20.1, -18.2, -16.9]) {
    shape(x, 0.75, -4.5, 1.55, 0.34, 1.55, 180, tube).rotation.x = Math.PI / 2;
    shape(x, 0.75, -4.3, 1.15, 0.1, 1.15, 38, tube).rotation.x = Math.PI / 2;
  }
  box(-19.55, 0.68, -4.15, 5.4, 0.15, 0.14, 240);
  for (let i = 0; i < 4; i++)
    shape(-22 + i * 0.8, 5 + i * 0.4, -6.5, 0.75 + i * 0.45, 0.8 + i * 0.2, 1, 215 - i * 38, ball);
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
  box(0, -0.45, 0, 130, 0.5, 90, 28);
  for (const z of [-5.2, -7.8, -11.2, -13.1]) box(0, -0.15, z, 90, 0.12, 0.2, 110);
  for (let x = -26; x <= 32; x += 1.1) box(x, -0.17, -12.15, 0.3, 0.05, 3, 75);
  car(-11, -11);
  car(0, 0);
  car(11);
  car(22, 22);
  for (const x of [-5.5, 5.5, 16.5]) box(x, 0.02, -6.6, 1.2, 0.12, 1.4, 130);
  engine();
  // Grata del postale, accesso solo dalla banchina.
  for (let z = -7.5; z < -5.5; z += 0.36) box(16.5, 1, z, 0.14, 2, 0.13, 200);
  box(16.5, 2, -6.5, 0.2, 0.15, 2.3, 210);
  // Banchina.
  box(5, -0.12, -1, 44, 0.2, 5, 62);
  for (let x = -16; x <= 26; x += 2) box(x, 0, -1, 0.06, 0.02, 4.8, 25);
  for (const x of [-7.5, 7.5, 18.5]) lamp(x, -3);
  for (const x of [-4, 4]) {
    box(x, 0.45, -2.9, 1.8, 0.14, 0.6, 160);
    box(x, 0.8, -3.15, 1.8, 0.4, 0.1, 140);
  }
  // Stazione.
  room(-11, 42);
  room(0, 48);
  // Corpo unico della stazione, pensilina e pilastri in muratura.
  box(-5.5, 0.8, 5.1, 1, 1.6, 5.8, 105);
  for (const x of [-16, -12.5, -9.5, -5.5, -1.5, 1.5, 5]) {
    box(x, 1.45, 2.3, 0.36, 2.9, 0.4, 180);
    box(x, 0.4, 2.3, 0.64, 0.8, 0.65, 110);
  }
  box(-5.5, 3, 2.1, 21.6, 0.24, 1.4, 95);
  box(-5.5, 3.14, 2.74, 21.6, 0.12, 0.16, 225);
  box(-5.5, 3.55, 2.6, 7, 1.1, 0.25, 30);
  room(11, 36, 7.1, 8);
  box(11, 0, 2.9, 2, 0.1, 3, 100);
  for (const x of [9.95, 12.05]) box(x, 0.4, 2.9, 0.1, 0.8, 3, 150);
  room(22, 30);
  // Binario morto del deposito, con scaffale di casse.
  for (const z of [5.5, 6.5]) box(22, 0.08, z, 9.6, 0.06, 0.12, 120);
  for (let x = 18; x <= 26; x++) box(x, 0.07, 6, 0.25, 0.04, 1.5, 55);
  for (const [x, z, s] of [[18, 7.3, 0.8], [23, 7.3, 0.9], [26.1, 4.8, 0.7]]) box(x, s / 2, z, s, s, s, 105);
  // Vagone postale: casellario e sacchi.
  for (let x = 20.8; x <= 23; x += 0.55)
    for (const y of [1.1, 1.65, 2.2]) box(x, y, -8.8, 0.45, 0.4, 0.2, 190);
  for (const [x, z] of [[18.2, -5.2], [19, -4.9], [25.8, -5.4], [25.4, -4.9]])
    shape(x, 0.4, z, 0.85, 0.85, 0.85, 145, ball);
  for (const x of [5.5, 16.1]) tree(x, 5.5, 1.2);
  for (const [x, z, s] of [[-18, 2, 1.3], [-17.5, 6.5, 1], [28.5, 3, 1.1], [28.2, 7, 1.4], [28.8, -8, 1.2], [-5.5, 9, 0.8], [5.5, 2.8, 0.7]])
    tree(x, z, s);
  // Bosco sui margini, visibile con l'inquadratura più larga.
  for (const [x, z, s] of [[-21, -2, 1.1], [-20, -12, 1.4], [-13, -12.5, 1], [-4, -13, 1.3], [7, -12, 1.1], [15, -13, 1.5], [24, -12, 1.2], [31, -3, 1.2], [22, 11, 1.3], [13, 12, 1], [3, 12.5, 1.4], [-9, 12, 1.1], [-20, 11, 1.5]])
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
  box(9, 0.55, 8.8, 3, 1.1, 0.8, 105);
  for (let i = 0; i < 6; i++) {
    post(7.9 + i * 0.45, 1.5, 8.8, 0.1, 0.9, 190);
    shape(7.9 + i * 0.45, 2, 8.8, 0.22, 0.22, 0.22, 240, ball);
  }
  box(8, 0.35, 6, 1, 0.7, 1, 130);
  // Semaforo.
  post(27.6, 2, 1, 0.2, 4, 160);
  box(27.6, 4.1, 1, 0.6, 1, 0.4, 70);
  shape(27.6, 4.3, 1.25, 0.3, 0.3, 0.1, 255, ball);
}

// Le sagome sono solo quelle dei giocatori.
function figure(coat) {
  const group = new T.Group();
  const part = (x, y, z, w, h, d, v, g) => shape(x, y, z, w, h, d, v, g, group);
  group.userData.legs = [-0.18, 0.18].map((x) => part(x, 0.4, 0, 0.22, 0.8, 0.25, 190));
  part(0, 1.2, 0, 0.72, 0.95, 0.5, coat);
  for (const x of [-0.5, 0.5]) part(x, 1.2, 0, 0.18, 0.85, 0.2, 210);
  part(0, 1.94, 0, 0.58, 0.58, 0.58, 255, ball);
  part(0, 2.2, 0, 0.95, 0.1, 0.95, 120, tube);
  part(0, 2.42, 0, 0.52, 0.36, 0.52, 120, tube);
  group.scale.setScalar(FIGURE_SCALE);
  scene.add(group);
  return group;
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
  vassoio({ x, z }) {
    post(x, 0.45, z, 0.2, 0.9, 90);
    post(x, 0.94, z, 1.4, 0.1, 170);
    shape(x - 0.3, 1.22, z - 0.1, 0.5, 0.45, 0.5, 235, ball);
    post(x - 0.3, 1.48, z - 0.1, 0.16, 0.1, 235);
    post(x + 0.05, 1.1, z + 0.35, 0.2, 0.2, 245);
    box(x + 0.35, 1.01, z, 0.55, 0.03, 0.75, 255).rotation.y = 0.3;
  },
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
  diario({ x, z }) {
    box(x, 0.4, z, 1.2, 0.8, 0.9, 100);
    box(x + 0.2, 0.86, z + 0.05, 0.65, 0.12, 0.7, 245);
    post(x - 0.4, 0.9, z - 0.15, 0.4, 0.16, 70);
    post(x - 0.4, 1.15, z - 0.15, 0.3, 0.35, 255);
    post(x - 0.4, 1.38, z - 0.15, 0.4, 0.12, 70);
  },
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
  deposizione({ x, z }) {
    post(x, 0.4, z, 0.2, 0.8, 90);
    box(x, 0.84, z, 1.3, 0.1, 0.95, 130);
    box(x + 0.25, 0.91, z + 0.05, 0.6, 0.03, 0.75, 250);
    post(x - 0.3, 1.04, z - 0.1, 0.55, 0.3, 200);
    box(x - 0.3, 0.93, z + 0.2, 0.55, 0.07, 0.25, 60);
  },
  lettera({ x, z }) {
    box(x, 0.45, z, 1.1, 0.9, 0.55, 140);
    for (const dx of [-0.25, 0.25]) box(x + dx, 1.02, z, 0.08, 0.25, 0.08, 200);
    box(x, 1.16, z, 0.58, 0.08, 0.08, 200);
    box(x + 0.15, 1.05, z + 0.2, 0.6, 0.5, 0.05, 255).rotation.z = -0.25;
  },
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
  bottone({ x, z }) {
    post(x, 0.12, z, 0.45, 0.12, 250);
    box(x + 0.3, 0.07, z + 0.15, 0.4, 0.05, 0.3, 90);
  },
  sonnifero({ x, z }) {
    post(x, 0.3, z, 0.35, 0.6, 210);
    post(x, 0.67, z, 0.22, 0.14, 90);
    post(x + 0.45, 0.1, z + 0.2, 0.22, 0.14, 90);
  },
  grembiule({ x, z }) {
    post(x, 0.9, z, 0.12, 1.8, 130);
    box(x + 0.1, 1.05, z, 0.12, 1.1, 0.8, 240);
    box(x + 0.19, 0.95, z, 0.05, 0.25, 0.45, 110);
  },
  guanto({ x, z }) {
    shape(x, 0.05, z, 1.2, 0.3, 1, 220, ball);
    box(x, 0.25, z, 0.55, 0.14, 0.45, 40);
    for (let i = 0; i < 4; i++) box(x - 0.2 + i * 0.13, 0.25, z - 0.35, 0.1, 0.12, 0.3, 40);
  },
  pendolo({ x, z }) {
    post(x, 1.1, z, 0.16, 2.2, 150);
    shape(x, 2.3, z, 0.95, 0.2, 0.95, 240, tube).rotation.x = Math.PI / 2;
    box(x, 2.45, z + 0.14, 0.07, 0.34, 0.04, 15);
    box(x + 0.13, 2.3, z + 0.14, 0.28, 0.07, 0.04, 15);
  },
  telegramma({ x, z }) {
    box(x, 0.45, z, 1.5, 0.9, 0.75, 100);
    box(x, 0.93, z, 0.85, 0.05, 0.55, 250);
    for (const side of [-1, 1]) box(x + side * 0.2, 0.97, z, 0.5, 0.03, 0.06, 80).rotation.y = side * 0.55;
  },
  fotografia({ x, z }) {
    box(x, 0.35, z, 1.2, 0.7, 0.9, 120);
    box(x, 1.15, z, 0.9, 0.75, 0.1, 230);
    for (const dx of [-0.17, 0.17]) shape(x + dx, 1.2, z + 0.08, 0.24, 0.3, 0.1, 40, ball);
  },
  orme({ x, z }) {
    for (let i = 0; i < 4; i++) {
      box(x - 0.3, 0.08, z - 0.75 + i * 0.5, 0.25, 0.03, 0.38, 200);
      box(x + 0.3, 0.08, z - 0.55 + i * 0.5, 0.16, 0.03, 0.22, 200);
    }
  },
  mozzicone({ x, z }) {
    box(x, 0.3, z, 0.8, 0.6, 0.8, 100);
    post(x, 0.64, z, 0.55, 0.08, 160);
    box(x, 0.75, z, 0.5, 0.12, 0.14, 230).rotation.y = 0.6;
  },
  braciere({ x, z }) {
    post(x, 0.45, z, 0.9, 0.9, 60);
    for (const [dx, dz] of [[-0.2, 0], [0.15, -0.15], [0.1, 0.2]])
      box(x + dx, 0.95, z + dz, 0.3, 0.04, 0.35, 250).rotation.set(0.3, dx * 4, 0.2);
  },
  carrello({ x, z }) {
    box(x, 0.55, z, 1.9, 0.3, 1.3, 165);
    for (const dx of [-0.65, 0.65])
      for (const dz of [-0.5, 0.5])
        shape(x + dx, 0.32, z + dz, 0.55, 0.15, 0.55, 90, tube).rotation.x = Math.PI / 2;
    post(x, 1.1, z, 0.14, 0.8, 200);
    box(x, 1.5, z, 1.2, 0.12, 0.14, 220);
  },
};

function lever({ x, z }) {
  box(x, 0.2, z, 1.1, 0.4, 0.8, 90);
  box(x, 1, z, 0.14, 1.5, 0.14, 220).rotation.z = -0.45;
  shape(x + 0.38, 1.7, z, 0.35, 0.35, 0.35, 255, ball);
}

scenery();
for (const s of D.SPOTS) {
  // Oggetti appena più grandi del vero, per leggerli dal divano.
  const before = scene.children.length;
  props[s.id]?.(s);
  const model = new T.Group();
  model.position.set(s.x, 0, s.z);
  for (const child of scene.children.slice(before)) {
    child.position.x -= s.x;
    child.position.z -= s.z;
    model.add(child);
  }
  model.scale.multiplyScalar(PROP_SCALE);
  scene.add(model);
}

// Porte chiuse: spariscono quando l'enigma è risolto.
const doors = {
  bagagliaio: box(5.5, 1.2, -6.6, 0.25, 2.4, 1.8, 175),
  biglietteria: box(0, 0.9, 2.3, 2, 1.8, 0.2, 180),
  cabina: box(11, 0.9, 4.3, 2, 1.8, 0.2, 180),
};

// Neve che cade, solo all'aperto.
const flakes = Array.from({ length: 260 }, () => {
  for (;;) {
    const x = Math.random() * 62 - 27;
    const z = Math.random() * 34 - 17;
    const inside = x > -16.5 && x < 27 && ((z < -3.5 && z > -9.5) || (z > 2 && z < 10));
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
Object.assign(moon.shadow.camera, { left: -32, right: 32, top: 22, bottom: -22 });
scene.add(moon);
for (const { x, z } of D.PLACES) {
  const light = new T.PointLight(0xffffff, 12, 9, 1.8);
  light.position.set(x, 3, z < 0 ? -6.5 : z - 3);
  scene.add(light);
}

const azimuth = D.AZIMUTH;
const elevation = 0.84;
camera.position.set(
  36 * Math.cos(elevation) * Math.sin(azimuth),
  36 * Math.sin(elevation),
  36 * Math.cos(elevation) * Math.cos(azimuth),
);
camera.lookAt(0, 0, 0);
camera.updateMatrixWorld();
// Angoli di ciò che deve stare sempre sullo schermo.
const corners = [];
// Treno e stazione separati: un unico rettangolo lascerebbe vuoti i lati.
for (const [x1, x2, z1, z2] of [[-23.5, 27, -10, -3.4], [-17, 27.2, -3.4, 10.8]])
  for (const x of [x1, x2])
    for (const z of [z1, z2])
      for (const y of [0, 2.8])
        corners.push(new T.Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse));

let size = "";
let width = 0;
let height = 0;
function resize() {
  // Fino a 2x: nitido anche sui 4K con l'interfaccia del sistema ingrandita.
  const ratio = Math.min(2, devicePixelRatio || 1);
  const key = `${world.clientWidth}x${world.clientHeight}x${ratio}`;
  if (!world.clientWidth || !world.clientHeight || size === key) return;
  size = key;
  width = world.clientWidth;
  height = world.clientHeight;
  filter.resize(Math.round(width * ratio), Math.round(height * ratio));
  labels.width = Math.round(width * ratio);
  labels.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const xs = corners.map((c) => c.x);
  const ys = corners.map((c) => c.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const h =
    MARGIN *
    Math.max(Math.max(...ys) - cy, ((Math.max(...xs) - cx) * height) / width);
  const w = (h * width) / height;
  Object.assign(camera, { left: cx - w, right: cx + w, top: cy + h, bottom: cy - h });
  camera.updateProjectionMatrix();
}

const point = new T.Vector3();
function write(text, x, y, z, color, px, atY) {
  point.set(x, y, z).project(camera);
  const edge = (text.length * 0.32 + 0.4) * px;
  const sx = Math.max(edge, Math.min(width - edge, ((point.x + 1) / 2) * width));
  const sy = atY ?? ((1 - point.y) / 2) * height;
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

  ctx.clearRect(0, 0, width, height);
  const px = Math.max(12, Math.round(width / 94));
  write("PASSO CORVO", -5.5, 3.6, 2.6, "#ffda88", px * 1.15);
  write("BANCHINA", 21.8, 0.1, -0.4, "#dec393", px);
  write("NOTTURNO", -19.5, 0, -3.3, "#ffda88", px);
  for (const place of D.PLACES)
    write(place.name, place.x, place.z < 0 ? 3.3 : 0.5, place.z + (place.z < 0 ? 0 : 0.6), place.z < 0 ? "#fff2ce" : "#b9e2ef", px);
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
    const sx = ((point.x + 1) / 2) * width;
    let sy = ((1 - point.y) / 2) * height;
    const text = `${p.n} ${p.name}`;
    const half = (text.length * px * 0.6) / 2;
    const anchor = sy;
    let step = 0;
    while (placed.some((o) => Math.abs(o.sx - sx) < o.half + half && Math.abs(o.sy - sy) < px)) {
      step++;
      sy = anchor - step * px * 1.2;
      if (sy < px) sy = anchor + step * px * 1.2;
    }
    placed.push({ sx, sy, half });
    write(text, x, 2.95, z, p.color, px, sy);
    point.set(x, 0.05, z + 0.35).project(camera);
    const foot = ((1 - point.y) / 2) * height;
    ctx.beginPath();
    ctx.ellipse(sx, foot, px * 0.94, px * 0.47, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });
}
