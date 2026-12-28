import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import {
  phases,
  restore,
  record,
  known,
  pending,
  journal,
} from "./src/story.ts";

restore(phases.slice(0, 6).flatMap((p) => p.ids));
record("audit");
for (const id of ["manifest", "gate", "rail", "wire"]) record(id);
assert(known("crossing") && !pending());
assert.match(journal(1, 0, new Set()).html, /carte del viaggio/);
for (const id of ["lesson", "warning", "objection"]) record(id);
assert.equal(pending(), "signature");
record("verified");
assert.equal(pending(), "crossing");
record("checked");
record("dental");
record("burial");
assert(known("identity") && !known("witness"));
record("grave");
assert(known("loss"));

const file = "The Snow Remembers.html";
const url = pathToFileURL(file).href;
let old;
try {
  execFileSync("git", ["rev-parse", "--verify", "consolidamento-1"], {
    stdio: "ignore",
  });
  old = execFileSync("git", ["show", "consolidamento-1:" + file], {
    maxBuffer: 8000000,
  });
} catch (e) {
  if (e.code !== "ENOENT" && e.status !== 128) throw e;
  console.log("Tag non disponibile, solo fixture v5");
}
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(9000);
  const press = async (key, mode) => {
    await p.keyboard.press(key);
    await p.waitForSelector("main." + mode, { state: "attached" });
  };
  const resume = async () => {
    await p.reload();
    await p.locator("[data-act=resume]").click();
    await p.waitForSelector("main.play", { state: "attached" });
  };
  const saved = () =>
    p.evaluate(() => JSON.parse(localStorage["snow-case-v2"]));
  if (old)
    await p.route(url, (r) =>
      r.fulfill({ contentType: "text/html", body: old }),
    );
  await p.goto(url);
  await p.evaluate(
    () =>
      (localStorage["snow-case-v2"] = JSON.stringify({
        version: 5,
        history: ["badge", "reports"],
        read: ["reports"],
        said: [],
        area: "police",
        x: 2.93,
        z: -1.34,
        angle: 0,
      })),
  );
  if (old) {
    await resume();
    await press("Tab", "book");
    await press("Escape", "play");
    assert.equal((await saved()).seenNotes, undefined);
    await p.unroute(url);
  }
  await resume();
  await p.waitForFunction(() =>
    document.querySelector("main").textContent.includes("seconda impronta"),
  );
  await press("e", "exam");
  assert((await saved()).history.includes("seal"));
  await press("Escape", "play");
  await press("Tab", "book");
  const row = p.locator("[data-act=reports]");
  assert.match(await row.innerText(), /NUOVA LETTURA/);
  assert((await saved()).read.includes("reports"));
  await row.click();
  await press("Escape", "book");
  assert.doesNotMatch(await row.innerText(), /NUOVA LETTURA/);
  assert((await saved()).seenNotes.includes("reports:seal"));
  await resume();
  await press("Tab", "book");
  assert.doesNotMatch(await row.innerText(), /NUOVA LETTURA/);
  console.log(
    "Archivio prima del treno, ordine dei confronti e lettura del retro OK. HTML consolidato:",
    !!old,
  );
} finally {
  await browser.close();
}
