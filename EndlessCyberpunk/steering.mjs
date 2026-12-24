import assert from "node:assert/strict";
import { generate, direction } from "./src/path.ts";
import { defaults, tuning } from "./src/tuning.ts";
globalThis.location = { search: "" };
const { Race, lengths, widths } = await import("./src/game.ts");
generate(8817);
tuning.trafficDensity = 0;
const neutral = { steer: 0, throttle: 0 };
const scenarios = { straight: 0, wide: 0, tight: 0, up: 0, down: 0 };
for (let s = 0; s < 4000; s += 5) {
  const road = direction(s);
  const bend = Math.abs(direction(s + 28).yaw - road.yaw);
  for (const [name, match] of Object.entries({
    straight: bend < 0.002,
    wide: bend > 0.048 && bend < 0.07,
    tight: bend > 0.154,
    up: road.pitch > 0.08,
    down: road.pitch < -0.08,
  })) {
    if (!match) continue;
    scenarios[name]++;
    const offsets = [];
    for (const a of [0, 0.5, 1]) {
      tuning.steeringAssist = a;
      const g = new Race();
      g.distance = s;
      for (let i = 0; i < 78; i++) {
        g.step(1 / 120, neutral);
        if (a === 0)
          assert(
            Math.abs(direction(g.distance).yaw - g.heading - road.yaw) < 1e-10,
          );
      }
      offsets.push(Math.abs(g.x));
    }
    assert.equal(offsets[2], 0);
    if (name === "tight" || name === "wide")
      assert(offsets[0] > offsets[1] && offsets[1] > 0.01);
  }
}
console.log("segments", scenarios);
assert(Object.values(scenarios).every((n) => n > 0));
for (const a of [0, 0.5, 1]) {
  tuning.steeringAssist = a;
  const xs = [];
  for (const hz of [30, 60, 144]) {
    const g = new Race();
    for (let i = 0; i < hz; i++) {
      const input = { steer: i < hz / 2 ? -1 : 0, throttle: 0 };
      for (let r = 1 / hz; r > 1e-10; r -= 1 / 120)
        g.step(Math.min(1 / 120, r), input);
    }
    xs.push(g.x);
  }
  assert(Math.max(...xs) - Math.min(...xs) < 0.04);
  console.log("assist", a, "30/60/144", xs);
}
tuning.smoothing = 1;
const classic = new Race();
let x = 0,
  vx = 0;
for (let i = 0; i < 960; i++) {
  const steer = [1, 0, -1, 0][Math.floor(i / 60) % 4];
  vx += (steer * 10.4 - vx) * (1 - Math.exp(-11 / 120));
  x += vx / 120;
  classic.step(1 / 120, { steer, throttle: 0 });
  assert(Math.abs(classic.x - x) < 1e-10);
}
console.log("classic trace OK");
for (let truck = 0; truck < 5; truck++) {
  const g = new Race();
  const z = truck ? lengths[truck] / 2 + 2.19 : 4.08;
  Object.assign(g.traffic[0], { truck, x: 0, z: z + 0.45, v: 0 });
  g.step(0.01, neutral);
  assert(!g.dead);
  g.step(0.01, neutral);
  assert(g.dead);
  assert.equal(g.kind, truck ? "truck" : "car");
  const a = new Race();
  Object.assign(a.traffic[0], { truck, x: widths[truck] / 2 + 1.15, z: 0 });
  a.step(0.01, neutral);
  assert(!a.dead);
}
console.log("bounds OK");
Object.assign(tuning, defaults, { trafficDensity: 1.6, truckProbability: 1 });
const g = new Race();
const counts = new Set();
let peak = 0;
for (let i = 0; i < 216000; i++) {
  g.step(1 / 60, { steer: 0, throttle: 1 });
  if (g.dead) {
    g.dead = false;
    g.phase = "drive";
    g.vx = g.steering = 0;
    g.speed = g.impactSpeed;
  }
  if (i % 30 === 0) {
    const groups = new Map();
    for (const t of g.traffic.filter((t) => t.z > 0)) {
      if (!groups.has(t.z)) groups.set(t.z, []);
      groups.get(t.z).push(t.x);
      if (!t.barrier) {
        assert(t.truck > 0);
        counts.add(t.truck);
      }
    }
    for (const row of g.flow.rows)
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
    const z = [...groups.keys()].sort((a, b) => a - b);
    for (let j = 0; j < z.length; j++) {
      const lanes = groups.get(z[j]);
      peak = Math.max(peak, lanes.length);
      assert(lanes.length < 5 && new Set(lanes).size === lanes.length);
      if (j) assert(z[j] > z[j - 1]);
    }
  }
}
assert.equal(counts.size, 4);
console.log("heavy soak", g.distance / 1000, "km, max occupied", peak);
