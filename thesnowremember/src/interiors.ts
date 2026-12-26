import type { Kit } from "./world";
import type { Area } from "./places";

// The central aisle stays clear in every cutaway. Furniture owns its collision footprint.
export function furnish(
  a: Area,
  { box, post, table, block, sign, light, chair, paper, door, ball }: Kit,
) {
  function lamp(x: number, z: number, y = 0.9, scale = 1) {
    post(x, y + 0.04, z, 0.36, 0.08, 43);
    post(x, y + 0.4 * scale, z, 0.055, 0.8 * scale, 164);
    post(x, y + 0.83 * scale, z, 0.56, 0.34, -215);
    post(x, y + 1.02 * scale, z, 0.38, 0.07, 54);
    light(x, y + 0.68 * scale, z + 0.23, 6, 4);
  }
  function clock(x: number, y: number) {
    for (const [w, z, v] of [
      [0.93, -3.69, 23],
      [0.81, -3.61, -185],
    ])
      post(x, y, z, w, 0.09, v).rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++)
      box(
        x + 0.33 * Math.sin((i * Math.PI) / 6),
        y + 0.33 * Math.cos((i * Math.PI) / 6),
        -3.54,
        0.04,
        0.08,
        0.04,
        13,
      ).rotation.z = (-i * Math.PI) / 6;
    box(x - 0.13, y, -3.5, 0.29, 0.04, 0.04, 15);
    box(x + 0.08, y + 0.12, -3.5, 0.035, 0.28, 0.05, 12).rotation.z = -0.58;
  }
  function file(x: number, z: number, n: number) {
    for (let j = 0; j < n; j++) {
      let u = x + j * 0.88;
      block(u, z, 0.86, 0.75);
      box(u, 1.3, z, 0.86, 2.6, 0.75, 72);
      for (let i = 0; i < 5; i++) {
        const y = 0.28 + i * 0.51,
          d = z + 0.4 + (i === 2 && j === 1 ? 0.26 : 0);
        box(u, y, d - 0.18, 0.79, 0.45, 0.43, 94);
        box(u, y + 0.07, d + 0.06, 0.32, 0.11, 0.04, 191);
        box(u, y - 0.07, d + 0.09, 0.28, 0.053, 0.08, 23);
      }
    }
  }
  function phone(x: number, z: number) {
    box(x, 1, z, 0.46, 0.19, 0.41, 18);
    post(x, 1.11, z + 0.06, 0.22, 0.04, 186);
    post(x, 1.14, z + 0.06, 0.1, 0.04, 24);
    box(x, 1.27, z - 0.12, 0.56, 0.11, 0.13, 20);
    for (const i of [-1, 1]) post(x + i * 0.23, 1.19, z - 0.12, 0.16, 0.18, 25);
  }
  function typewriter(x: number, z: number) {
    box(x, 1, z, 0.75, 0.19, 0.59, 22);
    box(x, 1.19, z - 0.16, 0.72, 0.26, 0.26, 46);
    post(x, 1.33, z - 0.22, 0.13, 0.94, 16).rotation.z = Math.PI / 2;
    box(x, 1.52, z - 0.25, 0.53, 0.42, 0.029, 213).rotation.x = -0.11;
    for (let i = 0; i < 3; i++)
      for (let j = -4; j <= 4; j++)
        post(x + j * 0.073, 1.1, z + 0.02 + i * 0.089, 0.047, 0.05, 194);
  }
  function desk(x: number, z: number, writer = true) {
    table(x, z, 2.76, 1.24);
    box(x - 0.99, 0.44, z, 0.65, 0.82, 1.13, 63);
    for (let i = 0; i < 3; i++)
      box(x - 0.99, 0.19 + i * 0.25, z + 0.57, 0.55, 0.215, 0.05, 103);
    if (writer) typewriter(x, z);
    else phone(x, z);
    for (let i = 0; i < 4; i++)
      paper(
        x + 0.56 + i * 0.13,
        z + Math.sin(i * 3.4) * 0.33,
        0.91 + i * 0.013,
      );
    lamp(x - 1, z - 0.23);
  }
  function board(x: number, y: number, z: number) {
    box(x, y, z, 2.6, 1.53, 0.1, 34);
    box(x, y, z + 0.08, 2.43, 1.39, 0.06, 88);
    for (let i = 0; i < 10; i++) {
      const dx = x + ((i % 5) - 2) * 0.46,
        dy = y + (i < 5 ? 0.31 : -0.31);
      box(dx, dy, z + 0.13, 0.36, 0.51, 0.025, i % 4 ? 189 : 37).rotation.z =
        0.15 * Math.sin(i);
      for (let j = 0; j < 3; j++)
        box(
          dx,
          dy + 0.09 - j * 0.069,
          z + 0.15,
          0.23,
          0.023,
          0.02,
          i % 4 ? 48 : 148,
        );
    }
  }
  function partition(x: number) {
    block(x, -2.61, 0.14, 2.74);
    box(x, 0.5, -2.61, 0.14, 1, 2.74, 62);
    for (let i = 0; i < 4; i++)
      box(x, 1.63, -3.9 + i * 0.89, 0.09, 3.26, 0.09, 32);
    for (const y of [1, 2.9, 3.2]) box(x, y, -2.61, 0.13, 0.1, 2.74, 38);
  }
  function carpet(x: number, z: number, w: number, d: number) {
    box(x, 0.015, z, w, 0.033, d, 46);
    for (const s of [-1, 1])
      for (const offset of [0.12, 0.21]) {
        box(x + s * (w / 2 - offset), 0.04, z, 0.035, 0.016, d, 160);
        box(x, 0.04, z + s * (d / 2 - offset), w, 0.016, 0.035, 160);
      }
    for (let i = -Math.floor(d / 1.6); i <= Math.floor(d / 1.6); i++)
      box(x, 0.04, z + i * 0.72, 0.41, 0.018, 0.41, 92).rotation.y = 0.785;
  }
  function stairs(x: number, z: number) {
    block(x, z, 2.12, 2.85);
    for (let j = 0; j < 10; j++) {
      const h = (j + 1) * 0.25;
      box(x, h / 2, z + 1.3 - j * 0.29, 2.1, h, 0.291, 74);
      box(x, h, z + 1.3 - j * 0.29, 2.1, 0.053, 0.31, 157);
      for (const s of [-1, 1])
        post(x + s * 0.98, h + 0.43, z + 1.3 - j * 0.29, 0.087, 0.9, 124);
    }
    for (const s of [-1, 1])
      box(x + s * 0.98, 2.27, z, 0.14, 0.12, 3.82, 42).rotation.x = 0.71;
  }
  if (a === "police") {
    clock(0, 2.94);
    sign("B.C.P.D.", 0, 1.86, -3.74, 2.18, 0.54);
    file(-4.38, -3.35, 4);
    partition(1.34);
    desk(3.12, -2.64, false);
    chair(4.14, -1.47);
    desk(-3, 1.89, false);
    sign("DESK", -3, 0.62, 2.54, 1.36, 0.41, true);
    desk(3, 2);
    chair(4.06, 3.23);
    board(3.08, 2.28, -3.33);
    table(-3.7, -0.53, 2, 1);
    typewriter(-3.42, -0.5);
    for (let i = 0; i < 11; i++) {
      box(2.7, 1.4 + i * 0.18, -3.6, 2.33, 0.091, 0.19, 21).rotation.x = 0.48;
      box(2.62, 0.023, -1.8 + i * 0.23, 3.93, 0.014, 0.1, 40).rotation.y = 0.28;
    }
    light(0.1, 3.5, 0.9, 34, 8);
  } else if (a === "hotel") {
    carpet(0, 0, 3.16, 7.53);
    for (const s of [-1, 1]) {
      block(s * 1.94, -3.36, 0.69, 0.69);
      post(s * 1.94, 1.99, -3.36, 0.42, 4, 125);
      for (const y of [0.23, 3.72]) post(s * 1.94, y, -3.36, 0.69, 0.38, 165);
    }
    sign("ROOSEVELT", 0, 2.62, -3.61, 3.47, 0.73, true);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 6; i++)
        box(-4.39 + i * 0.46, 1.59 + j * 0.39, -3.36, 0.41, 0.34, 0.29, 39);
    table(-3, -1.68, 3.6, 1.29, 1.06);
    box(-3, 0.5, -1.68, 3.52, 0.98, 1.21, 64);
    for (let j = 0; j < 4; j++)
      box(-4.29 + j * 0.86, 0.5, -1.05, 0.74, 0.72, 0.05, 103);
    for (const s of [-1, 1])
      box(-3 + s * 0.27, 1.1, -1.5, 0.52, 0.06, 0.65, 210).rotation.z =
        0.12 * s;
    lamp(-4.24, -1.78, 1.06);
    stairs(3.57, 0.14);
    table(3.12, -2.68, 2.37, 1);
    paper(3, -2.42);
    phone(3.81, -2.66);
    for (const x of [-4.02, -2.55]) {
      block(x, 1.95, 1.16, 1.3);
      box(x, 0.44, 1.95, 1.13, 0.54, 1.2, 76);
      box(x, 1.03, 1.38, 1.12, 1.24, 0.3, 81);
      for (const s of [-1, 1])
        box(x + s * 0.51, 0.69, 1.95, 0.19, 0.66, 1.18, 127);
    }
    block(-3.22, 0.55, 0.31, 0.31);
    lamp(-3.22, 0.55, 0, 2.46);
    post(0, 3.72, 0, 0.09, 1.39, 94);
    for (let j = 0; j < 8; j++) {
      const v = (j * Math.PI) / 4;
      post(0.86 * Math.sin(v), 3.12, 0.86 * Math.cos(v), 0.23, 0.42, -227);
      box(0, 2.94, 0, 0.046, 0.069, 1.74, 103).rotation.y = v;
    }
    light(0, 2.9, 0, 31, 7);
  } else if (a === "hall") {
    carpet(0, -1.9, 9.42, 2.35);
    block(0, -3.51, 10, 0.29);
    box(0, 2, -3.51, 10, 4, 0.29, 95);
    for (const x of [-3, 0, 3]) {
      door(x, -3.25);
      sign(String(205 + x / 1.5), x, 2.88, -3.02, 1.22, 0.41, true);
      light(x, 2.8, -2.22, 10, 5);
    }
    for (const s of [-1, 1]) {
      box(s * 3, 0.64, 1.26, 4, 1.28, 4.87, 42);
      block(s * 3, 1.26, 4, 4.87);
    }
  } else if (a === "suite") {
    desk(-3, -2, false);
    chair(-4.02, -0.86);
    carpet(0.28, 0.11, 2.8, 5.46);
    block(3, -1.88, 2.91, 3.54);
    box(3, 0.45, -1.88, 2.91, 0.73, 3.54, 75);
    box(3, 1, -3.66, 3.08, 2, 0.19, 53);
    for (const x of [2.4, 3.66])
      box(x, 1, -2.99, 1.15, 0.42, 0.76, 207).rotation.y = x * 0.22;
    for (let j = 0; j < 13; j++)
      box(
        3,
        0.89 + 0.12 * Math.sin(j),
        -0.37 - j * 0.17,
        2.92,
        0.17,
        0.22,
        148 + (j % 3) * 12,
      ).rotation.z = 0.067 * Math.sin(j);
    table(3, 1.93, 2.2, 1.32);
    paper(2.58, 2);
    lamp(3.72, 1.91);
    block(-3, 2, 1.5, 0.88);
    box(-3, 0.46, 2, 1.5, 0.92, 0.88, 57);
    box(-3, 1, 2, 0.53, 0.18, 0.12, 142);
    for (const s of [-1, 1])
      box(-3 + s * 0.49, 0.46, 2, 0.097, 0.96, 0.93, 128);
    light(1, 2, -3, 14, 6);
  } else if (a === "press") {
    clock(0.08, 3.25);
    sign("THE HERALD", 0, 2.28, -3.72, 3.14, 0.58);
    desk(3.07, -2.53);
    board(3.31, 2.32, -3.48);
    for (let k = 0; k < 11; k++)
      box(3.03, 0.16 + k * 0.07, -3.52, 3.8, 0.05, 0.22, 144);
    file(-4.34, -3.44, 2);
    desk(-3, 1.65);
    table(3.49, 1.7, 2.14, 2.84);
    typewriter(3.54, 2.57);
    phone(3.61, 0.71);
    for (let i = 0; i < 15; i++)
      paper(3.01 + 0.19 * Math.sin(i), 1.35, 0.93 + i * 0.018);
    for (let i = 0; i < 7; i++) {
      const y = 3.09 - 0.31 * Math.sin(i * 0.48),
        x = -4.55 + i * 0.52;
      box(x, y, -1.47, 0.56, 0.035, 0.04, 24);
      box(x, y - 0.33, -1.46, 0.44, 0.59, 0.041, 212).rotation.z =
        Math.sin(i) * 0.1;
      box(x, y - 0.31, -1.41, 0.36, 0.41, 0.035, 50 + i * 15);
      box(x, y, -1.4, 0.046, 0.16, 0.04, 67);
    }
    chair(-3.9, 2.9);
    chair(4.05, 3.55);
    block(-2.87, -1.1, 3.23, 1.49);
    for (const x of [-4.28, -1.46]) box(x, 1.09, -1.1, 0.29, 2.18, 1.49, 48);
    for (let j = 0; j < 3; j++)
      post(
        -2.87,
        0.67 + j * 0.61,
        -1.13,
        0.57,
        2.67,
        j === 1 ? 184 : 32,
      ).rotation.z = Math.PI / 2;
    box(-2.87, 1.28, -0.43, 2.12, 0.055, 1.05, 156).rotation.x = 0.29;
    for (let j = 0; j < 7; j++)
      for (const x of [-3.5, -2.87, -2.24])
        box(
          x,
          1.415 - j * 0.032,
          -0.72 + j * 0.11,
          0.55,
          0.033,
          0.061,
          45,
        ).rotation.x = 0.29;
    for (let j = 0; j < 7; j++) paper(2.42 + 0.3 * j, 0.77, 0.013);
    light(-2, 3.18, -0.22, 28, 6);
  }
}
