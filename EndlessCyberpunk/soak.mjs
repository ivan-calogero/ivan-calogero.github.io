import assert from "node:assert/strict";
globalThis.location = { search: "" };
const { Race, lengths } = await import("./src/game.ts");
const game = new Race();
let collisions = 0,
  peak = 0,
  barriers = 0;
for (let i = 0; i < 216000; i++) {
  game.step(1 / 60, {
    steer: Math.sin(i * 0.012),
    throttle: Math.sign(Math.sin(i * 0.00082)),
  });
  if (game.dead) {
    collisions++;
    game.dead = false;
    game.phase = "drive";
    game.speed = game.impactSpeed;
    game.contact = 0;
  }
  if (i % 60 === 0) {
    const visible = game.traffic.filter((t) => t.z > 0);
    const positions = [...new Set(visible.map((t) => t.z))].sort(
      (a, b) => a - b,
    );
    // Adjacent lanes can now pass each other. Check the actual lane gaps.
    for (const row of game.flow.rows)
      for (let k = 1; k < row.length; k++) {
        const a = row[k - 1],
          b = row[k];
        if (Math.abs(a.x - b.x) < 2.6)
          assert(
            b.z - a.z >
              ((a.barrier ? 0.28 : lengths[a.truck]) +
                (b.barrier ? 0.28 : lengths[b.truck])) *
                0.5,
          );
      }
    for (const z of positions)
      assert(visible.filter((t) => t.z === z).length < 5);
    assert(Math.abs(game.x) <= 8.49);
    assert.equal(game.traffic.length, 42);
    peak = Math.max(peak, visible.length);
    if (visible.some((t) => t.barrier)) barriers++;
  }
}
console.log({
  km: game.distance / 1000,
  peak,
  barrierSamples: barriers,
  collisionSteps: collisions,
  bonus: game.bonus,
});
assert(collisions > 0 && barriers > 0 && game.bonus > 0);
