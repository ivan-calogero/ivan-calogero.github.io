import { telemetry } from "./debug";
import { tuning } from "./tuning";
import { rig } from "./chase";
import { Race, Input } from "./game";
import {
  fleetStats,
  cameraFinite,
  draw,
  resize,
  settings,
  presets,
} from "./render";
import { district } from "./city";
import { Motor } from "./audio";
const el = (s: string) => document.querySelector<HTMLElement>(s)!;
const input = new Input(),
  panel = document.querySelector("dialog")!,
  select = document.querySelector("select")!;
let race = new Race(),
  mode = "intro",
  motor: Motor | undefined,
  audio = true,
  best = Number(localStorage.neonBest) || 0,
  until = 0;
function ui() {
  el("main").hidden = mode !== "intro";
  el("section").hidden = mode === "intro";
  el("aside").hidden = !["paused", "dead"].includes(mode);
  el("#pause").hidden = mode !== "drive";
  el("h2").textContent = race.dead ? "IMPATTO" : "PAUSA";
  el("aside p").textContent =
    race.score +
    " PT   /   " +
    Math.floor(race.dead ? race.impactDistance : race.distance) +
    " M   /   RECORD " +
    best;
  el("#again").textContent = race.dead ? "RIPROVA   ↗" : "RIPRENDI   ↗";
  if (motor)
    motor.master.gain.setTargetAtTime(
      audio && mode !== "paused" && mode !== "dead" ? 0.18 : 0,
      motor.ctx.currentTime,
      0.025,
    );
}
function play() {
  if (panel.open || mode === "drive") return;
  if (mode !== "paused") {
    race = new Race();
    until = 0;
  }
  mode = "drive";
  motor ??= new Motor();
  void motor.ctx.resume();
  ui();
}
function pause() {
  if (mode === "drive") {
    mode = "paused";
    localStorage.neonBest = best;
    ui();
  } else if (mode === "paused") play();
}
el("#pause").onclick = pause;
el("#play").onclick = el("#again").onclick = play;
el("#sound").onclick = () => {
  audio = !audio;
  el("#sound").textContent = "AUDIO " + (audio ? "ON" : "OFF");
  ui();
};
el("#options").onclick = () => {
  if (mode === "drive") pause();
  panel.showModal();
};
const motion = document.createElement("label");
motion.innerHTML = '<span>Oscillazione camera</span><input type="checkbox">';
const sway = motion.querySelector("input")!;
sway.checked = rig.sway;
sway.onchange = () => (rig.sway = sway.checked);
panel.insertBefore(motion, el("form"));
const controls = [
  "Risoluzione %",
  "Chunk visibili",
  "File di edifici",
  "Pioggia",
  "Ombre di contatto",
  "Riflessi px",
  "Post FX",
].map((name, i) => {
  const label = document.createElement("label"),
    slider = document.createElement("input");
  slider.type = "range";
  slider.min = String([45, 4, 1, 0, 0, 0, 0][i]);
  slider.max = String([130, 12, 4, 5200, 1, 1536, 1][i]);
  slider.step = String([5, 1, 1, 50, 1, 256, 1][i]);
  slider.value = String(settings[i]);
  label.append(name, slider, document.createElement("output"));
  panel.insertBefore(label, el("form"));
  slider.oninput = () => {
    select.selectedIndex = 3;
    sync();
  };
  return slider;
});
function sync() {
  controls.forEach(
    (s, i) =>
      (s.nextElementSibling!.textContent = String((settings[i] = +s.value))),
  );
}
sync();
select.onchange = () => {
  controls.forEach(
    (s, i) => (s.value = String(presets[select.selectedIndex][i])),
  );
  sync();
};
panel.onclose = () => {
  resize();
  last = performance.now();
};
window.addEventListener("keydown", (e) => {
  if (e.repeat || panel.open) return;
  if (e.code === "Space" || e.code === "Enter") {
    e.preventDefault();
    play();
  }
  if (["KeyP", "Escape"].includes(e.code)) pause();
  if (e.code === "KeyR" && race.dead) play();
  if (e.code === "KeyH")
    for (const s of ["header", "section"])
      el(s).style.visibility =
        el(s).style.visibility === "hidden" ? "" : "hidden";
  if (e.code === "KeyF") el("pre").hidden = !el("pre").hidden;
});
window.addEventListener("blur", () => {
  if (mode === "drive") pause();
});
window.addEventListener("pagehide", () => {
  localStorage.neonBest = best;
});
let last = performance.now(),
  frames = 0,
  start = last,
  fps = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
  last = now;
  if (panel.open) return;
  if (mode === "drive" || mode === "collision" || mode === "crash") {
    const events = race.events;
    const old = race.bonus;
    for (let t = dt; t > 0; t -= 1 / 120)
      race.step(Math.min(t, 1 / 120), input);
    motor?.drive(race.speed, race.vx);
    let loud = 0,
      localSpeed = 0;
    for (const t of race.traffic)
      if (t.id && !t.barrier && Math.abs(t.z) < 28) {
        const intensity =
          Math.exp(-Math.hypot(t.z, t.x - race.x) * 0.14) *
          (t.truck ? 1.38 : 1);
        if (intensity > loud) {
          loud = intensity;
          localSpeed = t.v;
        }
      }
    motor?.traffic(localSpeed, loud, old !== race.bonus && loud > 0.67);
    if (old !== race.bonus) {
      until = now + 1130;
      motor?.event(false);
    }
    if (race.score > best) best = race.score;
    if (events !== race.events) motor?.impact(race.dead, race.energy * 55);
    if (race.dead) {
      if (mode === "drive") {
        localStorage.neonBest = best;
        until = 0;
      }
      const next = race.phase === "over" ? "dead" : race.phase;
      if (mode !== next) {
        mode = next;
        ui();
      }
    }
  }
  el("#score").innerHTML =
    district[Math.floor(race.distance / 576) % 3] +
    " / " +
    Math.floor(race.dead ? race.impactDistance : race.distance) +
    " M<br><strong>" +
    String(race.score).padStart(6, "0") +
    "</strong><br>RECORD " +
    best;
  el("#speed").innerHTML =
    "<strong>" + Math.round(race.speed * 3.6) + "</strong> KM/H";
  el("#bonus").hidden = now > until;
  const info = draw(
    race,
    mode === "paused" ? 0 : dt,
    mode === "intro",
    input.throttle < 0,
  );
  telemetry(race, fps, settings[1]);
  frames++;
  if (now - start >= 1000) {
    fps = Math.round((1000 * frames) / (now - start));
    frames = 0;
    start = now;
    el("pre").textContent =
      fps +
      " FPS | " +
      info.render.calls +
      " draw | " +
      info.memory.geometries +
      " geo | " +
      info.memory.textures +
      " tex";
  }
}
if (import.meta.env.DEV)
  Object.assign(window, {
    probe: () => ({
      finite: cameraFinite(),
      fleet: fleetStats(),
      tuning,
      race,
      mode,
      fps,
      stats: el("pre").textContent,
    }),
    reset: () => (race = new Race()),
    jump: (d: number) => (race.distance = d),
  });
ui();
requestAnimationFrame(frame);
