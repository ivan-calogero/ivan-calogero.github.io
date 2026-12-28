import { execFileSync } from "node:child_process";
const modes = ["ALT", "MINI", "FINAL", "RESUME", "NORTH"];
const env = { ...process.env };
for (const name of modes) delete env[name];
for (const test of [
  "story-test",
  "revision-test",
  "tests",
  ...modes,
  "director-test",
  "continuity",
  "final-check",
  "music-test",
  "mobile-test",
]) {
  console.log("Verifica", test);
  const route = modes.includes(test);
  execFileSync(process.execPath, [route ? "tests.mjs" : test + ".mjs"], {
    stdio: "inherit",
    env: route ? { ...env, [test]: "1" } : env,
  });
}
