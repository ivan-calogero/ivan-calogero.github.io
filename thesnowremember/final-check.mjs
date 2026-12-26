import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { phases, restore, history } from "./src/story.ts";
const b = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  const url = pathToFileURL("The Snow Remembers.html").href;
  const slot = "snow-case-v2";
  const old = execFileSync("git", ["show", "fase-3:The Snow Remembers.html"], {
    maxBuffer: 2000000,
  });
  await p.route(url, (r) => r.fulfill({ contentType: "text/html", body: old }));
  await p.goto(url);
  restore(phases.slice(0, 12).flatMap((p) => p.ids));
  await p.evaluate(
    ({ history, slot }) =>
      localStorage.setItem(
        slot,
        JSON.stringify({
          version: 3,
          area: "north",
          x: 19,
          z: -6.45,
          angle: 0,
          history,
          read: [],
          said: [],
        }),
      ),
    { history, slot },
  );
  await p.reload();
  const key = (k) => p.keyboard.press(k);
  await key("Enter");
  await p.waitForSelector(".hint");
  await key("e");
  await p.waitForSelector("main.threshold");
  const state = () =>
    p.evaluate((slot) => JSON.parse(localStorage.getItem(slot)), slot);
  assert.equal((await state()).version, 3);
  assert((await state()).history.includes("threshold"));
  await p.unroute(url);
  await p.reload();
  await key("Enter");
  await p.waitForSelector(".hint");
  await key("e");
  await p.waitForSelector("main[data-area=depot]");
  await p.waitForFunction(
    (slot) => JSON.parse(localStorage.getItem(slot)).said.length === 1,
    slot,
  );
  const saved = await state();
  assert.equal(saved.version, 5);
  assert(saved.history.includes("inside"));
  console.log("v3 threshold → v5 depot OK");
  await key("F2");
  for (const [i, mode] of [
    "play",
    "play",
    "cinema",
    "compare",
    "cinema",
    "play",
    "play",
    "exam",
    "cinema",
    "play",
    "drive",
    "credits",
  ].entries()) {
    await p
      .locator("select")
      .nth(1)
      .selectOption(String(i + 12));
    assert.equal(await p.locator("main").getAttribute("class"), mode);
    if (mode === "exam")
      assert.equal(
        await p.locator(".letter article").textContent(),
        JSON.parse(readFileSync("src/finale.json")).clues.find(
          (c) => c.id === "letter",
        ).content,
      );
  }
  assert(
    (await p.locator("main").innerText()).toLowerCase().includes("personaggi"),
  );
  assert.deepEqual(saved, await state());
  assert.deepEqual(errors, []);
  console.log("12 checkpoints + save isolation OK");
} finally {
  await b.close();
}
