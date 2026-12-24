import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
try {
  const video = process.argv.includes("--video");
  const page = await browser.newPage({
    viewport: { width: 1440, height: 810 },
    ...(video
      ? { recordVideo: { dir: "shots4", size: { width: 1440, height: 810 } } }
      : {}),
  });
  let errors = 0;
  page.on("pageerror", (e) => {
    errors++;
    console.log(e);
  });
  page.on("console", (m) => {
    if (m.type() === "error") {
      errors++;
      console.log(m.text().slice(-800));
    }
  });
  const wait = (fn) => page.waitForFunction(fn, null, { timeout: 16000 });
  const press = (k) => page.keyboard.press(k);
  const sleep = (t) => page.waitForTimeout(t);
  const snap = (name) =>
    page.screenshot({ path: "shots4/" + name + ".jpg", quality: 94 });
  await page.goto("http://127.0.0.1:5174/");
  await wait(() => window.probe?.().fps > 0);
  await press("Enter");
  await wait(() => probe().race.distance > 10);
  const set = async (i, v) =>
    page
      .locator("#tune input")
      .nth(i)
      .evaluate((el, v) => {
        el.value = v;
        el.dispatchEvent(new Event("input"));
      }, v);
  await press("F2");
  await set(0, 0.5);
  await set(1, 1.15);
  await set(9, 0.83);
  assert.equal(await page.evaluate(() => probe().tuning.steeringAssist), 0.5);
  await snap("tuning");
  const download = page.waitForEvent("download");
  await page.getByText("JSON ↓").click();
  assert.equal((await download).suggestedFilename(), "neon-tuning.json");
  await page.getByText("DEFAULT", { exact: true }).click();
  await press("F2");
  await press("h");
  const setup = async (d, v, items) =>
    page.evaluate(
      ([d, v, items]) => {
        reset();
        const g = probe().race;
        g.distance = d;
        g.speed = v;
        g.next = 380;
        items.forEach(([truck, x, z, speed, variant], i) =>
          Object.assign(g.traffic[i], {
            x,
            z,
            v: speed,
            truck,
            variant,
            barrier: false,
            passed: false,
          }),
        );
      },
      [d, v, items],
    );
  if (video) {
    await setup(1150, 40, [
      [4, -3.8, 53, 16, 0],
      [3, 3.8, 62, 15, 2],
      [1, 7.6, 55, 16, 1],
      [2, -7.6, 62, 17, 0],
      [3, -3.8, 165, 15, 0],
      [4, 3.8, 160, 14, 1],
      [2, 0, 290, 13, 1],
    ]);
    await page.keyboard.down("w");
    await wait(() => probe().mode === "dead");
    console.log(
      await page.evaluate(() => [probe().race.kind, probe().race.energy]),
    );
    await page.close();
    console.log(await page.video().path());
  } else {
    await setup(1250, 23, [
      [4, -3.8, 20, 15, 0],
      [3, 3.8, 22, 15, 2],
      [1, 7.6, 18, 16, 1],
      [2, -7.6, 20, 16, 0],
    ]);
    await sleep(280);
    await snap("convoy");
    await sleep(370);
    await snap("close");
    for (const n of [1, 2, 3, 4]) {
      await setup(1280, 27, [
        [n, -3.8, 14 + n, 17, n % 3],
        [n, 7.6, 37, 15, 1],
      ]);
      await sleep(440);
      await snap("truck" + n);
      if (n === 3) {
        const angle = await page.evaluate(() => probe().fleet.articulation);
        console.log("trailer articulation", angle);
        assert(angle > 0.009 && angle < 0.1);
      }
    }
    for (const n of [0, 1, 2, 3, 4, 0, 4]) {
      await setup(312, n === 0 ? 43 : 69, [
        [n, n % 2 ? 0.66 : -0.45, 22, 13, n % 3],
      ]);
      await wait(() => probe().race.simTime > 0.28);
      console.log(
        await page.evaluate(() => [probe().race.kind, probe().race.energy]),
      );
      await snap("crash" + n);
      await press("r");
      await wait(() => probe().mode === "drive");
    }
    await setup(425, 80, []);
    await page.evaluate(() => {
      probe().tuning.steeringAssist = 0;
      probe().tuning.trafficDensity = 0;
    });
    await wait(() => probe().race.events > 0);
    console.log(
      "rail",
      await page.evaluate(() => [
        probe().race.kind,
        probe().race.impactSpeed,
        probe().race.dead,
      ]),
    );
    await snap("rail");
    assert.equal(await page.evaluate(() => probe().race.kind), "rail");
    if (await page.evaluate(() => probe().race.dead)) await press("r");
    await wait(() => probe().mode === "drive");
    const samples = await page.evaluate(async () => {
      Object.assign(probe().tuning, {
        trafficDensity: 1.6,
        truckProbability: 1,
        steeringAssist: 1,
      });
      reset();
      const samples = [];
      for (let i = 0; i < 600; i++) {
        const g = probe().race;
        if (i % 20 === 0) {
          g.distance = 1280 + i * 64;
          g.next = 600;
          g.traffic.forEach((t, j) =>
            Object.assign(t, {
              x: [-7.6, -3.8, 3.8, 7.6][j % 4],
              z: j < 12 ? 40 + Math.floor(j / 4) * 83 : -1000,
              v: 15,
              truck: 1 + (j % 4),
              variant: Math.floor(j / 4) % 3,
              barrier: false,
            }),
          );
        }
        await new Promise(requestAnimationFrame);
        if (i % 100 === 99)
          samples.push([
            i,
            probe().fleet,
            probe().stats,
            performance.memory?.usedJSHeapSize,
          ]);
      }
      return samples;
    });
    console.log("reuse", JSON.stringify(samples));
    assert(samples.every((s) => s[1].allocated === samples[0][1].allocated));
    assert.equal(errors, 0);
  }
} finally {
  await browser.close();
}
