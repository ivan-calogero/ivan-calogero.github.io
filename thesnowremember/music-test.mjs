import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { catalog } from "./music-index.mjs";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1100, height: 720 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "warning" && m.text().includes("Brano"))
      errors.push(m.text());
  });
  const { music } = catalog();
  assert(music.length >= 2);
  await page.addInitScript((testSong) => {
    window.decks = [];
    // Substitute a local library track only in this test, leaving the scene folder untouched.
    const observer = new MutationObserver(() => {
      const el = document.getElementById("music-library");
      if (!el?.textContent) return;
      const lib = JSON.parse(el.textContent);
      lib.cues["il-ricordo"] = "test.mp3";
      el.textContent = JSON.stringify(lib);
      observer.disconnect();
    });
    observer.observe(document, { subtree: true, childList: true });
    window.Audio = class extends Audio {
      constructor() {
        super();
        window.decks.push(this);
      }
      set src(path) {
        super.src =
          path === "./introspective-music/test.mp3"
            ? "./music/" + encodeURIComponent(testSong)
            : path;
      }
      get src() {
        return super.src;
      }
    };
  }, music[0]);
  await page.context().setOffline(true);
  await page.goto(pathToFileURL("The Snow Remembers.html").href);
  await page.locator(".start").click();
  await page.keyboard.press("Space");
  const wait = async (fn) => page.waitForFunction(fn, null, { timeout: 8500 });
  await wait(
    () => window.decks[0]?.currentTime > 0.25 && window.decks[0].volume > 0.39,
  );
  await page.keyboard.press("Escape");
  assert.match(await page.locator("#playing-track").innerText(), /SHUFFLE/);
  const names = [];
  for (let i = 0; i <= music.length; i++) {
    await wait(() => {
      const d = window.decks.at(-1);
      return (
        d.currentTime > 0.05 &&
        Number.isFinite(d.duration) &&
        d.readyState >= 2 &&
        !d.paused
      );
    });
    names.push(
      await page.evaluate(() =>
        decodeURIComponent(window.decks.at(-1).src.split("/").pop()),
      ),
    );
    if (i === music.length) break;
    const count = await page.evaluate(() => {
      const d = window.decks.at(-1);
      d.currentTime = d.duration - 0.12;
      return window.decks.length;
    });
    await page.waitForFunction((n) => window.decks.length > n, count, {
      timeout: 6000,
    });
  }
  assert.deepEqual(names.slice(0, -1).sort(), music);
  assert.notEqual(names.at(-1), names.at(-2));
  console.log(
    "Offline playback, real media endings and shuffle OK:",
    music.length,
  );
  await page.locator("[data-act=nextSong]").click();
  await wait(
    () =>
      window.decks.at(-1).volume > 0.39 &&
      window.decks.at(-1).currentTime > 0.5,
  );
  await page.locator("[data-pref=music]").evaluate((el) => {
    el.value = "28";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await wait(() => Math.abs(window.decks.at(-1).volume - 0.28) < 0.001);
  await page.locator("[data-pref=effects]").evaluate((el) => {
    el.value = "0";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  assert(
    await page.evaluate(
      () =>
        JSON.parse(localStorage["snow-mix"]).effects === 0 &&
        Math.abs(window.decks.at(-1).volume - 0.28) < 0.001,
    ),
  );
  await page.keyboard.press("Escape");
  await page.keyboard.press("F2");
  const phase = page.locator("aside select").nth(1);
  await page.evaluate(() => {
    window.base = window.decks.at(-1);
  });
  await phase.selectOption("14");
  await wait(
    () =>
      window.base.volume < 0.27 &&
      window.base.volume > 0 &&
      window.decks.at(-1).volume > 0,
  );
  await wait(
    () =>
      window.base.paused &&
      window.decks.at(-1).volume > 0.27 &&
      window.decks.at(-1).currentTime > 0.1,
  );
  const paused = await page.evaluate(() => window.base.currentTime);
  await page.evaluate(() => {
    window.cue = window.decks.at(-1);
    window.cue.addEventListener(
      "ended",
      () => {
        window.endState = {
          paused: window.base.paused,
          volume: window.cue.volume,
        };
      },
      { capture: true, once: true },
    );
  });
  await phase.selectOption("3");
  await page.waitForTimeout(1700);
  assert(
    await page.evaluate(
      () =>
        window.base.paused && !window.cue.paused && window.cue.volume > 0.27,
    ),
  );
  await page.keyboard.press("F2");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("F2");
  await page.evaluate(() => {
    window.cue.currentTime = window.cue.duration - 1.1;
  });
  await page.waitForTimeout(450);
  assert(
    await page.evaluate(
      () =>
        window.base.paused && !window.cue.paused && window.cue.volume > 0.27,
    ),
  );
  await wait(
    () =>
      !window.base.paused &&
      window.base.volume > 0.27 &&
      window.decks.at(-1).paused,
  );
  assert(
    await page.evaluate(
      () => window.endState.paused && window.endState.volume > 0.27,
    ),
  );
  await page.waitForTimeout(150);
  assert((await page.evaluate(() => window.base.currentTime)) > paused);
  await phase.selectOption("14");
  await wait(() => window.base.paused && window.decks.at(-1).volume > 0.27);
  await page.evaluate(() => {
    const d = window.decks.at(-1);
    d.currentTime = d.duration - 0.25;
  });
  await wait(() => !window.base.paused && window.base.volume > 0.27);
  await phase.selectOption("19");
  await wait(() => window.decks.every((d) => d.paused));
  assert.deepEqual(errors, []);
  // Real cue files from the packaged catalog. Advance the media clock, not the scene.
  await phase.selectOption("20");
  await wait(
    () =>
      window.decks.at(-1).src.endsWith("/il-perdono.mp3") &&
      window.decks.at(-1).currentTime > 0.1,
  );
  await page.evaluate(() => {
    const a = window.decks.at(-1);
    a.currentTime = a.duration - 0.18;
  });
  await wait(() => window.decks.every((d) => d.paused));
  await phase.selectOption("9");
  await page.keyboard.press("F2");
  await page.keyboard.press("e");
  await wait(
    () =>
      window.decks.at(-1).src.endsWith("/la-donna-che-non-parti-mai.mp3") &&
      window.decks.at(-1).currentTime > 0.1,
  );
  assert.deepEqual(errors, []);
  await page.close();
  // Isolated browser profile, no filesystem changes or network fallback.
  const faulty = await browser.newPage();
  await faulty.context().setOffline(true);
  const warnings = [];
  faulty.on("console", (m) => {
    if (m.text().includes("Brano non disponibile")) warnings.push(m.text());
  });
  await faulty.addInitScript(() => {
    window.decks = [];
    window.Audio = class extends Audio {
      constructor() {
        super();
        window.decks.push(this);
      }
      set src(path) {
        super.src =
          window.decks.length === 1
            ? "./music/missing-test.mp3"
            : path.includes("introspective-music")
              ? "data:audio/mpeg;base64,AAAA"
              : path;
      }
      get src() {
        return super.src;
      }
    };
  });
  await faulty.goto(pathToFileURL("The Snow Remembers.html").href);
  await faulty.locator(".start").click();
  await faulty.keyboard.press("Space");
  await faulty.waitForFunction(
    () => window.decks.length === 2 && window.decks[1].currentTime > 0.2,
  );
  await faulty.keyboard.press("F2");
  await faulty.locator("aside select").nth(1).selectOption("9");
  await faulty.keyboard.press("F2");
  await faulty.keyboard.press("e");
  await faulty.waitForFunction(
    () =>
      window.decks.length === 3 &&
      window.decks[1].volume > 0.39 &&
      !window.decks[1].paused,
  );
  assert.equal(warnings.length, 2);
  console.log(
    "Both real cues, independent mix, missing and corrupt media fallback OK",
  );
  console.log(
    "Natural cue ending after scene and notebook, no early crossfade, same-track resume, short cue and silent letter OK",
  );
} finally {
  await browser.close();
}
