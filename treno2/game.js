// Regole della partita, senza grafica né rete.
import * as D from "./data.js";

const COOP_MS = 5000;
const RETRY_MS = 3000;
// La camera è ruotata: "su" sul joystick deve andare su sullo schermo.
const SIN = Math.sin(D.AZIMUTH);
const COS = Math.cos(D.AZIMUTH);

export const createGame = () => ({
  solved: new Set(), // id degli oggetti sbloccati o porte aperte
  keys: new Set(),
  doors: new Set(),
  pressing: new Map(), // id giocatore -> { spot, at }
});

const walkable = (game, x, z) =>
  D.AREAS.some(
    ({ box: [x1, x2, z1, z2], door }) =>
      x >= x1 && x <= x2 && z >= z1 && z <= z2 && (!door || game.doors.has(door)),
  );

// p.dx e p.dy sono le direzioni del joystick (dy positivo = in basso).
export function move(game, p, dt) {
  if (!p.dx && !p.dy) return;
  const x = p.x + (p.dx * COS + p.dy * SIN) * D.SPEED * dt;
  const z = p.z + (p.dy * COS - p.dx * SIN) * D.SPEED * dt;
  if (walkable(game, x, p.z)) p.x = x;
  if (walkable(game, p.x, z)) p.z = z;
}

// Le porte già aperte spariscono; le leve spariscono con la cabina aperta.
const gone = (game, s) =>
  (s.opens && game.doors.has(s.opens)) ||
  (s.lock?.pair && game.doors.has(s.lock.pair));

export function spotNear(game, p) {
  let best = null;
  let distance = D.REACH;
  for (const s of D.SPOTS) {
    const d = Math.hypot(s.x - p.x, s.z - p.z);
    if (d <= distance && !gone(game, s)) [best, distance] = [s, d];
  }
  return best;
}

export const needed = (spot, online) =>
  Math.max(1, Math.min(spot.together ?? 1, online));

export const gathered = (game, spot, players, now) =>
  players.filter((q) => {
    const press = game.pressing.get(q.id);
    return (
      press?.spot === spot.id &&
      now - press.at < COOP_MS &&
      spotNear(game, q) === spot
    );
  });

function open(game, spot) {
  game.solved.add(spot.id);
  if (spot.gives) game.keys.add(spot.gives);
  if (spot.opens) game.doors.add(spot.opens);
}

const locked = (game, spot) => spot.lock && !game.solved.has(spot.id);

/*
 * Restituisce cosa mostrare: { to: [giocatori], spot, locked, digits, note, news }.
 * players: i giocatori collegati.
 */
export function examine(game, p, players, now) {
  const spot = spotNear(game, p);
  if (!spot) return null;
  const alone = { to: [p], spot };
  if (spot.lock?.pair) {
    if (!game.keys.has(spot.lock.need)) return { ...alone, locked: true };
    // La chiave include la leva: chi gioca da solo non sovrascrive la prima tirata.
    game.pressing.set(`${p.id}:${spot.id}`, { spot: spot.id, at: now, player: p.id });
    const other = D.SPOTS.find((s) => s !== spot && s.lock?.pair === spot.lock.pair);
    // Da soli si ha il tempo di correre da una leva all'altra.
    const window = players.length > 1 ? COOP_MS : 60000;
    const pulled = [...game.pressing.values()].some(
      (press) => press.spot === other.id && now - press.at < window &&
        (players.length === 1 || (press.player !== p.id && players.some(q => q.id === press.player))),
    );
    if (!pulled)
      return { ...alone, note: "Hai tirato la leva. Ora serve anche l'altra, subito!" };
    open(game, spot);
    open(game, other);
    game.doors.add(spot.lock.pair);
    for (const key of game.pressing.keys())
      if (key.endsWith(":" + spot.id) || key.endsWith(":" + other.id)) game.pressing.delete(key);
    return { ...alone, note: "CLANG. La cabina segnali è aperta!", news: "La cabina segnali è aperta." };
  }
  if (spot.together && !game.solved.has(spot.id)) {
    game.pressing.set(p.id, { spot: spot.id, at: now });
    const team = gathered(game, spot, players, now);
    if (team.length < needed(spot, players.length)) return { ...alone, waiting: true };
    for (const q of team) game.pressing.delete(q.id);
    open(game, spot);
    return { ...alone, news: "Oggetto spostato. Ora potete esaminarlo singolarmente." };
  }
  if (locked(game, spot)) {
    if (spot.lock.code)
      return { ...alone, locked: true, digits: spot.lock.code.length };
    if (!game.keys.has(spot.lock.need)) return { ...alone, locked: true };
    open(game, spot);
    return { ...alone, news: `${p.name}: ${spot.title.toLowerCase()} si apre.` };
  }
  const isNew = spot.gives && !game.solved.has(spot.id);
  open(game, spot);
  return { ...alone, news: isNew ? `${p.name} ha trovato: ${spot.gives}.` : undefined };
}

export function tryCode(game, p, id, code, now) {
  const spot = spotNear(game, p);
  if (!spot || spot.id !== id || !spot.lock?.code || !locked(game, spot))
    return null;
  if (now < (p.retryAt ?? 0)) return { wrong: "Aspetta un attimo e riprova." };
  if (code !== spot.lock.code) {
    p.retryAt = now + RETRY_MS;
    return { wrong: "La serratura non cede." };
  }
  open(game, spot);
  return { to: [p], spot, news: `${p.name} ha risolto: ${spot.title.toLowerCase()}!` };
}

export const thought = (game) =>
  D.THOUGHTS.find((t) => !game.solved.has(t.done) && !game.doors.has(t.done))?.text ??
  D.LAST_THOUGHT;
