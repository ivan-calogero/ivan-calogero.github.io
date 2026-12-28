import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { restore, history, phases } from "./src/story.ts";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1080, height: 720 },
  });
  const file = pathToFileURL("The Snow Remembers.html").href;
  restore(phases.slice(0, 10).flatMap((p) => p.ids));
  await page.addInitScript(() => {
    window.targets = [];
    const orig = AudioParam.prototype.setTargetAtTime;
    AudioParam.prototype.setTargetAtTime = function (...args) {
      window.targets.push(args);
      return orig.apply(this, args);
    };
  });
  await page.goto(file);
  const seed = async (area, x, z, ids) => {
    await page.evaluate(
      (data) => (sessionStorage.scenario = JSON.stringify(data)),
      { area, x, z, angle: 0, history: ids, read: [], said: [] },
    );
    await page.reload();
    await page.locator("[data-act=resume]").click({ timeout: 5000 });
  };
  await page.addInitScript(() => {
    if (sessionStorage.scenario)
      localStorage["snow-case-v2"] = sessionStorage.scenario;
  });
  const expect = async (text) =>
    page.waitForFunction(
      (t) => document.querySelector("main").textContent.includes(t),
      text,
      { timeout: 5000 },
    );
  await seed("yard", 5, -4.43, history);
  await page.keyboard.press("e");
  await expect("Omicidio");
  await page.waitForTimeout(1000);
  for (let i = 0; i < 9; i++) await page.keyboard.press("e");
  await expect("cos’altro aveva chiesto Jim al custode dopo aver letto quel referto");
  assert(await page.evaluate(()=>JSON.parse(localStorage["snow-case-v2"]).history.includes("loss")));
  const calls = await page.evaluate(() => window.targets.map((a) => a[0]));
  assert.deepEqual(calls.slice(-2), [0.13, 1]);
  for (const [x, line] of [
    [0, "dormire"],
    [12, "ascoltare"],
    [24, "al sicuro"],
  ]) {
    await seed("street", x, 1.3, [...history, "grave"]);
    await expect(line);
    console.log("Return verified", x, line);
  }
  await seed("north", 19, -6.45, history);
  await page.keyboard.press("e");
  await expect("portone");
  assert.equal(await page.locator("main").getAttribute("data-area"), "north");
  console.log("Audio targets and early depot lock OK");
} finally {
  await browser.close();
}
