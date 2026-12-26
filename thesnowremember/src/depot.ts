import type { Kit } from "./world";
import type { Area } from "./places";
export function depot(
  a: Area,
  {
    box,
    post,
    block,
    sign,
    light,
    windowFrame,
    table,
    chair,
    paper,
    ball,
    door,
  }: Kit,
) {
  const wide = a === "depot",
    w = wide ? 6.6 : 5,
    h = wide ? 7 : 4.7;
  for (let i = 0; i < 32; i++)
    box(
      0,
      -0.091,
      i * 0.25 - 3.875,
      w * 2,
      0.18,
      0.246,
      (wide ? 92 : 71) + ((i * 17) % 18),
    );
  box(0, h / 2, -4, w * 2, h, 0.16, 69);
  box(-w, h / 2, 0, 0.18, h, 8, 56);
  for (let j = 0; j < h; j += 0.25) box(0, j, -3.91, w * 2, 0.026, 0.02, 91);
  for (const s of [-1, 1]) {
    box(w * s, 0.16, 0, 0.14, 0.32, 8, 37);
    box(0, 0.14, s * 4, w * 2, 0.28, 0.16, 41);
    box(0.0, 0.017, s * 3.59, 1.64, 0.045, 0.73, 31);
  }
  if (a !== "service") door(0, -3.73);
  function rack(x: number, z: number, levels: number, width: number) {
    block(x, z, width, 0.96);
    for (const s of [-1, 1])
      for (const d of [-1, 1])
        box(
          x + s * width * 0.5,
          levels * 0.414,
          z + d * 0.46,
          0.094,
          levels * 0.84,
          0.094,
          35,
        );
    for (let i = 0; i < levels; i++) {
      const y = 0.115 + i * 0.81;
      box(x, y, z, width + 0.18, 0.105, 1.08, 114);
      const count = Math.floor(width / 0.53),
        size = width / count;
      for (let j = 0; j < count; j++) {
        if ((j + 3 * i) % 9 === 4) continue;
        const u = x - width / 2 + (j + 0.5) * size;
        box(
          u,
          y + 0.339,
          z,
          size - 0.043,
          0.57,
          0.83,
          62 + ((j * 17 + i * 31) % 66),
        );
        box(u, y + 0.4, z + 0.43, 0.23, 0.137, 0.03, 173);
        box(u, y + 0.22, z + 0.45, 0.15, 0.051, 0.035, 26);
      }
    }
  }
  function crate(x: number, z: number, y = 0) {
    if (!y) block(x, z, 1.44, 1.27);
    box(x, y + 0.6, z, 1.42, 1.19, 1.21, 86);
    for (let i = 0; i < 6; i++)
      box(
        x - 0.59 + i * 0.235,
        y + 0.61,
        z + 0.61,
        0.215,
        1.12,
        0.038,
        108 + (i % 2) * 13,
      );
    for (const s of [-1, 1]) {
      box(x, y + 0.6 + s * 0.52, z + 0.68, 1.48, 0.147, 0.13, 157);
      box(x + s * 0.69, y + 0.6, z, 0.13, 1.23, 1.41, 115);
    }
    box(x, y + 0.59, z + 0.69, 1.68, 0.147, 0.086, 139).rotation.z = 0.62;
  }
  function taskLamp(x: number, z: number) {
    post(x, 0.96, z, 0.45, 0.12, 29);
    post(x, 1.45, z, 0.047, 0.98, 137).rotation.z = -0.31;
    post(x + 0.42, 1.97, z, 0.05, 0.62, 118).rotation.z = 1.48;
    post(x + 0.72, 1.88, z, 0.54, 0.27, 44).rotation.z = -0.24;
    post(x + 0.69, 1.74, z, 0.44, 0.066, -248).rotation.z = -0.24;
    light(x + 0.77, 1.62, z + 0.17, 5, 4.8);
  }
  function stack(x: number, z: number, n: number) {
    for (let i = 0; i < n; i++)
      box(
        x,
        0.92 + i * 0.03,
        z,
        0.51,
        0.027,
        0.69,
        130 + (i % 3) * 26,
      ).rotation.y = 0.047 * Math.sin(i);
  }
  function photo(x: number, y: number, z: number, pair = true) {
    box(x, y, z, 0.82, 0.75, 0.07, 21);
    box(x, y, z + 0.046, 0.74, 0.67, 0.029, 199);
    for (const i of pair ? [-0.16, 0.16] : [0]) {
      box(x + i, y + 0.091, z + 0.08, 0.225, 0.28, 0.05, 47, ball);
      box(x + i, y - 0.18, z + 0.08, 0.37, 0.31, 0.05, 45, ball);
    }
  }
  if (wide) {
    for (const x of [-5.62, -2.62, 0, 2.62, 5.62]) {
      box(x, 3.54, -3.81, 0.16, 7.08, 0.17, 34);
      windowFrame(x, 5.36, -3.69, 1.86, 1.88, true);
      for (let i = -1; i <= 1; i++)
        box(x + 0.45 * i, 5.36, -3.49, 0.045, 1.9, 0.05, 33);
    }
    for (let i = 0; i < 3; i++)
      box(0, 4.18 + i * 1.38, -3.47, 13.2, 0.166, 0.22, 29);
    for (const x of [-5.95, 5.95]) {
      block(x, -0.55, 0.18, 0.18);
      box(x, 3.42, -0.55, 0.18, 6.84, 0.18, 41);
      box(x, 6.74, -0.85, 0.29, 0.26, 6.13, 52);
    }
    for (const s of [-1, 1]) {
      rack(s * 3.72, -3.21, 5, 4.23);
      rack(s * 3.95, 0.016, 3, 3.15);
      table(s * 3, -2.03, 2.31, 0.84);
      stack(s * 3, -2, 4);
      crate(5.69 * s, 2.78);
      crate(5.69 * s, 2.78, 1.21);
    }
    rack(-3, 1.99, 2, 2.41);
    table(3, 1.86, 2.55, 1.17);
    stack(3.47, 1.83, 6);
    paper(2.44, 1.84);
    post(4.09, 1.24, 2.03, 0.55, 0.72, 52).rotation.z = 1.57;
    for (const y of [1.32, 1.64]) post(4.04, y, 2.03, 0.63, 0.079, 151);
    sign("1932", -3, 1.03, 2.59, 1.13, 0.45, true);
    sign("RECORDS", 0, 3.29, -3.37, 2.62, 0.52);
    light(0.3, 4.16, -2.81, 54, 9);
    light(2.9, 3.74, 2.14, 18, 6);
  } else if (a === "study") {
    windowFrame(3.53, 2.73, -3.74, 2.06, 2.3, false);
    for (let i = 0; i < 11; i++)
      box(3.53, 1.8 + i * 0.18, -3.53, 2.09, 0.043, 0.125, 144);
    for (const x of [-3.02, 3.03]) table(x, -2.47, 3.37, 1.49);
    chair(-3.85, -1.12);
    taskLamp(-2.28, -2.77);
    box(-3, 1.24, -2.34, 1.25, 0.68, 0.92, 101);
    box(-3, 1.61, -2.34, 1.33, 0.115, 0.99, 148);
    sign("JACK MERCER", -3, 1.33, -1.85, 1.14, 0.214, true);
    sign("PERSONALE", -3, 1.102, -1.85, 1.05, 0.186, true);
    for (let i = 0; i < 6; i++) {
      stack(1.76 + 0.484 * i, -2.77, 3 + (i % 3) * 4);
      sign(String(1932 + i), 1.76 + 0.484 * i, 1.003, -2.4, 0.396, 0.13);
    }
    paper(2.68, -2.05);
    paper(3.19, -2.06);
    box(-2.94, 2.47, -3.73, 3.64, 2.74, 0.114, 47);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 5; i++) {
        const x = -4.31 + i * 0.675,
          y = 1.72 + j * 0.79;
        box(x, y, -3.63, 0.589, 0.67, 0.04, 140 + i * 18).rotation.z =
          0.079 * Math.sin(j + i * 3);
        for (let k = 0; k < 5; k++)
          box(
            x,
            y + 0.18 - k * 0.098,
            -3.59,
            k ? 0.37 : 0.5,
            k ? 0.035 : 0.08,
            0.03,
            69,
          );
      }
    photo(2.29, 1.54, -2.86, false);
    photo(3.61, 1.53, -2.85);
    sign("SERVICE", 0, 3.13, -3.43, 1.76, 0.49);
    rack(-4.05, 2.11, 4, 1.47);
    crate(3.82, 2.16);
    light(2.41, 2.86, -1.24, 11, 6);
    light(-3.3, 3.31, -2.39, 7, 5);
  } else {
    windowFrame(-2.54, 3.03, -3.74, 2.38, 1.36, true);
    for (let i = 0; i < 6; i++)
      box(-3.65 + i * 0.45, 3.02, -3.54, 0.064, 1.36, 0.1, 29);
    table(3, -2.02, 2.74, 1.36);
    taskLamp(2.08, -2.33);
    box(3.1, 1.07, -1.91, 1.19, 0.31, 0.84, 77);
    for (const s of [-1, 1])
      box(3.1 + s * 0.33, 1.07, -1.91, 0.094, 0.36, 0.91, 152);
    box(3.1, 1.24, -1.92, 0.55, 0.04, 0.48, 197).rotation.y = 0.18;
    crate(4.11, 1.46);
    crate(4.11, 1.46, 1.21);
    for (const s of [-1, 1])
      box(-4.11 + s * 0.36, 0.22, 1.33, 0.095, 0.15, 3.06, 98).rotation.x = 0.1;
    for (let j = 0; j < 4; j++)
      box(-4.11, 0.16 + j * 0.05, 2.29 - 0.51 * j, 0.89, 0.096, 0.14, 127);
    block(-4.11, 1.33, 0.89, 3.06);
    // Jim sits against the wall, head resting forward, hands folded over his coat.
    const x = -2.51,
      z = -2.38;
    chair(x, z);
    block(x, z + 0.47, 0.92, 1.12);
    box(x, 0.92, z, 0.89, 1.23, 0.64, 56, ball).rotation.x = 0.24;
    box(x, 1.29, z + 0.08, 0.98, 0.44, 0.57, 65, ball);
    post(x, 1.37, z + 0.21, 0.47, 0.23, 29);
    box(x + 0.035, 1.54, z + 0.37, 0.434, 0.5, 0.46, 137, ball).rotation.x =
      0.51;
    box(x + 0.025, 1.69, z + 0.334, 0.469, 0.32, 0.49, 53, ball).rotation.x =
      0.48;
    for (const s of [-1, 1]) {
      box(x + s * 0.239, 0.67, z + 0.4, 0.39, 0.39, 0.86, 44, ball);
      box(x + s * 0.274, 0.37, z + 0.78, 0.26, 0.68, 0.247, 38).rotation.x =
        -0.19;
      box(x + s * 0.283, 0.104, z + 0.96, 0.296, 0.2, 0.526, 26, ball);
      box(x + s * 0.402, 1.09, z + 0.26, 0.215, 0.648, 0.263, 66).rotation.x =
        -0.34;
      box(x + s * 0.256, 0.874, z + 0.49, 0.514, 0.189, 0.205, 71).rotation.y =
        s * 0.52;
      box(x + s * 0.079, 0.866, z + 0.62, 0.196, 0.122, 0.184, 146, ball);
    }
    post(x + 1.12, 0.063, z + 0.7, 0.76, 0.072, 48);
    post(x + 1.12, 0.186, z + 0.7, 0.405, 0.21, 61);
    light(x - 0.27, 2.75, z + 0.92, 12, 5.5);
  }
}
