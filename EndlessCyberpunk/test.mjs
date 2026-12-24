import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
try {
  const video = process.argv.includes("--video");
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    ...(video
      ? { recordVideo: { dir: "shots4", size: { width: 1280, height: 720 } } }
      : {}),
  });
  const read = () => page.evaluate(() => probe());
  const press = (k) => page.keyboard.press(k);
  const wait = (fn) => page.waitForFunction(fn, null, { timeout: 15000 });
  const snap = (name) =>
    page.screenshot({ path: "shots4/" + name + ".jpg", quality: 94 });
  const sleep = (ms) => page.waitForTimeout(ms);
  let errors = 0;
  page.on("pageerror", (e) => {
    errors++;
    console.error(e);
  });
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(-1600));
  });
  await page.goto("http://127.0.0.1:5174/");
  await page.waitForFunction(() => window.probe?.().fps > 0, null, {
    timeout: 60000,
  });
  console.log(
    await page.evaluate(() => {
      let gl = document.querySelector("canvas").getContext("webgl2");
      return [
        gl.getParameter(
          gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
        ),
        probe().fps,
      ];
    }),
  );
  await page.screenshot({ path: "shots4/start.jpg", quality: 94 });
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => probe().race.distance > 18);
  await page.screenshot({ path: "shots4/race.jpg", quality: 94 });
  console.log(
    await page.evaluate(() => [
      probe().fps,
      probe()
        .race.traffic.filter((t) => t.z > 0)
        .map((t) => [t.x, t.z]),
    ]),
  );
  if (video) {
    await press("h");
    await page.keyboard.down("w");
    await sleep(4300);
    await page.keyboard.down("ArrowRight");
    await sleep(390);
    await page.keyboard.up("ArrowRight");
    await sleep(650);
    await page.keyboard.down("ArrowLeft");
    await sleep(390);
    await page.keyboard.up("ArrowLeft");
    await sleep(3200);
    await page.close();
    console.log(await page.video().path());
  } else {
    await page.keyboard.down("KeyD");
    await wait(() => probe().race.x > 3.77);
    await page.keyboard.up("KeyD");
    await press("p");
    const paused = await read();
    assert.equal(paused.mode, "paused");
    await sleep(220);
    assert.equal((await read()).race.distance, paused.race.distance);
    await press("Escape");
    await page.keyboard.down("ArrowUp");
    await wait(() => probe().race.speed > 43);
    await page.keyboard.up("ArrowUp");
    await page.keyboard.down("s");
    await wait(() => probe().race.speed < 35);
    await page.keyboard.up("s");
    await wait(() => probe().race.traffic[0].z < 22);
    await snap("traffic");
    assert(await page.evaluate(() => probe().finite));
    await wait(() => probe().race.traffic[0].z < -10.2);
    assert.equal((await read()).race.bonus, 250);
    console.log("pass", (await read()).race.bonus);
    await page.keyboard.down("a");
    await wait(() => probe().race.x < -6.5);
    await page.keyboard.up("a");
    assert.equal((await read()).mode, "drive");
    await page.evaluate(() => {
      let g = probe().race;
      Object.assign(g.traffic[0], {
        x: g.x,
        z: 9,
        v: 15,
        passed: false,
        barrier: false,
      });
    });
    await wait(() => probe().mode === "dead");
    const score = await page.evaluate(() => localStorage.neonBest);
    await snap("gameover");
    await press("r");
    await wait(() => probe().mode === "drive");
    assert((await read()).race.distance < 15);
    assert.equal(await page.evaluate(() => localStorage.neonBest), score);
    console.log("controls collision restart best OK", score);
    await page.evaluate(() => {
      const g = probe().race;
      Object.assign(g.traffic[0], { x: 0, z: 13, v: 0, barrier: true });
    });
    await wait(() => probe().mode === "dead");
    await press("Enter");
    await wait(() => probe().mode === "drive");
    console.log("barrier OK");
    await press("h");
    for (const [d, name] of [
      [462, "tunnel"],
      [685, "market"],
      [1350, "docks"],
    ]) {
      await page.evaluate((d) => jump(d), d);
      await sleep(260);
      await snap(name);
    }
    await press("h");
    await page.setViewportSize({ width: 1920, height: 1080 });
    for (const index of [2, 1, 0]) {
      await page.click("#options");
      await page.selectOption("select", { index });
      await page.click("form button");
      await press("Enter");
      await page.evaluate(() => window.reset());
      await sleep(1600);
      const stats = await page.evaluate(async () => {
        let times = [],
          last = performance.now(),
          start = last;
        while (last - start < 5000) {
          await new Promise(requestAnimationFrame);
          const n = performance.now();
          times.push(n - last);
          last = n;
        }
        times.sort((a, b) => a - b);
        return [
          (times.length * 1000) / (last - start),
          times[Math.floor(times.length * 0.95)],
          probe().mode,
          probe().stats,
        ];
      });
      assert.equal(stats[2], "drive");
      console.log("1080 preset", index, stats);
      if (index === 2) await snap("fullhd");
    }
    console.log(
      "pool check",
      await page.evaluate(async () => {
        const samples = [];
        for (let i = 0; i < 260; i++) {
          jump(6400 * i);
          await new Promise(requestAnimationFrame);
          if (i % 60 === 0)
            samples.push([
              i,
              probe().stats,
              performance.memory?.usedJSHeapSize,
            ]);
        }
        return samples;
      }),
    );
    assert.equal(errors, 0);
  }
} finally {
  await browser.close();
}
