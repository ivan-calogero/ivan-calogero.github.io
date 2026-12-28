import { PEER_PREFIX, peerOptions } from "./data.js";

const $ = (id) => document.getElementById(id);
let peer, conn, room, name, countdown, retry;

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

function receive(msg) {
  if (msg.t === "full") {
    say("Il treno è pieno.");
    clearTimeout(retry);
    return peer.destroy();
  }
  if (msg.t === "clue") return showClue(msg);
  if (msg.t !== "state") return;
  $("join").hidden = true;
  $("pad").hidden = msg.phase !== "play";
  $("ballot").hidden = msg.phase !== "vote";
  document.body.style.setProperty("--me", msg.color);
  say(
    {
      lobby: `Sei il passeggero ${msg.n}. Guarda la TV.`,
      play: `Passeggero ${msg.n} · ${msg.name}`,
      vote: "Chi ha ucciso il senatore?",
      end: "Guarda la TV.",
    }[msg.phase],
  );
  if (msg.phase !== "play" && $("clue").open) closeClue();
  $("near").textContent = msg.near
    ? msg.near + (msg.together > 1 ? ` · premete in ${msg.together}` : "")
    : "Cammina fino a un oggetto.";
  $("act").disabled = !msg.near;
  $("pin").disabled =
    !msg.seen || msg.full || msg.pins.some((p) => p.id === msg.seen);
  $("pins").replaceChildren(
    ...msg.pins.map((p) => {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.textContent = "✕ " + p.title;
      button.onclick = () => send({ t: "unpin", id: p.id });
      li.append(button);
      return li;
    }),
  );
  $("ballot").replaceChildren(
    ...msg.suspects.map((s, i) => {
      const button = document.createElement("button");
      button.textContent = s;
      button.className = msg.vote === i ? "chosen" : "";
      button.onclick = () => send({ t: "vote", i });
      return button;
    }),
  );
}

function closeClue() {
  clearInterval(countdown);
  $("clue").close();
}

function showClue({ title, text, seconds }) {
  clearInterval(countdown);
  $("title").textContent = title;
  $("text").textContent = text;
  $("timer").textContent = `Sparisce tra ${seconds} s`;
  if (!$("clue").open) $("clue").showModal();
  countdown = setInterval(() => {
    if (--seconds <= 0) return closeClue();
    $("timer").textContent = `Sparisce tra ${seconds} s`;
  }, 1000);
  navigator.vibrate?.(60);
}
$("clue").onclick = closeClue;

// Frecce: si cammina finché si tiene premuto.
for (const [key, d] of [
  ["left", -1],
  ["right", 1],
]) {
  const button = $(key);
  button.onpointerdown = (e) => {
    button.setPointerCapture(e.pointerId);
    send({ t: "dir", d });
  };
  button.onpointerup = button.onpointercancel = () => send({ t: "dir", d: 0 });
  button.oncontextmenu = (e) => e.preventDefault();
}
$("act").onclick = () => send({ t: "act" });
$("pin").onclick = () => send({ t: "pin" });

setInterval(() => send({ t: "ping" }), 2000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) send({ t: "dir", d: 0 });
  else if (room && !conn?.open) connect();
});
