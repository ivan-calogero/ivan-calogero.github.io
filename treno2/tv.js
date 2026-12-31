import { PEER_PREFIX, peerOptions } from "./network.js";
// La TV è l'unica "verità" della partita: i telefoni mandano solo comandi.
import * as D from "./data.js";
import * as G from "./game.js";
import { draw } from "./scene.js";
import { startMusic } from "./music.js";
import { playIntro } from "./intro.js";

const $ = (id) => document.getElementById(id);
const display = $("display");
const view = {};
for (const input of display.querySelectorAll("input")) {
  const key = "treno2-view-" + input.name;
  try {
    input.checked = localStorage.getItem(key) !== "off";
  } catch { /* Il browser può bloccare la memoria locale. */ }
  view[input.name] = input.checked;
  input.onchange = () => {
    view[input.name] = input.checked;
    try {
      localStorage.setItem(key, input.checked ? "on" : "off");
    } catch { /* L'impostazione resta valida per questa sessione. */ }
  };
}
addEventListener("keydown", e => {
  if (e.key !== "F2") return;
  e.preventDefault();
  if (e.repeat) return;
  if (display.open) display.close();
  else display.showModal();
});
startMusic($("music"));
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
};

const players = new Map(); // id del telefono -> giocatore
let game = G.createGame();
let phase = "lobby";
let deadline = 0;
let newsTimer;

const code = Array.from(
  { length: 4 },
  () => "ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(Math.random() * 24)],
).join("");

const online = () => [...players.values()].filter((p) => p.online);
const spawn = (p) => {
  p.x = [2, -3, 7, -8, 12, -13, 17, 22][p.n - 1];
  p.z = -1.6;
};

const peer = new Peer(PEER_PREFIX + code, peerOptions());
peer.on("open", () => {
  const url = new URL("phone.html?r=" + code, location.href).href;
  $("code").textContent = code;
  $("join").textContent = url;
  $("join").href = url;
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  $("qr").innerHTML = qr.createSvgTag({ cellSize: 6, margin: 12 });
  $("hello").textContent = "Inquadrate il QR. Da 1 a 8 investigatori.";
});
peer.on("error", (e) => {
  $("hello").textContent =
    "Connessione non riuscita (" + e.type + "). Ricarica la pagina.";
});
peer.on("disconnected", () => peer.reconnect());

peer.on("connection", (conn) => {
  let id;
  conn.on("close", () => {
    const p = players.get(id);
    if (!p || p.conn !== conn) return;
    p.online = false;
    p.dx = p.dy = 0;
    refresh();
    if (phase === "vote") checkVotes();
  });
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
          name: String(msg.name).slice(0, 12) || "Agente " + n,
          color: D.COLORS[n - 1],
          dx: 0,
          dy: 0,
          notes: new Map(),
          vote: {},
        };
        spawn(p);
        players.set(id, p);
      }
      p.dx = p.dy = 0;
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
    if (msg.t === "move") {
      const x = Number(msg.x) || 0;
      const y = Number(msg.y) || 0;
      const length = Math.max(1, Math.hypot(x, y));
      p.dx = x / length;
      p.dy = y / length;
    }
    if (phase === "play") {
      if (msg.t === "act") show(G.examine(game, p, online(), Date.now()));
      if (msg.t === "code") {
        const result = G.tryCode(game, p, msg.id, String(msg.code), Date.now());
        if (!result) conn.send({ t: "wrong", text: "Sei troppo lontano dalla serratura." });
        else if (result.wrong) conn.send({ t: "wrong", text: result.wrong });
        else show(result);
      }
    }
    if (msg.t === "vote" && phase === "vote") {
      if (msg.kind === "who" && D.SUSPECTS[msg.i]) p.vote.who = msg.i;
      if (msg.kind === "proof" && D.PROOFS[msg.i]) p.vote.proof = msg.i;
      refresh();
      checkVotes();
    }
  });
});

// Manda ai telefoni il risultato di un esame e aggiorna la TV.
function show(result) {
  if (!result) return;
  const { to, spot, locked, digits, note, news } = result;
  if (result.waiting) {
    to[0].conn.send({ t: "wait" });
    return;
  }
  const text = note ?? (locked ? spot.hint : spot.text);
  for (const p of to) {
    if (!locked && !note && spot.note) p.notes.set(spot.id, spot.note);
    p.conn.send({
      t: "clue",
      id: spot.id,
      title: spot.title,
      text,
      digits: digits ?? 0,
      seconds: digits ? 0 : D.CLUE_SECONDS,
    });
  }
  if (news) announce(news);
  refresh();
}

function announce(text) {
  clearTimeout(newsTimer);
  $("news").textContent = text;
  $("news").hidden = false;
  newsTimer = setTimeout(() => ($("news").hidden = true), 6000);
}

const voted = () =>
  online().filter((p) => p.vote.who !== undefined && p.vote.proof !== undefined);

function checkVotes() {
  if (online().length && voted().length === online().length) reveal();
}

// Vince l'opzione con più voti; il pareggio non vale.
function winner(options, kind) {
  const counts = options.map(
    (_, i) => voted().filter((p) => p.vote[kind] === i).length,
  );
  const top = Math.max(...counts);
  const first = counts.indexOf(top);
  return {
    counts,
    index: top > 0 && counts.lastIndexOf(top) === first ? first : -1,
  };
}

function reveal() {
  phase = "end";
  const who = winner(D.SUSPECTS, "who");
  const proof = winner(D.PROOFS, "proof");
  const title =
    who.index !== D.CULPRIT
      ? "IL CASO RESTA APERTO"
      : proof.index !== D.PROOF
        ? "NERI SE LA CAVA: MANCA LA PROVA"
        : "CASO RISOLTO";
  $("verdict").replaceChildren(
    el("h2", title),
    ...D.SUSPECTS.map((s, i) => el("p", `${s}: ${who.counts[i]}`)),
    el("p", D.SOLUTION, "solution"),
  );
  refresh();
}

let skipIntro;
// Il tempo della partita parte solo a introduzione finita.
function begin() {
  phase = "play";
  $("clock").textContent = D.MINUTES + ":00";
  deadline = Date.now() + D.MINUTES * 60000;
  refresh();
}
$("start").onclick = () => {
  phase = "intro";
  refresh();
  skipIntro = playIntro($("story"), D.INTRO, begin);
};
$("skip").onclick = () => skipIntro();
addEventListener("keydown", (e) => {
  if (display.open || phase !== "intro" || e.repeat) return;
  if (["Space", "Enter", "Escape"].includes(e.code)) {
    e.preventDefault();
    skipIntro();
  }
});
$("vote").onclick = () => {
  phase = "vote";
  refresh();
};
$("again").onclick = () => {
  phase = "lobby";
  game = G.createGame();
  for (const p of players.values()) {
    p.notes.clear();
    p.dx = p.dy = 0;
    p.retryAt = 0;
    p.vote = {};
    spawn(p);
  }
  $("news").hidden = true;
  refresh();
};

// Aggiorna i pannelli della TV.
function refresh() {
  document.body.dataset.phase = phase;
  const dark = phase === "lobby" || phase === "intro";
  document.body.classList.toggle("dark", dark);
  $("lobby").hidden = phase !== "lobby";
  $("intro").hidden = $("skip").hidden = phase !== "intro";
  $("hud").hidden = dark;
  $("thought").hidden = phase !== "play" && phase !== "vote";
  $("verdict").hidden = phase !== "end";
  $("start").hidden = phase !== "lobby";
  $("start").disabled = online().length === 0;
  $("vote").hidden = phase !== "play";
  $("again").hidden = phase !== "end";
  const names = () =>
    [...players.values()].map((p) => {
      const li = el("li", `${p.n}. ${p.name}${p.online ? "" : " (assente)"}`);
      li.style.color = p.color;
      return li;
    });
  $("players").replaceChildren(...names());

  $("keys").replaceChildren(...[...game.keys].map((k) => el("li", "⚿ " + k)));
  $("thought").textContent =
    phase === "vote"
      ? `Chi è stato, e con quale prova lo inchiodate? (${voted().length}/${online().length})`
      : G.thought(game);
}

// Invia a ogni telefono solo ciò che è cambiato per lui.
function sync() {
  for (const p of players.values()) {
    if (!p.online) continue;
    const spot = G.spotNear(game, p);
    const state = {
      t: "state",
      phase,
      n: p.n,
      name: p.name,
      color: p.color,
      near: spot?.title ?? null,
      together: spot?.together && !game.solved.has(spot.id) ? G.needed(spot, online().length) : 0,
      notes: [...p.notes.values()],
      suspects: phase === "vote" ? D.SUSPECTS : [],
      proofs: phase === "vote" ? D.PROOFS : [],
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
      p.dx = p.dy = 0;
      changed = true;
    }
  if (changed) {
    refresh();
    if (phase === "vote") checkVotes();
  }
  if (phase === "play" || phase === "vote") {
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    $("clock").textContent =
      `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    if (!left && phase === "play") {
      phase = "vote";
      announce("Linea riaperta. Il commissario attende la vostra accusa.");
      refresh();
    }
  }
  sync();
}, 200);

let before = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - before) / 1000);
  before = now;
  if (phase === "play")
    for (const p of players.values()) if (p.online) G.move(game, p, dt);
  const waiting = [];
  for (const spot of D.SPOTS)
    if (spot.together && phase === "play" && !game.solved.has(spot.id)) {
      const count = G.gathered(game, spot, online(), Date.now()).length;
      if (count)
        waiting.push({ spot, text: `SERVONO ${count}/${G.needed(spot, online().length)}` });
    }
  if (phase !== "lobby" && phase !== "intro")
    draw(game, [...players.values()], waiting, now, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
refresh();
