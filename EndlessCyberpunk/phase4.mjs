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
  const wait = (fn) => page.waitForFunction(fn, null, { timeout: 22000 });
  const press = (k) => page.keyboard.press(k);
  const sleep = (t) => page.waitForTimeout(t);
  const snap = (name) =>
    page.screenshot({ path: "shots4/" + name + ".jpg", quality: 94 });
  await page.goto("http://127.0.0.1:5174/");
  await wait(() => window.probe?.().fps > 0);
  await press("Enter");
  await wait(() => probe().race.distance > 10);
  await press("h");
  const setup = () =>
    page.evaluate(() => {
      Object.assign(probe().tuning, {
        trafficDensity: 0,
        changeRate: 2,
        indicatorTime: 1.55,
      });
      reset();
      const g = probe().race;
      g.distance = 1230;
      g.speed = 21;
      const a = g.flow.spawn(18, 1, 2);
      a.pace = 0.97;
      a.v = 31;
      a.cooldown = 0.35;
      const lead = g.flow.spawn(61, 1, 5, 4);
      lead.pace = 0.21;
      lead.v = 18;
      g.flow.spawn(29, 2, 1).pace = 0.78;
      g.flow.spawn(46, 3, 1);
      g.flow.spawn(95, 4, 5, 3);
      g.flow.spawn(150, 0, 1);
      g.flow.spawn(128, 3, 0);
    });
  await page.keyboard.down("s");
  await setup();
  await wait(
    () => probe().race.traffic[0].blink && probe().race.traffic[0].braking > 0,
  );
  await snap("avviso");
  await wait(() => probe().race.traffic[0].progress > 0.35);
  await snap("manovra");
  await wait(() => probe().race.flow.completed > 0);
  await snap("sorpasso");
  await wait(() => probe().race.traffic[0].z > probe().race.traffic[1].z);
  console.log("pass", await page.evaluate(() => probe().race.flow.clock));
  await snap("uscita");
  if (video) {
    await page.keyboard.up("s");
    await page.keyboard.down("w");
    await sleep(3300);
    await page.close();
    console.log(await page.video().path());
  } else {
    await press("F2");
    await page.getByText("DATI OFF", { exact: true }).click();
    await wait(() => document.querySelectorAll(".agent").length > 0);
    await snap("telemetria");
    await page.getByText("DEFAULT", { exact: true }).click();
    await press("F2");
    await page.keyboard.up("s");
    await page.evaluate(() => {
      reset();
      const g = probe().race;
      g.distance = 1260;
      g.speed = 0;
      // Hold the origin still, bypassing auto-throttle only for this fixture.
      g.step = (dt) => g.flow.tick(dt, g, 0);
    });
    await wait(() => probe().race.flow.clock > 5);
    await snap("fermo");
    await wait(() => probe().race.flow.retired > 0);
    console.log(
      "parked",
      await page.evaluate(() => {
        const g = probe().race;
        return [
          g.distance,
          g.flow.clock,
          g.flow.retired,
          g.traffic.filter((t) => t.id).map((t) => [t.z, t.v]),
        ];
      }),
    );
    assert.equal(await page.evaluate(() => probe().race.distance), 1260);
    assert.equal(errors, 0);
  }
} finally {
  await browser.close();
}
