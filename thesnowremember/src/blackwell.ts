import type { Kit, Area } from "./world";

export function blackwell(a: Area, k: Kit) {
  const {
    box,
    post,
    windowFrame,
    sign,
    light,
    door,
    block,
    table,
    paper,
    car,
  } = k;
  const yard = a === "works",
    shop = a === "garage",
    wide = yard || shop,
    w = wide ? 7.6 : 5;
  box(0, -0.12, 0, w * 2, 0.24, 8, yard ? 165 : 58);
  for (let i = -7; i <= 7; i++) box(0, 0.003, i * 0.5, w * 2, 0.004, 0.014, 25);
  box(0, 2.52, -4.13, w * 2, 5.04, 0.26, 46);
  for (let i = -w; i < w; i += 0.28) box(i, 2.5, -3.98, 0.039, 5, 0.06, 72);
  for (let i = -w; i <= w; i += w / 2)
    box(i, 2.48, -3.84, 0.18, 4.96, 0.21, 24);
  box(0, 5, -4, w * 2, 0.17, 0.55, yard ? 215 : 101);
  function tyres(x: number, z: number, n: number) {
    block(x, z, 1.04, 1.04);
    for (let j = 0; j < n; j++) {
      post(x, 0.16 + j * 0.32, z, 1.02, 0.31, 19);
      post(x, 0.314 + j * 0.32, z, 0.61, 0.02, 76);
      post(x, 0.33 + j * 0.32, z, 0.51, 0.02, 7);
    }
  }
  function drum(x: number, z: number) {
    block(x, z, 0.72, 0.72);
    post(x, 0.56, z, 0.69, 1.12, 89);
    for (let i = 0; i < 4; i++) post(x, 0.05 + i * 0.35, z, 0.72, 0.05, 30);
  }
  if (yard) {
    for (let i = -6; i <= 6; i++)
      box(i * 0.37, 1.64, -3.78, 0.34, 3.28, 0.22, 106);
    for (let i = 0; i < 7; i++)
      windowFrame((i - 3) * 0.61, 2.14, -3.64, 0.57, 0.72, true);
    sign("BLACKWELL  MOTOR  WORKS", 0, 4.08, -3.56, 9.3, 1.09, true);
    door(5, -3.7);
    sign("PARTS", 5, 3, -3.56, 1.9, 0.45);
    for (const x of [-5.7, -4.3]) windowFrame(x, 2.23, -3.77, 1.26, 1.73, true);
    for (const x of [-1, 1])
      for (let i = 0; i < 5; i++)
        box(x + i * 0.042, 0.014, i * 1.52 - 2.94, 0.26, 0.02, 1.55, 84);
    for (const x of [-6.9, -6, -5.1]) drum(x, -2.8);
    table(-3.55, -2.6, 1.8, 1.04);
    paper(-3.2, -2.33);
    tyres(6.6, 1, 4);
    tyres(5.5, 1.34, 2);
    sign("6 AM   -   6 PM", -3.39, 1.67, -3.69, 1.9, 0.45, true);
    for (let i = 0; i < 22; i++)
      if (Math.abs(-6 + i * 0.57) > 1.4)
        box(-6 + i * 0.57, 0.08 + (i % 4) * 0.03, 3.68, 0.64, 0.2, 0.6, 217);
    k.lamp(-5.84, 1.73);
    light(0, 3, -2.8, 22, 6);
    return;
  }
  box(-w, 1.65, 0, 0.18, 3.3, 8, 47);
  for (let i = -3; i <= 3; i++) box(-w + 0.12, 1.65, i, 0.1, 3.3, 0.12, 78);
  for (const x of [-1, 1]) {
    const u = x * w * 0.54;
    windowFrame(u, 3.13, -3.79, w * 0.72, 1.49, true);
    for (let j = -2; j <= 2; j++)
      box(u + j * 0.11 * w, 3.14, -3.64, 0.06, 1.5, 0.06, 39);
    post(u, 3.6, -1, 0.037, 2.8, 38);
    post(u, 2.35, -1, 1, 0.14, 22);
    post(u, 2.26, -1, 0.69, 0.08, -245);
    light(u, 2.17, -1, 16, 5.7);
  }
  if (shop) {
    door(0, -3.69);
    sign("OFFICE", 0, 3.14, -3.55, 2, 0.48);
    for (const x of [-4, 4]) {
      box(x, 0.02, 0.97, 5.9, 0.04, 2.8, 28);
      for (const z of [0.02, 1.9]) box(x, 0.08, z, 5.82, 0.13, 0.42, 106);
      car(x, 1);
      table(x, -2.99, 4.17, 1.12);
      for (let j = 0; j < 13; j++) {
        let u = x - 1.74 + j * 0.29;
        box(u, 1.72, -3.51, 0.07, 0.45 + (j % 4) * 0.13, 0.09, 149);
        post(u, 1.95 + (j % 4) * 0.065, -3.51, 0.162, 0.09, 167).rotation.x =
          1.57;
      }
      for (const i of [0, 0.28]) post(x + i, 0.995, -2.84, 0.17, 0.19, 173);
      paper(x - Math.sign(x) * 1.44, -2.72);
    }
    // Cofano alzato e lampada d'ispezione
    box(-1.92, 1.94, 1, 0.11, 1.48, 1.48, 62).rotation.z = -0.42;
    for (let j = 0; j < 5; j++)
      box(-2.2 + 0.16 * j, 1.42, 1, 0.09, 0.28, 0.84, 134);
    light(0, 3, 1.6, 9, 5);
    light(-2, 1.65, 0.84, 4, 2.2);
    tyres(6.93, -1.7, 5);
    return;
  }
  if (a === "office") {
    for (const x of [-2.84, 2.84]) {
      table(x, -2.62, 2.82, 1.4);
      paper(x, -2.27);
      paper(x - 0.49, -2.32);
      for (let i = 0; i < 9; i++)
        box(
          x - 0.59 + i * 0.15,
          1.21,
          -3.11,
          0.12,
          0.59,
          0.38,
          45 + (i % 4) * 34,
        );
    }
    box(0, 1.72, -3.73, 2.17, 1.5, 0.13, 107);
    for (let i = 0; i < 6; i++)
      box(
        -0.68 + (i % 3) * 0.68,
        1.39 + Math.floor(i / 3) * 0.65,
        -3.63,
        0.45,
        0.57,
        0.04,
        193,
      );
    block(3.41, 1.65, 0.9, 0.9);
    post(3.41, 0.63, 1.65, 0.91, 1.26, 32);
    post(3.41, 2.45, 1.65, 0.23, 2.5, 54);
    box(3.41, 0.58, 2.1, 0.55, 0.44, 0.11, 9);
    paper(3.38, 2.23, 0.29);
    table(-3, 1.82, 1.97, 1.11);
    paper(-3, 1.8);
    sign("PAY ROLL", -3, 1.37, 1.47, 1.4, 0.32);
  } else {
    for (const x of [-3, 3]) {
      block(x, -2.93, 3, 1.39);
      for (let j = 0; j < 3; j++) {
        box(x, 0.22 + j * 0.77, -2.94, 3, 0.12, 1.39, 88);
        for (let i = -1; i <= 1; i++) {
          const u = x + i * 0.94;
          box(u, 0.62 + j * 0.77, -2.94, 0.87, 0.65, 1.13, 117);
          box(u, 0.62 + j * 0.77, -2.36, 0.1, 0.65, 0.05, 41);
        }
      }
      sign(x < 0 ? "S  /  403" : "RETURNS", x, 1.45, -2.22, 1.6, 0.47, true);
    }
    tyres(3, 1.83, 6);
    tyres(4, 1.53, 4);
    table(-3, 1.84, 2.04, 1);
    paper(-3, 1.84);
  }
}
