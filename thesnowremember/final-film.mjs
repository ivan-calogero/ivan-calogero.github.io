import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { spawn } from "node:child_process";
import { once } from "node:events";
import ffmpeg from "@ffmpeg-installer/ffmpeg";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1152, height: 720 } });
const encoder = spawn(
  ffmpeg.path,
  [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "image2pipe",
    "-vcodec",
    "mjpeg",
    "-framerate",
    "16",
    "-i",
    "-",
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    "18",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "Il perdono.mp4",
  ],
  { stdio: ["pipe", "ignore", "inherit"], windowsHide: true },
);
const done = once(encoder, "exit");
try {
  await page.addInitScript(() => {
    let tasks = [],
      t = 0;
    window.requestAnimationFrame = (f) => tasks.push(f);
    window.next = () => {
      const q = tasks;
      tasks = [];
      t = (t || performance.now()) + 62.5;
      q.forEach((f) => f(t));
    };
  });
  await page.goto(pathToFileURL("The Snow Remembers.html").href);
  const key = (k) => page.keyboard.press(k);
  async function clip(n, keys = "") {
    for (const k of keys) await page.keyboard.down(k);
    for (let i = 0; i < n; i++) {
      await page.evaluate(() => window.next());
      const buf = await page.screenshot({ type: "jpeg", quality: 92 });
      if (!encoder.stdin.write(buf)) await once(encoder.stdin, "drain");
    }
    for (const k of keys) await page.keyboard.up(k);
  }
  await clip(30);
  await key("Enter");
  await key("Space");
  async function jump(i, phase = false) {
    await key("F2");
    await page
      .locator("select")
      .nth(phase ? 1 : 0)
      .selectOption(String(i));
    await key("F2");
  }
  for (const [phase, frames] of [
    [12, 55],
    [13, 62],
    [14, 480],
    [15, 94],
    [16, 283],
    [18, 44],
    [19, 206],
    [20, 315],
    [22, 441],
  ]) {
    console.log("scene", phase);
    await jump(phase, true);
    await clip(frames);
  }
  if (
    !(await page.locator("main").innerText())
      .toLowerCase()
      .includes("personaggi")
  )
    throw Error("credits");
} finally {
  encoder.stdin.end();
  await browser.close();
  console.log(await done);
}
