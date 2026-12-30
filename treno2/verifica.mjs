import assert from "node:assert/strict";
import * as D from "./data.js";
import * as G from "./game.js";

// Esplora la mappa con passi reali del joystick di 20 cm.
// Per ogni indizio conserva una posizione in cui Esamina lo seleziona.
function explore(game) {
  const found = new Map();
  const seen = new Set();
  const queue = [[10, -8]];
  const c = Math.cos(D.AZIMUTH), s = Math.sin(D.AZIMUTH);
  for (const [i, j] of queue) {
    const key = i + "," + j;
    if (seen.has(key)) continue;
    seen.add(key);
    const x = i / 5, z = j / 5;
    const spot = G.spotNear(game, { x, z });
    if (spot) found.set(spot.id, { x, z });
    for (const [u, v] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const p = { x, z, dx: u*c - v*s, dy: u*s + v*c };
      G.move(game, p, 0.2 / D.SPEED);
      if (Math.round(p.x * 5) === i + u && Math.round(p.z * 5) === j + v)
        queue.push([i + u, j + v]);
    }
  }
  return found;
}

for (const count of [1, 2, 3, 8]) {
  const game = G.createGame();
  const team = Array.from({ length: count }, (_, n) => ({ id: String(n), name: "Agente " + n }));
  const first = team[0];
  let locations = explore(game);
  const discovered = new Set(locations.keys());
  function visit(id, player = first) {
    assert.ok(locations.has(id), id);
    Object.assign(player, locations.get(id));
    return player;
  }
  function update() {
    locations = explore(game);
    for (const id of locations.keys()) discovered.add(id);
  }
  function act(id, player = first, time = 0) {
    return G.examine(game, visit(id, player), team, time);
  }
  function unlock(id, code) {
    assert.equal(act(id).digits, code.length);
    assert.ok(G.tryCode(game, first, id, code, 5000)?.spot);
  }
  for (const id of ["telegrafo", "baule", "registro", "cassaforte"])
    assert.ok(!locations.has(id), id);
  assert.ok(act("portabiglietti").locked);
  assert.ok(act("armadietto").locked);
  act("neve");
  assert.ok(!act("armadietto").locked);
  unlock("valigia", "418");
  act("portabiglietti");
  update();
  unlock("cassaforte", "5062");
  assert.ok(act("leva-ovest").locked);
  unlock("lucchetto", "2337");
  update();
  for (const id of ["baule", "carrello"]) {
    const spot = D.SPOTS.find(s => s.id === id);
    const n = G.needed(spot, count);
    for (const [i, p] of team.slice(0, n).entries()) {
      const result = act(id, p);
      assert.deepEqual(result.to, [p]);
      assert.equal(Boolean(result.waiting), i < n - 1);
    }
    assert.ok(game.solved.has(id));
  }
  act("leva-ovest", first, 1000);
  act("leva-est", team.at(-1), count === 1 ? 62000 : 7000);
  assert.ok(!game.doors.has("cabina"));
  act("leva-ovest", first, count === 1 ? 80000 : 8000);
  assert.ok(game.doors.has("cabina"));
  update();
  for (const spot of D.SPOTS) assert.ok(discovered.has(spot.id), spot.id);
  assert.equal(act("telegrafo").spot.id, "telegrafo");
  console.log(count, "giocatori,", discovered.size, "punti raggiungibili, percorso completo");
}
