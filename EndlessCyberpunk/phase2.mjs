import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
try {
  const video = process.argv.includes("--video");
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    ...(video
      ? { recordVideo: { dir: "shots2", size: { width: 1280, height: 720 } } }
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
      console.log(m.text().slice(-1100));
    }
  });
  const wait = (fn) => page.waitForFunction(fn, null, { timeout: 15000 });
  const press = (k) => page.keyboard.press(k);
  const sleep = (t) => page.waitForTimeout(t);
  const snap = (name) =>
    page.screenshot({ path: "shots4/regression-" + name + ".jpg", quality: 94 });
  await page.goto("http://127.0.0.1:5174/");
  await wait(() => window.probe?.().fps > 0);
  await snap("intro");
  await press("Enter");
  await wait(() => probe().race.distance > 14);
  await press("h");
  const setup = async (d, v, x = 0) =>
    page.evaluate(
      ([d, v, x]) => {
        reset();
        const g = probe().race;
        g.distance = d;
        g.speed = v;
        g.x = x;
      },
      [d, v, x],
    );
  const hit = (v, x = 0, barrier = false) =>
    page.evaluate(
      ([v, x, barrier]) => {
        const g = probe().race;
        g.speed = v;
        Object.assign(g.traffic[0], {
          x: g.x + x,truck:0,
          z: barrier ? 3 : 4.2,
          v: 0,
          barrier,
          passed: false,
        });
      },
      [v, x, barrier],
    );
  if (video) {
    await setup(1140, 46);
    await page.keyboard.down("w");
    await sleep(2200);
    await page.keyboard.down("ArrowRight");
    await sleep(330);
    await page.keyboard.up("ArrowRight");
    await sleep(1120);
    await page.keyboard.down("ArrowLeft");
    await sleep(330);
    await page.keyboard.up("ArrowLeft");
    await sleep(3150);
    assert.equal(await page.evaluate(() => probe().mode), "drive");
    await hit(67, 0.53);
    await wait(() => probe().mode === "dead");
    await sleep(300);
    await page.close();
    console.log(await page.video().path());
  } else {
    for (const d of [
      38, 176, 240, 327, 419, 503, 689, 1080, 1230, 1280, 1670,
    ]) {
      await setup(d, 50);
      await sleep(60);
      await page.evaluate(() => {
        const g = probe().race;
        g.traffic[0].barrier = g.traffic[1].barrier = false;
        g.traffic[0].v = g.traffic[1].v = 15;
      });
      await sleep(230);
      await snap("road" + d);
    }
    await hit(72, 0.3);
    await wait(() => probe().race.elapsed > 0.38);
    await snap("impact");
    await wait(() => probe().race.elapsed > 0.91);
    await snap("roll");
    await wait(() => probe().mode === "dead");
    await snap("end");
    await press("r");
    await wait(() => probe().mode === "drive");
    await hit(26, 1.72);
    await wait(() => probe().race.contact > 0);
    assert.equal(await page.evaluate(() => probe().race.dead), false);
    await snap("scrape");
    for (const v of [22, 49, 82, 42, 63, 74]) {
      await hit(v, 0, v === 49);
      await wait(() => probe().mode === "crash");
      await sleep(310);
      if (v === 22) await snap("slow");
      await press("r");
      await wait(() => probe().mode === "drive");
      assert(
        await page.evaluate(
          () => probe().race.elapsed === 0 && probe().race.distance < 12,
        ),
      );
    }
    console.log("restarts ok", await page.evaluate(() => probe().stats));
    assert.equal(errors, 0);
  }
} finally {
  await browser.close();
}
