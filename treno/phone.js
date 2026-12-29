import { PEER_PREFIX, peerOptions } from "./data.js";

const $ = (id) => document.getElementById(id);
let peer, conn, room, name, countdown, retry, lockId;

let id = sessionStorage.getItem("treno-id");
if (!id) {
  id = Math.random().toString(36).slice(2, 10);
  sessionStorage.setItem("treno-id", id);
}

$("room").value = new URLSearchParams(location.search).get("r") ?? "";
$("name").value = localStorage.getItem("treno-name") ?? "";

const send = (msg) => conn?.open && conn.send(msg);
const say = (text) => ($("status").textContent = text);

function connect() {
  clearTimeout(retry);
  peer?.destroy();
  say("Salgo in carrozza…");
  peer = new Peer(peerOptions());
  const again = () => {
    say("Collegamento perso, riprovo…");
    clearTimeout(retry);
    retry = setTimeout(connect, 2500);
  };
  peer.on("error", again);
  peer.on("open", () => {
    conn = peer.connect(PEER_PREFIX + room, { reliable: true });
    conn.on("open", () => send({ t: "join", id, name }));
    conn.on("data", receive);
    conn.on("close", again);
  });
}

$("join").onsubmit = (e) => {
  e.preventDefault();
  room = $("room").value.trim().toUpperCase();
  name = $("name").value.trim();
  if (room.length !== 4) return say("Il codice è di 4 lettere.");
  localStorage.setItem("treno-name", name);
  navigator.wakeLock?.request("screen").catch(() => {});
  connect();
};

function button(text, chosen, onclick) {
  const b = document.createElement("button");
  b.textContent = text;
  b.className = chosen ? "chosen" : "";
  b.onclick = onclick;
  return b;
}

function receive(msg) {
  if (msg.t === "full") {
    say("Il treno è pieno.");
    clearTimeout(retry);
    return peer.destroy();
  }
  if (msg.t === "clue") return showClue(msg);
  if (msg.t === "wrong") {
    $("wrong").textContent = msg.text;
    $("digits").value = "";
    return navigator.vibrate?.([80, 60, 80]);
  }
  if (msg.t !== "state") return;
  $("join").hidden = true;
  $("pad").hidden = msg.phase !== "play";
  $("ballot").hidden = msg.phase !== "vote";
  document.body.style.setProperty("--me", msg.color);
  say(
    {
      lobby: `Sei il passeggero ${msg.n}. Guarda la TV.`,
      intro: "Guarda la TV.",
      play: `Passeggero ${msg.n} · ${msg.name}`,
      vote: "Rispondi a entrambe le domande.",
      end: "Guarda la TV.",
    }[msg.phase],
  );
  if (msg.phase !== "play") {
    stop();
    if ($("clue").open) closeClue();
  }
  $("near").textContent = msg.near
    ? msg.near + (msg.together > 1 ? ` · premete in ${msg.together}` : "")
    : "Cammina fino a un oggetto.";
  $("act").disabled = !msg.near;
  $("pin").disabled =
    !msg.seen || msg.full || msg.pins.some((p) => p.id === msg.seen);
  $("pins").replaceChildren(
    ...msg.pins.map((p) => {
      const li = document.createElement("li");
      li.append(button("✕ " + p.title, false, () => send({ t: "unpin", id: p.id })));
      return li;
    }),
  );
  const question = (title, kind, options) => {
    const heading = document.createElement("h2");
    heading.textContent = title;
    return [
      heading,
      ...options.map((text, i) =>
        button(text, msg.vote[kind] === i, () => send({ t: "vote", kind, i })),
      ),
    ];
  };
  $("ballot").replaceChildren(
    ...question("Chi ha ucciso?", "who", msg.suspects),
    ...question("Cosa lo smentisce?", "proof", msg.proofs),
  );
}

function closeClue() {
  clearInterval(countdown);
  $("clue").close();
}

function showClue({ id, title, text, digits, seconds }) {
  clearInterval(countdown);
  stop();
  lockId = id;
  $("title").textContent = title;
  $("text").textContent = text;
  $("lock").hidden = !digits;
  $("digits").value = "";
  $("digits").maxLength = digits;
  $("digits").placeholder = "•".repeat(digits);
  $("wrong").textContent = "";
  const tick = () => ($("timer").textContent = `Sparisce tra ${seconds} s`);
  $("timer").textContent = "";
  if (seconds) {
    tick();
    countdown = setInterval(() => {
      if (--seconds <= 0) return closeClue();
      tick();
    }, 1000);
  }
  if (!$("clue").open) $("clue").showModal();
  navigator.vibrate?.(60);
}
$("close").onclick = closeClue;
$("lock").onsubmit = (e) => {
  e.preventDefault();
  send({ t: "code", id: lockId, code: $("digits").value });
};

// Joystick: si cammina finché il dito resta sul cerchio.
let held = null;
let last = "0,0";
function steer(x, y) {
  $("knob").style.transform = `translate(${x * 55}px, ${y * 55}px)`;
  const msg = { t: "move", x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  if (`${msg.x},${msg.y}` !== last) {
    last = `${msg.x},${msg.y}`;
    send(msg);
  }
}
function stop() {
  held = null;
  steer(0, 0);
}
function drag(e) {
  if (e.pointerId !== held) return;
  const box = $("stick").getBoundingClientRect();
  let x = (e.clientX - box.x - box.width / 2) / (box.width / 3);
  let y = (e.clientY - box.y - box.height / 2) / (box.height / 3);
  const length = Math.hypot(x, y);
  if (length < 0.25) return steer(0, 0);
  steer(x / length, y / length);
}
$("stick").onpointerdown = (e) => {
  held = e.pointerId;
  $("stick").setPointerCapture(e.pointerId);
  drag(e);
};
$("stick").onpointermove = drag;
$("stick").onpointerup = $("stick").onpointercancel = stop;
$("stick").oncontextmenu = (e) => e.preventDefault();

$("act").onclick = () => send({ t: "act" });
$("pin").onclick = () => send({ t: "pin" });

setInterval(() => send({ t: "ping" }), 2000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
  else if (room && !conn?.open) connect();
});
