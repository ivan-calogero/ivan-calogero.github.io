// La TV è l'unica "verità" della partita: i telefoni mandano solo comandi.
import * as D from "./data.js";

const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
};

const players = new Map(); // id del telefono -> giocatore
const pins = [];
const pressing = new Map(); // id -> istante in cui ha premuto sulla valigia
let phase = "lobby";

const code = Array.from(
  { length: 4 },
  () => "ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(Math.random() * 24)],
).join("");

const online = () => [...players.values()].filter((p) => p.online);
const spotNear = (p) =>
  D.SPOTS.find((s) => Math.abs(s.x - p.x) <= D.REACH / 2 + 25);
const needed = (spot) =>
  Math.max(1, Math.min(spot.together, online().length));

const peer = new Peer(D.PEER_PREFIX + code, D.peerOptions());
peer.on("open", () => {
  const url = new URL("phone.html?r=" + code, location.href).href;
  $("code").textContent = code;
  $("join").textContent = url;
  $("join").href = url;
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  $("qr").innerHTML = qr.createSvgTag({ cellSize: 6, margin: 12 });
  $("status").textContent = "In carrozza: fino a 8 passeggeri.";
});
peer.on("error", (e) => {
  $("status").textContent =
    "Connessione non riuscita (" + e.type + "). Ricarica la pagina.";
});
peer.on("disconnected", () => peer.reconnect());

peer.on("connection", (conn) => {
  let id;
  conn.on("data", (msg) => {
    if (msg.t === "join") {
      id = String(msg.id);
      let p = players.get(id);
      if (!p) {
        if (players.size >= D.MAX_PLAYERS) {
          conn.send({ t: "full" });
          return;
        }
        const n = players.size + 1;
        p = {
          id,
          n,
          name: String(msg.name).slice(0, 12) || "Passeggero " + n,
          color: D.COLORS[n - 1],
          x: 420 + ((n * 97) % 760),
          dir: 0,
          seen: null,
          vote: null,
        };
        players.set(id, p);
      }
      p.conn = conn;
      p.online = true;
      p.last = Date.now();
      p.sent = "";
      refresh();
      return;
    }
    const p = players.get(id);
    if (!p || p.conn !== conn) return;
    p.last = Date.now();
    if (!p.online) {
      p.online = true;
      refresh();
    }
    if (msg.t === "dir") p.dir = Math.sign(msg.d) || 0;
    if (msg.t === "act" && phase === "play") examine(p);
    if (msg.t === "pin" && phase === "play") pin(p);
    if (msg.t === "unpin" && phase === "play") {
      const i = pins.findIndex((s) => s.id === msg.id);
      if (i >= 0) pins.splice(i, 1);
      refresh();
    }
    if (msg.t === "vote" && phase === "vote" && D.SUSPECTS[msg.i]) {
      p.vote = msg.i;
      refresh();
      if (online().every((q) => q.vote !== null)) reveal();
    }
  });
});

function reveal_clue(p, spot) {
  p.seen = spot.id;
  p.conn.send({
    t: "clue",
    title: spot.title,
    text: spot.text,
    seconds: D.CLUE_SECONDS,
  });
}

function examine(p) {
  const spot = spotNear(p);
  if (!spot) return;
  if (!spot.together) return reveal_clue(p, spot);
  const now = Date.now();
  pressing.set(p.id, now);
  const together = online().filter(
    (q) => now - (pressing.get(q.id) ?? 0) < 4000 && spotNear(q) === spot,
  );
  if (together.length >= needed(spot)) {
    together.forEach((q) => reveal_clue(q, spot));
    pressing.clear();
  }
}

function pin(p) {
  const spot = D.SPOTS.find((s) => s.id === p.seen);
  if (!spot || pins.includes(spot) || pins.length >= D.MAX_PINS) return;
  pins.push(spot);
  refresh();
}

function reveal() {
  phase = "end";
  const votes = D.SUSPECTS.map(
    (_, i) => [...players.values()].filter((p) => p.vote === i).length,
  );
  const top = Math.max(...votes);
  const solved =
    top > 0 &&
    votes[D.CULPRIT] === top &&
    votes.filter((v) => v === top).length === 1;
  $("verdict").replaceChildren(
    el("h2", solved ? "CASO RISOLTO" : "IL COLPEVOLE È SCESO DAL TRENO"),
    ...D.SUSPECTS.map((s, i) => el("p", `${s}: ${votes[i]}`)),
    el("p", D.SOLUTION, "solution"),
  );
  refresh();
}

$("start").onclick = () => {
  phase = "play";
  refresh();
};
$("vote").onclick = () => {
  phase = "vote";
  refresh();
};
$("again").onclick = () => {
  phase = "lobby";
  pins.length = 0;
  pressing.clear();
  for (const p of players.values()) p.seen = p.vote = null;
  refresh();
};

// Aggiorna lo schermo della TV.
function refresh() {
  $("lobby").hidden = phase !== "lobby";
  $("train").hidden = phase !== "play" && phase !== "vote";
  $("board").hidden = phase === "lobby";
  $("verdict").hidden = phase !== "end";
  $("start").hidden = phase !== "lobby";
  $("start").disabled = online().length === 0;
  $("vote").hidden = phase !== "play";
  $("again").hidden = phase !== "end";
  $("players").replaceChildren(
    ...[...players.values()].map((p) => {
      const li = el("li", `${p.n}. ${p.name}${p.online ? "" : " (assente)"}`);
      li.style.color = p.color;
      return li;
    }),
  );
  $("pincount").textContent = `${pins.length}/${D.MAX_PINS} puntine`;
  $("pins").replaceChildren(
    ...pins.map((s) => el("li", `${s.title} — ${s.text}`)),
  );
  if (phase === "vote") {
    const voted = online().filter((p) => p.vote !== null).length;
    $("status").textContent =
      `Chi è stato? Votate dal telefono (${voted}/${online().length}).`;
  } else if (phase === "play") {
    $("status").textContent =
      "Un senatore morto, la linea tagliata. Raccontatevi quello che vedete.";
  } else if (phase === "end") {
    $("status").textContent = "Il treno arriva a Helena.";
  } else if (players.size) {
    $("status").textContent = "In carrozza: fino a 8 passeggeri.";
  }
}

// Invia a ogni telefono solo ciò che è cambiato per lui.
function sync() {
  for (const p of players.values()) {
    if (!p.online) continue;
    const spot = spotNear(p);
    const state = {
      t: "state",
      phase,
      n: p.n,
      name: p.name,
      color: p.color,
      near: spot?.title ?? null,
      together: spot?.together ? needed(spot) : 0,
      seen: p.seen,
      pins: pins.map((s) => ({ id: s.id, title: s.title })),
      full: pins.length >= D.MAX_PINS,
      suspects: D.SUSPECTS,
      vote: p.vote,
    };
    const json = JSON.stringify(state);
    if (json !== p.sent && p.conn.open) {
      p.sent = json;
      p.conn.send(state);
    }
  }
}

setInterval(() => {
  let changed = false;
  for (const p of players.values())
    if (p.online && Date.now() - p.last > 7000) {
      p.online = false;
      p.dir = 0;
      changed = true;
    }
  if (changed) {
    refresh();
    if (phase === "vote" && online().length && online().every((q) => q.vote !== null))
      reveal();
  }
  sync();
}, 200);

const ctx = $("train").getContext("2d");
function ascii(text, x, y, color, size = 22) {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px ui-monospace, Consolas, monospace`;
  ctx.textAlign = "center";
  text.split("\n").forEach((line, i) => ctx.fillText(line, x, y + i * size));
}

let before = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - before) / 1000);
  before = now;
  if (phase === "play")
    for (const p of players.values())
      p.x = Math.max(45, Math.min(1555, p.x + p.dir * 210 * dt));

  ctx.clearRect(0, 0, 1600, 520);
  for (let i = 0; i < 90; i++) {
    const x = (i * 181 + now / (30 + (i % 5) * 8)) % 1600;
    const y = (i * 97 + now / (18 + (i % 3) * 6)) % 520;
    ascii(i % 4 ? "." : "*", x, y, "#ffffff44", 16);
  }
  for (const w of D.WAGONS) {
    ctx.strokeStyle = "#8a8f98";
    ctx.lineWidth = 3;
    ctx.strokeRect(w.x, 90, 510, 340);
    ascii(w.name, w.x + 255, 72, "#d8d4c8", 24);
    ascii("(@@)          (@@)", w.x + 255, 462, "#8a8f98", 30);
    for (let k = 0; k < 4; k++)
      ascii("┌──┐\n│▒▒│\n└──┘", w.x + 75 + k * 120, 135, "#4a5568", 20);
  }
  ascii("═".repeat(120), 800, 495, "#4a5568", 22);

  for (const s of D.SPOTS) {
    ascii(s.art, s.x, 360, "#e9d8a6", 22);
    if (s.together && phase === "play") {
      const t = Date.now();
      const count = online().filter(
        (q) => t - (pressing.get(q.id) ?? 0) < 4000 && spotNear(q) === s,
      ).length;
      ascii(`SERVONO ${count}/${needed(s)}`, s.x, 335, "#ffd166", 18);
    }
  }
  [...players.values()].forEach((p, i) => {
    if (!p.online) return;
    // Sagome affiancate, così restano leggibili anche davanti allo stesso oggetto.
    const x = p.x + (i - (players.size - 1) / 2) * 44;
    ascii(`(${p.n})\n/|\\\n/ \\`, x, 250, p.color);
    ascii(p.name, x, 224 - (i % 3) * 20, p.color, 16);
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
refresh();
