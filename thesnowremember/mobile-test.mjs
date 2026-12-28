import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";
import { phases, restore, history } from "./src/story.ts";
import { catalog } from "./music-index.mjs";
const base = "/giochi/bitter-creek/";
const server = await preview({
  base,
  preview: { host: "127.0.0.1", port: 4387 },
});
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 844, height: 390 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.on("request", (r) => {
    if (
      r.url().startsWith("http") &&
      !r.url().startsWith(server.resolvedUrls.local[0])
    )
      errors.push(r.url());
  });
  const mode = async (m) =>
    page.locator("main." + m).waitFor({ state: "attached" });
  const main = page.locator("main");
  const tap = async (sel, m) => {
    await page.locator(sel).first().tap();
    if (m) await mode(m);
    assert.doesNotMatch(
      await main.innerText(),
      /\[ (?:[A-Z]+|←) \]|\b(?:TAB|ESC|WASD|SPAZIO|INVIO)\b|E APRI/,
    );
  };
  const action = (a, m) => tap("[data-act=" + a + "]", m);
  const pad = (k, m) => tap(".pad [data-key=" + k + "]", m);
  const saved = () =>
    page.evaluate(() => JSON.parse(localStorage["snow-case-v2"]));
  const pos = () =>
    page
      .locator("aside div")
      .first()
      .evaluate((e) => e.dataset.position.split(",").map(Number));
  async function resume(m) {
    await page.reload();
    await action("resume", m);
    const data = await saved();
    assert.equal(new Set(data.history).size, data.history.length);
    return data;
  }
  async function fixture(phase, area, x, z) {
    restore(phases.slice(0, phase + 1).flatMap((p) => p.ids));
    await page.evaluate(
      (data) => (sessionStorage.fixture = JSON.stringify(data)),
      {
        history,
        version: 5,
        area,
        x,
        z,
        angle: 0,
        said: ["cut:0", "cut:1", "cut:2", "cut:3", "cut:4"],
        read: [],
      },
    );
    await resume("play");
  }
  await page.addInitScript(() => {
    if (sessionStorage.fixture) {
      localStorage["snow-case-v2"] = sessionStorage.fixture;
      sessionStorage.removeItem("fixture");
    }
  });
  page.setDefaultTimeout(12000);
  await page.goto(server.resolvedUrls.local[0]);
  assert(new URL(page.url()).pathname === base);
  await tap(".start", "intro");
  await action("skip", "play");
  const library = catalog();
  assert.equal(library.music.length, 9);
  assert.deepEqual(Object.keys(library.cues).sort(), [
    "il-perdono",
    "la-donna-che-non-parti-mai",
  ]);
  await page.evaluate(async (lib) => {
    for (const dir of ["music", "introspective-music"]) {
      for (const file of dir === "music"
        ? lib.music
        : Object.values(lib.cues)) {
        const a = new Audio();
        await new Promise((ok, fail) => {
          a.onloadedmetadata = () =>
            Number.isFinite(a.duration) && a.duration > 0
              ? ok()
              : fail(Error(file));
          a.onerror = () => fail(Error(file));
          a.src = "./" + dir + "/" + encodeURIComponent(file);
        });
      }
    }
    await document.fonts.ready;
    if (document.fonts.status !== "loaded") throw Error("Font");
  }, library);
  console.log("Sottocartella e 11 file audio OK");
  const client = await page.context().newCDPSession(page);
  async function steer(dx, dy, ms) {
    const box = await page.locator(".stick").boundingBox();
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    const touch = (type, touchPoints) =>
      client.send("Input.dispatchTouchEvent", { type, touchPoints });
    await touch("touchStart", [{ x, y }]);
    await touch("touchMove", [{ x: x + dx, y: y + dy }]);
    if (ms) await page.waitForTimeout(ms);
    else
      await page.waitForFunction(() => {
        const [x, z] = document
          .querySelector("aside div")
          .dataset.position.split(",")
          .map(Number);
        return x > 4.5 && z > 3.5;
      });
    await touch("touchEnd", []);
    await page.waitForTimeout(140);
    return pos();
  }
  const start = await pos();
  const moved = await steer(40, 0, 800);
  assert(moved[0] > start[0]);
  const outside = await resume("play");
  assert(Math.hypot(outside.x - moved[0], outside.z - moved[1]) < 0.05);
  await pad("KeyM", "map");
  await action("back", "play");
  await pad("Escape", "pause");
  await action("back", "play");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".rotate").waitFor();
  await page.setViewportSize({ width: 667, height: 375 });
  await page.locator(".rotate").waitFor({ state: "hidden" });
  await client.send("Page.setWebLifecycleState", { state: "frozen" });
  await client.send("Page.setWebLifecycleState", { state: "active" });
  if (await page.locator("main.pause").count()) await action("back", "play");
  await mode("play");
  await fixture(0, "home", 0, 1.4);
  const a = await steer(35, 35, 0);
  const b = await steer(35, 35, 1100);
  assert(
    b[0] <= 4.65 && b[1] <= 3.65 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.25,
    JSON.stringify({ a, b }),
  );
  const inside = await resume("play");
  assert.equal(inside.area, "home");
  assert(Math.hypot(inside.x - b[0], inside.z - b[1]) < 0.05);
  await fixture(0, "home", 1.82, 1.4);
  await pad("KeyE", "exam");
  await action("detail", "exam");
  const file = await resume("exam");
  assert(file.read.includes("money") && file.history.includes("debt"));
  await action("back", "play");
  console.log("Leva, collisioni, mappa, rotazione, sospensione e reperto OK");
  await fixture(3, "home", 0, 1.4);
  await pad("Tab", "book");
  assert.match(await main.innerText(), /ACQUISITO/);
  assert.doesNotMatch(await main.innerText(), /NON LETTO/);
  await action("tab1", "book");
  await action("tab2", "book");
  await action("tab0", "book");
  await action("compare", "compare");
  const checkDeck = async (count) => {
    assert.equal(await page.locator(".synopsis p").count(), count);
    assert(
      await page
        .locator(".synopsis")
        .evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth + 2 &&
            el.scrollHeight <= el.clientHeight + 2,
        ),
    );
  };
  await checkDeck(3);
  await tap("summary", "compare");
  const before = await resume("compare");
  assert(await page.locator("details[open]").count());
  await tap("summary", "compare");
  await action("answer0", "compare");
  const after = await resume("compare");
  assert.deepEqual(after.history, before.history);
  assert.match(await main.innerText(), /per le camere/i);
  assert(
    await page
      .locator(".panel")
      .evaluate(
        (e) =>
          e.scrollWidth <= e.clientWidth + 2 && e.scrollHeight > e.clientHeight,
      ),
  );
  await action("answer1", "truth");
  assert((await saved()).history.includes("truth"));
  await resume("truth");
  await action("back", "play");
  await fixture(15, "study", 0, 1.4);
  await page.waitForFunction(() =>
    document.querySelector("main").innerText.includes("Confronta"),
  );
  await pad("Tab", "book");
  await action("compare", "compare");
  await checkDeck(5);
  await tap("summary", "compare");
  assert.match(await main.innerText(), /firma autografa di M\. Sullivan/);
  await action("answer0", "cinema");
  assert.deepEqual(errors, []);
  console.log(
    "Fonti, confronto, errore, ripresa, rettifica e accesso alla scena finale OK",
  );
} finally {
  await browser.close();
  await server.close();
}
