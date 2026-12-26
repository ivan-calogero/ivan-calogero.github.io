import type { Kit } from "./world";
import type { Area } from "./places";
export function buildNorth(a: Area, k: Kit) {
  const {
    box,
    post,
    sign,
    light,
    windowFrame,
    block,
    ball,
    door,
    table,
    paper,
    chair,
  } = k;
  function branch(
    x: number,
    y: number,
    z: number,
    h: number,
    t: number,
    w: number,
    n: number,
  ) {
    const u = h * Math.sin(t),
      v = h * Math.cos(t);
    post(x + u / 2, y + v / 2, z, w, h, 34).rotation.z = -t;
    if (n > 0)
      for (const d of [-0.61, 0.39])
        branch(x + u, y + v, z, h * 0.72, t + d, w * 0.64, n - 1);
  }
  function drift(x: number, z: number, w = 2) {
    box(x, 0.02, z, w, 0.37 + 0.19 * Math.cos(x), 1.37, 207, ball);
  }
  function tree(x: number, z: number, h = 2.2) {
    block(x, z, 0.38, 0.38);
    branch(x, 0, z, h, 0.08 * Math.sin(x), 0.31, 4);
    drift(x, z);
    for (const i of [-1, 1])
      branch(x, h * 0.67, z, h * 0.73, i * 0.85, 0.17, 3);
  }
  function clock(x: number, y: number, z: number) {
    post(x, y, z, 1.31, 0.2, 21).rotation.x = 1.57;
    post(x, y, z + 0.12, 1.12, 0.08, -220).rotation.x = 1.57;
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6;
      box(
        x + 0.46 * Math.sin(t),
        y + 0.46 * Math.cos(t),
        z + 0.18,
        0.038,
        0.115,
        0.045,
        12,
      ).rotation.z = -t;
    }
    box(x - 0.17, y, z + 0.23, 0.38, 0.07, 0.07, 12);
    box(x + 0.1, y + 0.16, z + 0.23, 0.052, 0.43, 0.06, 18).rotation.z = -0.58;
  }
  function iron(x: number, z: number, w: number, side = false) {
    for (let j = 0; j <= w * 3; j++) {
      const u = j / 3 - w / 2,
        h = j % 6 === 0 ? 1.84 : 1.45;
      post(
        x + (side ? 0 : u),
        h / 2,
        z + (side ? u : 0),
        j % 6 === 0 ? 0.12 : 0.048,
        h,
        25,
      );
      box(
        x + (side ? 0 : u),
        h,
        z + (side ? u : 0),
        0.13,
        0.13,
        0.13,
        38,
      ).rotation.z = 0.785;
    }
    for (const y of [0.36, 1.21])
      box(x, y, z, side ? 0.09 : w, 0.076, side ? w : 0.09, 27);
  }
  function gate(x: number, z: number) {
    for (const s of [-1, 1]) {
      box(x + s * 2, 1.42, z, 0.54, 2.84, 0.58, 72);
      box(x + s * 2, 2.84, z, 0.77, 0.15, 0.8, 211);
      post(x + s * 2, 3.11, z, 0.34, 0.45, 37);
      iron(x + s * 4.12, z, 4);
    }
    for (let i = -12; i <= 12; i++) {
      const t = i * 0.13;
      box(
        x + 2 * Math.sin(t),
        2.92 + Math.cos(t),
        z,
        0.29,
        0.12,
        0.17,
        22,
      ).rotation.z = -Math.atan(0.5 * Math.tan(t));
    }
    sign("BITTER CREEK", x, 3.21, z + 0.1, 3.46, 0.61);
  }
  function cabin(x: number, z: number, label: string) {
    box(x, 1.59, z - 2.2, 6, 3.18, 4.35, 76);
    for (let j = 0; j < 16; j++) box(x, j * 0.19, z, 6, 0.037, 0.13, 35);
    for (const s of [-1, 1]) {
      windowFrame(x + s * 1.94, 1.61, z, 1.35, 1.62, true);
      box(x + s * 1.62, 3.71, z - 2.07, 3.69, 0.2, 5.08, 215).rotation.z =
        -s * 0.41;
    }
    door(x, z);
    if (label) sign(label, x, 2.98, z + 0.28, 3.05, 0.51);
    box(x - 1.96, 4.3, z - 2, 0.66, 1.86, 0.66, 65);
  }
  function bench(x: number, z: number) {
    block(x, z, 3.24, 0.81);
    for (const s of [-1, 1]) {
      box(x + 1.36 * s, 0.31, z, 0.14, 0.62, 0.75, 33);
      box(x + 1.36 * s, 0.91, z - 0.33, 0.1, 0.76, 0.11, 24);
    }
    for (let i = 0; i < 4; i++) {
      box(x, 0.59, z - 0.27 + i * 0.18, 3.36, 0.1, 0.163, 106);
      box(x, 0.74 + i * 0.154, z - 0.36, 3.36, 0.128, 0.097, 92);
    }
  }
  function desk(x: number, z: number) {
    table(x, z, 2.87, 1.27);
    for (let i = 0; i < 5; i++)
      paper(x + 0.33 + i * 0.15, z + Math.sin(i) * 0.27, 0.91 + 0.015 * i);
    post(x - 1, 1.29, z, 0.064, 0.78, 56);
    post(x - 1, 1.7, z, 0.54, 0.31, -227);
    light(x - 0.85, 1.56, z + 0.31, 7, 4.5);
  }
  function shelves(x: number, z: number) {
    block(x, z, 2.87, 0.76);
    box(x, 1.35, z, 2.87, 2.7, 0.76, 51);
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 10; i++) {
        const X = x - 1.24 + i * 0.274,
          Y = 0.32 + j * 0.52;
        box(X, Y, z + 0.39, 0.238, 0.43, 0.17, 70 + ((i * j + 3 * i) % 7) * 13);
        box(X, Y + 0.064, z + 0.49, 0.155, 0.096, 0.03, 202);
      }
  }
  if (a === "north") {
    box(0, -0.12, 0, 100, 0.22, 68, 174);
    for (let j = 0; j < 47; j++) {
      const x = j - 23;
      for (const z of [-3.23, -1.8]) {
        box(x, 0.09, z, 1, 0.14, 0.11, 39);
        box(x, 0.169, z, 1, 0.033, 0.08, 138);
      }
      for (const dx of [-0.25, 0.25])
        box(x + dx, 0.015, -2.53, 0.17, 0.052, 2.19, 69);
      for (const z of [1.32, 2.86]) box(x, 0.006, z, 1, 0.014, 0.12, 115);
      if (j % 3 === 0) drift(x, 5.43, 3.51);
    }
    for (const x of [-21, -10, 6, 15, 23]) {
      post(x, 2.86, 5.27, 0.17, 5.72, 33);
      block(x, 5.27, 0.21, 0.21);
      box(x, 5.37, 5.27, 1.41, 0.12, 0.13, 33);
    }
    for (const [x, w] of [
      [-21, 11],
      [-10, 16],
      [6, 9],
      [15, 8],
    ])
      for (let i = 0; i < w; i++)
        box(
          x + i + 0.5,
          5.39 - 0.56 * Math.sin((Math.PI * (i + 0.5)) / w),
          5.27,
          1.05,
          0.038,
          0.04,
          26,
        ).rotation.z = (-1.76 / w) * Math.cos((Math.PI * (i + 0.5)) / w);
    for (const x of [-21, -8, 14, 24]) {
      tree(x, -6.27, 1.86);
      drift(x + 1, -6.44, 2.8);
    }
    for (const x of [-11, 12]) {
      k.fence(x, 5.9, 14);
      cabin(x, -18, "");
    }
    for (const s of [-1, 1])
      box(-9, 2.42, 0.15, 2.16, 0.19, 0.095, 179).rotation.z = s * 0.65;
    post(-9, 1.44, 0.15, 0.126, 2.9, 24);
    block(-9, 0.15, 0.2, 0.2);
    post(-2.51, 1.15, 5.51, 0.1, 2.38, 29);
    sign("MAIN ST.", -2.51, 2.18, 5.65, 2.35, 0.61, true);
    block(-2.51, 5.51, 0.12, 0.12);
    gate(-16, -8);
    cabin(9, -8, "CITY RECORDS");
    box(0, 0.098, -6.24, 13.2, 0.23, 4.12, 164);
    box(0, 0.231, -4.24, 13.2, 0.052, 0.18, 228);
    box(0, 1.96, -10.65, 12.41, 3.94, 5.13, 77);
    for (let i = 0; i < 22; i++)
      box(0, i * 0.18, -8.07, 12.3, 0.032, 0.088, 33);
    for (const x of [-4.6, -2.11, 2.11, 4.6])
      windowFrame(x, 1.8, -8, 1.84, 1.86, true);
    door(0, -8);
    for (const s of [-1, 1]) {
      box(0, 4.71, -10.59 + s * 1.61, 13, 0.21, 3.62, 216).rotation.x =
        s * 0.46;
      post(s * 4.32, 1.66, -5.18, 0.134, 3.21, 29);
      block(s * 4.32, -5.18, 0.15, 0.15);
      box(s * 4.32, 2.74, -5.54, 0.088, 1.21, 0.1, 18).rotation.x = -0.64;
      post(s * 2.7, 2.98, -6, 0.43, 0.23, -242);
      light(s * 2.7, 2.83, -5.96, 17, 6);
    }
    box(0, 3.51, -6.68, 13.1, 0.14, 3.91, 213).rotation.x = 0.13;
    sign("BITTER CREEK", -2.21, 3.16, -4.68, 4.06, 0.62);
    clock(1, 3.42, -4.55);
    post(-5, 1.14, -5.81, 0.1, 2.26, 38);
    sign("No. 6", -5, 1.86, -5.72, 1.23, 0.61, true);
    block(-5, -5.81, 0.18, 0.18);
    box(3, 0.73, -5.56, 1.88, 0.17, 0.84, 79);
    block(3, -5.56, 1.88, 0.84);
    for (const s of [-1, 1]) {
      post(3 + s * 0.66, 0.5, -5.21, 0.53, 0.14, 25).rotation.x = 1.57;
      box(3 + s * 0.38, 1.04, -5.53, 0.72, 0.56, 0.58, 105);
    }
    box(19, 3.86, -12, 12, 7.72, 8, 62);
    for (let i = 0; i < 33; i++) {
      box(19, i * 0.227, -7.98, 12, 0.028, 0.05, 114);
      for (let j = 0; j < 15; j++)
        box(
          13 + j * 0.78 + (i % 2) * 0.39,
          i * 0.227 + 0.115,
          -7.98,
          0.026,
          0.22,
          0.05,
          107,
        );
    }
    for (const x of [14.44, 17.41, 20.44, 23.41]) {
      windowFrame(x, 5.92, -7.91, 2.55, 2.17, x === 17.41);
      for (const dx of [-0.65, 0.65])
        box(x + dx, 5.92, -7.68, 0.053, 2.17, 0.063, 37);
    }
    for (const x of [17.58, 20.42]) {
      box(x, 1.91, -7.84, 2.78, 3.82, 0.29, 79);
      for (let i = 0; i < 14; i++)
        box(x - 1.3 + i * 0.2, 1.91, -7.65, 0.064, 3.82, 0.11, 41);
    }
    sign("MUNICIPAL  DEPOT", 19, 4.28, -7.56, 6.74, 0.81);
    light(18.9, 4, -6.72, 24, 7);
    for (let j = 0; j < 3; j++) {
      post(22.7, 0.54, -6 + j * 1.49, 1.12, 1.08, 65);
      post(22.7, 1.1, -6 + j * 1.49, 1.36, 0.13, 176);
      block(22.7, -6 + j * 1.49, 1.27, 1.27);
    }
    box(15, 0.46, -5, 2, 0.81, 1.6, 52);
    post(15, 1.24, -5, 0.92, 1.6, 32).rotation.z = 1.57;
    block(15, -5, 2, 1.6);
    for (const x of [-12, 11]) k.lamp(x, -0.34);
  } else if (a === "yard") {
    box(0, -0.12, 0, 82, 0.22, 68, 191);
    for (const s of [-1, 1]) {
      if (s < 0) iron(0, -8, 22);
      else for (const i of [-1, 1]) iron(i * 6.5, 8, 9);
      iron(s * 11, 0, 16, true);
      for (let j = 0; j < 18; j++)
        drift(s * (2.12 + 0.37 * Math.sin(j)), j * 0.88 - 7.4, 1.41);
    }
    for (let j = 0; j < 40; j++) {
      box(
        0.28 * Math.sin(j * 0.23),
        0.004,
        j * 0.39 - 7.71,
        2.46,
        0.015,
        0.39,
        134 + (j % 6) * 6,
      );
      box(
        j * 0.51 - 10,
        0.008,
        0.3 * Math.cos(j * 0.54),
        0.51,
        0.017,
        1.66,
        139 + (j % 5) * 7,
      );
    }
    for (const [x, z, h] of [
      [-9, 1, 2.63],
      [-2.64, -5.1, 2.48],
      [9, -7, 2.37],
      [9, 4, 1.94],
      [-6, 6, 2.45],
      [-13, -11, 3],
      [3, -12, 2.81],
    ])
      tree(x, z, h);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 4; j++) {
        const x = [-9, -6.8, -4.71, -2.86, 2.82, 5.7, 7.58, 9.43][i],
          z = [-5.8, -2.63, 2.36, 5.41][j];
        if ((i < 4 && j < 2) || (j === 3 && i === 1) || (i === 7 && j === 3))
          continue;
        const n = i * 4 + j,
          plain = j === 0,
          h = plain ? 1.04 : 0.75 + 0.23 * (n % 5);
        block(x, z, 0.92, 0.44);
        box(x, 0.12, z, 1.12, 0.24, 0.63, 91);
        box(x, h / 2 + 0.18, z, plain ? 0.76 : 0.85, h, 0.3, plain ? 79 : 112);
        if (n % 3 === 1 && !plain) {
          post(x, h + 0.16, z, 0.85, 0.31, 102).rotation.x = 1.57;
        } else box(x, h + 0.22, z, 0.88, 0.093, 0.37, 218);
        if (!plain && n % 3 === 2) {
          box(x, h + 0.52, z, 0.137, 0.77, 0.17, 83);
          box(x, h + 0.64, z, 0.58, 0.13, 0.18, 83);
        }
        if (!plain)
          for (let k = 0; k < 3; k++)
            box(
              x,
              h * 0.69 + 0.17 - k * 0.12,
              z + 0.16,
              0.53 - k * 0.06,
              0.035,
              0.03,
              43,
            );
        else sign("C-" + (i + 9), x, 0.84, z + 0.16, 0.59, 0.22);
        drift(x, z - 0.26, 1.34);
      }
    cabin(-6, -6.85, "KEEPER");
    block(-6, -7.54, 6, 1.46);
    light(-6, 2.36, -5.62, 8, 4);
    sign("C", 2.03, 1.53, -3.96, 0.68, 0.64, true);
    block(2.03, -4, 0.09, 0.09);
    post(2.03, 0.7, -4, 0.09, 1.55, 53);
    for (const x of [-1.76, 1.76]) block(x, 7.38, 0.42, 0.42);
    for (const x of [-1.76, 1.76]) box(x, 0.87, 7.38, 0.42, 1.74, 0.42, 62);
  } else if (a === "station") {
    clock(0, 3, -3.61);
    sign("GO WEST", 0.1, 1.63, -3.64, 1.55, 0.59, true);
    sign("BUTTE    7:45", 2.69, 1.76, -3.44, 3.2, 0.64);
    sign("DEPOT OFFICE", 3, 0.61, -1.89, 2, 0.43, true);
    table(-3, -2.54, 3.47, 1.26, 1.13);
    box(-3, 0.5, -2.54, 3.44, 1, 1.22, 71);
    for (let j = 0; j < 15; j++)
      box(-4.56 + j * 0.22, 2.19, -2.35, 0.055, 2.17, 0.07, 35);
    box(-3, 3.31, -2.34, 3.49, 0.18, 0.23, 62);
    sign("TICKETS", -3, 2.72, -2.26, 2.55, 0.62, true);
    paper(-2.87, -2.15, 1.13);
    desk(3, -2.55);
    chair(4.05, -1.41);
    sign("HELENA    6:20", 2.69, 2.46, -3.44, 3.2, 0.64);
    for (const x of [-3, 3]) bench(x, 0.18);
    bench(-3, 1.94);
    desk(3, 2.1);
    box(3, 1.08, 2.07, 0.62, 0.37, 0.45, 32);
    for (const s of [-1, 1]) post(3 + s * 0.19, 1.42, 2.08, 0.14, 0.33, 149);
    light(-2, 3.21, -0.19, 23, 6);
  } else {
    shelves(-3, -3.39);
    desk(3, -2.5);
    desk(3, 1.86);
    if (a === "keeper") {
      shelves(-3, 1.87);
      box(-3, 1.07, -2.52, 2.6, 0.18, 0.66, 102);
      paper(-3, -2.5, 1.17);
      sign("A  •  B  •  C", 0, 2.58, -3.67, 2.7, 0.62);
      post(-4.21, 0.85, -0.54, 0.79, 1.68, 25);
      post(-4.21, 2.81, -0.54, 0.27, 2.43, 51);
      block(-4.21, -0.54, 0.82, 0.82);
      light(-3.52, 1.4, -0.54, 11, 5);
    } else {
      shelves(-3, 1.86);
      clock(0, 2.78, -3.63);
      table(-3, -2, 2.86, 1.31);
      paper(-3, -2);
      sign("RECORDS", -3, 2.94, -2.87, 2.55, 0.68, true);
      light(-1.78, 3.21, -1.55, 28, 6);
    }
  }
}
