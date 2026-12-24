import assert from "node:assert/strict";
import { PerspectiveCamera } from "three";
import { generate, position, origin } from "./src/path.ts";
import { Chase, rig } from "./src/chase.ts";
globalThis.location = { search: "" };
const { Race } = await import("./src/game.ts");
generate(8817);
const key = position(64000);
generate(487);
assert(position(64000).distanceTo(key) > 10);
generate(8817);
assert(position(64000).equals(key));
let maxError = 0,
  maxYaw = 0,
  maxPitch = 0;
for (let d = 0; d <= 131072; d += 2) {
  const a = position(d),
    b = position(d + 2);
  maxError = Math.max(maxError, Math.abs(a.distanceTo(b) - 2));
  if (d % 64 === 0) {
    for (const x of [-10, 0, 10]) {
      const left = position(d - 0.001, x),
        right = position(d + 0.001, x);
      assert(left.distanceTo(right) < 0.0022);
      const mid = position(d, x);
      assert(mid.clone().sub(left).distanceTo(right.clone().sub(mid)) < 1e-7);
      assert(Math.abs(position(d, x).distanceTo(a) - Math.abs(x)) < 1e-8);
    }
  }
}
assert(maxError < 0.00001);
console.log("distance error per 2m", maxError);
for (const hz of [30, 60, 144]) {
  const camera = new PerspectiveCamera(60, 16 / 9, 0.32, 780);
  const rigState = new Chase(),
    game = new Race();
  let maxScreen = 0;
  for (let i = 0; i < hz * 80; i++) {
    const t = i / hz;
    game.distance = t * 83;
    game.x = 6.4 * Math.sin(t * 1.6);
    game.speed = 83;
    position(game.distance, 0, 0, origin);
    const y = rigState.heading,
      p = rigState.pitch;
    rigState.update(camera, game, 1 / hz, false);
    if (i % 30 === 0) {
      const before = camera.position.clone();
      rigState.update(camera, game, 0, false);
      assert(before.equals(camera.position) && Number.isFinite(camera.fov));
    }
    camera.updateMatrixWorld();
    if (i) {
      maxYaw = Math.max(maxYaw, Math.abs(y - rigState.heading) * hz);
      maxPitch = Math.max(maxPitch, Math.abs(p - rigState.pitch) * hz);
    }
    assert.equal(camera.rotation.z, 0);
    for (const x of [-1.12, 1.12]) {
      const point = position(game.distance - 2.2, game.x + x, 0.55)
        .sub(origin)
        .project(camera);
      maxScreen = Math.max(maxScreen, Math.abs(point.x));
    }
  }
  console.log({ hz, maxYaw, maxPitch, maxScreen });
  assert(
    maxYaw <= rig.maxYaw + 1e-6 &&
      maxPitch <= rig.maxPitch + 1e-6 &&
      maxScreen < 1,
  );
}
for (const side of [-1, 1]) {
  const game = new Race();
  game.x = 8.45 * side;
  game.vx = 9 * side;
  game.step(1 / 120, { steer: side, throttle: 0 });
  assert(game.contact > 0 && !game.dead && game.vx * side < 0);
}
