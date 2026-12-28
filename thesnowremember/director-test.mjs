import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { createServer } from "vite";
import { phases, restore, history } from "./src/story.ts";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const server = await createServer({
  server: { host: "127.0.0.1", port: 4397, hmr: false },
});
await server.listen();
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1100, height: 690 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.addInitScript(() => {
    if (sessionStorage.fixture) {
      localStorage.setItem("snow-case-v2", sessionStorage.fixture);
      sessionStorage.removeItem("fixture");
    }
    let tasks = [],
      time = 0;
    window.requestAnimationFrame = (f) => tasks.push(f);
    window.step = (n = 1) => {
      time ||= performance.now();
      while (n--) {
        time += 80;
        const q = tasks;
        tasks = [];
        q.forEach((f) => f(time));
      }
    };
  });
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForSelector(".start", { timeout: 12000 });
  const step = (n = 1) => p.evaluate((n) => window.step(n), n);
  const key = async (k) => {
    await p.keyboard.press(k);
    await step();
  };
  const mask = () =>
    p.evaluate(async () => (await import("/src/world.ts")).sightline.w);
  const load = async (x, z, history, version = 5) => {
    await p.evaluate(
      ({ x, z, history, version }) =>
        sessionStorage.setItem(
          "fixture",
          JSON.stringify({
            area: "street",
            x,
            z,
            history,
            version,
            angle: 0,
            read: [],
            said: [],
          }),
        ),
      { x, z, history, version },
    );
    await p.reload();
    await p.waitForSelector(".start");
    await step();
    await key("Enter");
    await step(3);
    assert.deepEqual(
      await p.locator("aside div").evaluate((el) => el.dataset.position),
      [x, z].join(","),
    );
  };
  await step();
  assert.equal(await mask(), -1);
  const audit = await p.evaluate(async () => {
    const { clear, vehicles, solids, rooms, safePosition } =
      await import("/src/world.ts");
    const gaps = [];
    let tall = 0;
    for (const [a, room] of Object.entries(rooms)) {
      room.updateMatrixWorld(true);
      room.traverse((m) => {
        if (!m.isInstancedMesh) return;
        const mat = m.matrix.clone();
        for (let i = 0; i < m.count; i++) {
          m.getMatrixAt(i, mat);
          mat.premultiply(m.matrixWorld);
          const e = mat.elements,
            h = Math.abs(e[1]) + Math.abs(e[5]) + Math.abs(e[9]);
          if (e[13] - h / 2 > 0.23 || e[13] + h / 2 < 0.51) continue;
          tall++;
          if (clear(a, e[12], e[14])) gaps.push([a, e[12], e[14], h]);
        }
      });
    }
    for (const [a, x, z] of [
      ...vehicles,
      ["hotel", -3.22, 0.55],
      ["hall", 3, -3.25],
    ])
      if (!clear(a, ...safePosition(a, x, z))) throw Error("trapped " + a);
    if (gaps.length) throw Error(JSON.stringify(gaps.slice(0, 20)));
    let count = 0,
      samples = 0;
    for (const [a, blocks] of Object.entries(solids))
      for (const [x, z, w, d] of blocks) {
        count++;
        for (const i of [-0.99, 0, 0.99])
          for (const j of [-0.99, 0, 0.99])
            if (clear(a, x + i * w, z + j * d))
              throw Error("solid " + [a, x, z]);
      }
    for (const [a, x, z] of vehicles) {
      for (let u = -27; u <= 27; u++)
        for (let v = -12; v <= 12; v++) {
          samples++;
          if (clear(a, x + u / 10, z + v / 10))
            throw Error("car " + [a, x, z, u, v]);
        }
    }
    return { vehicles, count, samples, tall };
  });
  console.log(audit);
  assert.equal(audit.vehicles.length, 7);
  await load(35, 10.75, ["ticket"]);
  assert((await mask()) > 0);
  await p.screenshot({ path: "test-results/occlusione.png" });
  await key("Escape");
  assert.equal(await mask(), -1);
  await p.locator("[data-pref=interval]").selectOption("60");
  await key("Escape");
  await step(16);
  const hints = await p.evaluate(async () => {
    const { guidance, settings } = await import("/src/guidance.ts");
    const tick = guidance(),
      seen = new Set();
    const first = tick(61, true, seen),
      second = tick(61, true, seen),
      third = tick(61, true, seen);
    const block = guidance()(200, false, seen);
    const { record } = await import("/src/story.ts");
    const clock = guidance();
    clock(45, true, new Set());
    record("photo");
    const kept = clock(16, true, new Set());
    settings.interval = 0;
    return [
      first,
      second,
      third,
      block,
      guidance()(300, true, new Set()),
      kept,
    ];
  });
  assert.match(hints[0], /taccuino/);
  assert.match(hints[1], /cassa del diner/);
  assert(!hints.slice(2, 5).some(Boolean));
  assert.match(hints[5], /taccuino/);
  await load(38.85, -5.7, []);
  await p.screenshot({ path: "test-results/roosevelt-nord.png" });
  assert(
    await p.evaluate(async () =>
      (await import("/src/world.ts")).rooms.street.children
        .filter((x) => x.isGroup)
        .every((g) => g.visible),
    ),
  );
  await load(54, 4.24, []);
  await step(10);
  await p.waitForTimeout(600);
  await p.screenshot({ path: "test-results/insegna.png" });
  await load(54, -4.58, []);
  await p.screenshot({ path: "test-results/varco.png" });
  restore(phases.slice(0, 22).flatMap((f) => f.ids));
  const old = history.filter(
    (id) =>
      ![
        "fraud",
        "risk",
        "signature",
        "verified",
        "shipment",
        "traced",
        "lesson",
        "objection",
        "warning",
        "cut",
        "blotter",
        "stock",
        "invoice",
        "payroll",
        "seal",
        "freight",
        "correction",
      ].includes(id),
  );
  await load(6.14, 5.25, old, 4);
  assert.match(await p.locator("main").innerText(), /Parti/i);
  await key("e");
  for (const n of [1, 34, 32, 55, 120]) {
    await step(n);
    assert.equal(await mask(), -1);
  }
  await step(60);
  assert.match(await p.locator("main").innerText(), /personaggi/i);
  const approved = execFileSync("git", ["show", "fase-4:src/finale.json"], {
    encoding: "utf8",
  });
  // Only the heading of the signed record was renamed in the approved edition.
  const baseline = JSON.parse(approved);
  const report = baseline.clues.find((c) => c.id === "signed");
  assert.match(report.content, /VERBALE 86\n/);
  report.content = report.content.replace(
    "VERBALE 86\n",
    "VERBALE DEL MULINO\n",
  );
  const canon = (o) => [
    o.sequences,
    o.puzzle.answer,
    o.clues.filter((c) => ["letter", "signed", "bundle"].includes(c.id)),
  ];
  assert.deepEqual(
    canon(baseline),
    canon(JSON.parse(readFileSync("src/finale.json"))),
  );
  assert.deepEqual(errors, []);
  console.log("Hints, hotel, v4 return, departure, finale OK");
} finally {
  await browser.close();
  await server.close();
}
