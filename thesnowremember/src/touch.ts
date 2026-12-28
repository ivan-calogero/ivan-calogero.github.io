// Optional touch layer: it only emits the keyboard events the game already handles.
import "./touch.css";

const slot = "snow-input";
const main = document.querySelector("main")!;

const send = (type: "keydown" | "keyup", code: string) =>
  document.body.dispatchEvent(
    new KeyboardEvent(type, { code, bubbles: true, cancelable: true }),
  );

const button = (key: string, label: string, path: string, style = "") =>
  `<button data-key="${key}" class="${style}" aria-label="${label}" title="${label}">` +
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></button>`;

const layer = document.createElement("div");
layer.className = "pad";
layer.innerHTML =
  '<div class="stick"><i></i></div>' +
  '<div class="actions">' +
  // Notebook, folded map, pause bars, magnifying glass.
  button("Tab", "Taccuino", "M6 3h13v18H6zM6 3v18M3 7h5M3 12h5M3 17h5M10 8h6M10 12h6") +
  button("KeyM", "Mappa", "M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15") +
  button("Escape", "Pausa", "M8 5v14M16 5v14") +
  button("KeyE", "Interagisci", "M10 4a6 6 0 1 0 0 12a6 6 0 1 0 0-12M14.5 14.5L21 21", "interact") +
  "</div>" +
  '<div class="scene">' +
  button("ArrowLeft", "Indietro", "M15 5l-7 7 7 7") +
  button("ArrowRight", "Avanti", "M9 5l7 7-7 7") +
  "</div>";

const toggle = document.createElement("button");
toggle.className = "input-toggle";

const rotate = document.createElement("div");
rotate.className = "rotate";
rotate.textContent = "Ruota il telefono in orizzontale";

// Opens the F2 menu where there is no keyboard.
const tuning = document.createElement("button");
tuning.className = "tuning";
tuning.title = "Parametri (F2)";
tuning.setAttribute("aria-label", tuning.title);
tuning.innerHTML =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6h4V4zM6 14v6h4v-6z"/></svg>';
tuning.onclick = () => {
  send("keydown", "F2");
  tuning.blur();
};

document.body.append(layer, toggle, tuning, rotate);

const stick = layer.querySelector<HTMLElement>(".stick")!;
const knob = stick.querySelector("i")!;
let finger: number | null = null;

function steer(x: number, y: number) {
  const n = Math.hypot(x, y);
  const on = n > 0.25;
  // 0.38 = sin(22.5°), giving eight equal directions.
  const wanted = {
    KeyW: on && y / n < -0.38,
    KeyS: on && y / n > 0.38,
    KeyA: on && x / n < -0.38,
    KeyD: on && x / n > 0.38,
  };
  for (const [code, held] of Object.entries(wanted))
    send(held ? "keydown" : "keyup", code);
}

function drag(e: PointerEvent) {
  if (e.pointerId !== finger) return;
  const box = stick.getBoundingClientRect(),
    radius = box.width / 2;
  let x = (e.clientX - box.left - radius) / radius,
    y = (e.clientY - box.top - radius) / radius;
  const n = Math.max(1, Math.hypot(x, y));
  x /= n;
  y /= n;
  knob.style.translate = `${x * radius * 0.6}px ${y * radius * 0.6}px`;
  steer(x, y);
}

function release() {
  if (finger === null) return;
  finger = null;
  knob.style.translate = "";
  steer(0, 0);
}
window.addEventListener("blur", release);
window.addEventListener("resize", release);
document.addEventListener("visibilitychange", release);

stick.onpointerdown = (e) => {
  finger = e.pointerId;
  stick.setPointerCapture(finger);
  drag(e);
};
stick.onpointermove = drag;
stick.onpointerup =
  stick.onpointercancel =
  stick.onlostpointercapture =
    (e) => {
      if (e.pointerId === finger) release();
    };

// pointerdown (not click) so buttons work while another finger holds the stick.
layer.querySelectorAll<HTMLButtonElement>("button").forEach((button) => {
  button.onpointerdown = () => send("keydown", button.dataset.key!);
});
// Stops the emulated click from hitting whatever the key press just opened.
layer.addEventListener("touchstart", (e) => e.preventDefault(), {
  passive: false,
});
layer.oncontextmenu = (e) => e.preventDefault();

new MutationObserver(() => {
  if (main.className !== "play") release();
}).observe(main, { attributeFilter: ["class"] });

function apply(touch: boolean) {
  release();
  document.body.classList.toggle("touch", touch);
  tuning.title = touch ? "Parametri" : "Parametri (F2)";
  tuning.setAttribute("aria-label", tuning.title);
  toggle.textContent = "Comandi: " + (touch ? "Touch" : "Tastiera");
}
toggle.onclick = () => {
  const touch = !document.body.classList.contains("touch");
  localStorage.setItem(slot, touch ? "touch" : "keyboard");
  apply(touch);
  window.dispatchEvent(new Event("inputmodechange"));
  toggle.blur();
};
const saved = localStorage.getItem(slot);
apply(saved ? saved === "touch" : matchMedia("(pointer: coarse)").matches);

// Only adapt control labels. Leave the contents of documents and ASCII art intact.
export function touchLabels(html: string) {
  if (!document.body.classList.contains("touch")) return html;
  return html
    .replace(/(<(?:button|summary)\b[^>]*>)\[ (?:[A-Z]+|←) \] /g, "$1")
    .replace("← → SEZIONE · ↑ ↓ SCORRI · E APRI", "Tocca una sezione o un reperto")
    .replace("↑ ↓ &nbsp; SCORRI", "Scorri con il dito")
    .replace("Nuova annotazione · TAB", "Nuova annotazione · Taccuino")
    .replace("<kbd>TAB</kbd> poi <kbd>C</kbd> Confronta i documenti", "Taccuino → Confronta")
    .replace("[TAB → C]", "Taccuino → Confronta")
    .replace("[TAB]", "Apri il taccuino")
    .replace("<strong>F2 · ", "<strong>Parametri · ");
}
