import { tuning, defaults, ranges, type Control } from "./tuning";
import type { Race } from "./game";
const key = "neon.tuning.v3";
const form = document.createElement("div");
form.id = "tune";
form.hidden = true;
document.body.appendChild(form);
form.innerHTML = '<h3>F2 &nbsp; / &nbsp; GUIDA</h3><div id="telemetry"></div>';
const fields = Object.keys(defaults) as Control[];
let saved: Partial<typeof tuning> = {};
try {
  saved = JSON.parse(localStorage.getItem(key) || "{}") ?? {};
} catch {}
const refresh = fields.map((k) => {
  const [name, min, max, step] = ranges[k];
  const row = document.createElement("label");
  row.innerHTML = name + '<input type="range"><output></output>';
  const slider = row.querySelector("input")!,
    out = row.querySelector("output")!;
  Object.assign(slider, { min, max, step });
  if (Number.isFinite(saved[k]))
    tuning[k] = Math.max(min, Math.min(max, saved[k]!));
  const show = () => {
    slider.value = String(tuning[k]);
    out.textContent = tuning[k].toFixed(2);
  };
  show();
  slider.oninput = () => {
    tuning[k] = Number(slider.value);
    if (tuning.minSpeed > tuning.maxSpeed) {
      if (k === "minSpeed") tuning.maxSpeed = tuning.minSpeed;
      else tuning.minSpeed = tuning.maxSpeed;
      refresh.forEach((f) => f());
    }
    show();
    persist();
  };
  slider.onchange = () => slider.blur();
  form.append(row);
  return show;
});
if (tuning.minSpeed > tuning.maxSpeed) {
  tuning.maxSpeed = tuning.minSpeed;
  refresh.forEach((f) => f());
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(tuning));
  } catch {}
}
function button(label: string, fn: () => void) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = () => {
    fn();
    b.blur();
  };
  form.append(b);
}
export let labels = false;
button("DATI OFF", () => {
  labels = !labels;
  form.querySelector("button")!.textContent = labels ? "DATI ON" : "DATI OFF";
});
button("DEFAULT", () => {
  Object.assign(tuning, defaults);
  labels = false;
  form.querySelector("button")!.textContent = "DATI OFF";
  refresh.forEach((f) => f());
  persist();
});
button("FASE 2", () => {
  Object.assign(tuning, defaults, { smoothing: 1, truckProbability: 0 });
  refresh.forEach((f) => f());
  persist();
});
button("JSON ↓", () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(tuning, null, 2)], { type: "application/json" }),
  );
  link.download = "neon-tuning.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});
window.addEventListener("keydown", (e) => {
  if (e.code === "F2") {
    e.preventDefault();
    if (!e.repeat) form.hidden = !form.hidden;
  }
});
export function telemetry(g: Race, fps: number, chunks: number) {
  if (form.hidden) return;
  const active = g.traffic.filter(
    (t) => t.id && !t.barrier && t.z >= -20 && t.z <= 325,
  );
  form.querySelector("#telemetry")!.textContent =
    fps +
    " FPS  ·  " +
    Math.round(g.speed * 3.6) +
    " KM/H\n" +
    chunks +
    " CHUNK  ·  " +
    active.length +
    " VEICOLI  ·  " +
    active.filter((t) => t.truck).length +
    " CAMION";
}
