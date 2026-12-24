import assert from "node:assert/strict";
globalThis.location = { search: "" };
const { Flow } = await import("./src/flow.ts");
const { lengths } = await import("./src/roadData.ts");
const { tuning, defaults } = await import("./src/tuning.ts");
const driver = () => ({ x: 0, vx: 0, speed: 30, distance: 0 });
const dt = 1 / 60;
// A stationary barrier in lane 1 used to stop a car in lane 4.
{
  tuning.trafficDensity = 0;
  const f = new Flow();
  const p = { ...driver(), speed: 21, distance: 500.25 };
  const car = f.spawn(195.17, 3, 1);
  f.spawn(283.04, 0, 1, 0, true);
  car.v = 15;
  for (let i = 0; i < 2400; i++) {
    p.distance += p.speed / 120;
    f.tick(1 / 120, p, p.speed / 120);
    assert(car.v > 0 && car.lane === 3);
  }
  assert(car.v > 15);
  Object.assign(tuning, defaults);
}
function overtake(cancel) {
  const f = new Flow(),
    p = driver();
  f.next = 600;
  p.speed = 18;
  tuning.trafficDensity = 0;
  const follow = f.spawn(39, 1, 2),
    slow = f.spawn(85, 1, 5, 3);
  follow.v = 31;
  follow.pace = 0.96;
  follow.cooldown = 0;
  let indicated = false,
    moved = false,
    braked = false,
    warning = 0;
  for (let i = 0; i < 720; i++) {
    f.tick(dt, p, p.speed * dt);
    if (follow.braking) braked = true;
    if (follow.notice > 0) {
      indicated = true;
      warning += dt;
      assert.equal(follow.x, -3.8);
      if (cancel) {
        p.x = (follow.target - 2) * 3.8;
        p.speed = 44;
      }
    }
    if (follow.progress > 0) {
      assert(indicated);
      moved = true;
    }
    if (cancel && f.cancelled) break;
  }
  if (cancel) assert(f.cancelled && !moved);
  else {
    assert(moved && braked && follow.z > slow.z && f.completed);
    assert(warning >= tuning.indicatorTime - 0.02);
  }
  console.log({
    cancel,
    warning,
    braked,
    completed: f.completed,
    cancelled: f.cancelled,
  });
}
tuning.changeRate = 2;
overtake(false);
overtake(true);
Object.assign(tuning, defaults);
for (const scenario of ["parked", "crawl", "brakes", "rush", "trucks"]) {
  const f = new Flow(),
    p = driver();
  Object.assign(tuning, defaults);
  if (scenario === "rush")
    Object.assign(tuning, {
      trafficDensity: 1.6,
      changeRate: 2,
      aggression: 0.96,
      minSpacing: 13,
    });
  if (scenario === "trucks")
    Object.assign(tuning, { trafficDensity: 1.6, truckProbability: 1 });
  let walls = 0,
    stops = 0,
    peak = 0,
    near = 0,
    minGap = Infinity,
    samples = 0;
  const profiles = new Set();
  for (let i = 0; i < 60 * 600; i++) {
    p.speed =
      scenario === "parked"
        ? 0
        : scenario === "crawl"
          ? 1.5
          : scenario === "brakes"
            ? 28 + 23 * Math.sin(i / 110)
            : 54;
    const ds = dt * p.speed;
    p.distance += ds;
    f.tick(dt, p, ds);
    if (i % 12) continue;
    const live = f.cars.filter((t) => t.id);
    peak = Math.max(peak, live.length);
    for (const t of live) {
      if (!t.barrier) profiles.add(t.profile);
      assert(Number.isFinite(t.v) && t.v >= 0 && Math.abs(t.x) < 7.61);
      if (t.z > 0 && t.z < 180) {
        samples++;
        if (!t.barrier && t.v < 0.1) stops++;
        if (
          new Set(
            live.filter((o) => Math.abs(t.z - o.z) < 11).map((o) => o.lane),
          ).size === 5
        )
          walls++;
      }
    }
    for (const row of f.rows)
      for (let k = 1; k < row.length; k++) {
        const a = row[k - 1],
          b = row[k];
        if (Math.abs(a.x - b.x) > 2.6) continue;
        const gap =
          b.z -
          a.z -
          ((a.barrier ? 0.28 : lengths[a.truck]) +
            (b.barrier ? 0.28 : lengths[b.truck])) /
            2;
        minGap = Math.min(minGap, gap);
        if (gap < 0) near++;
      }
  }
  console.log(scenario, {
    generated: f.serial,
    retired: f.retired,
    changes: f.completed,
    cancel: f.cancelled,
    peak,
    minGap,
    near,
    walls,
    samples,
    stops,
    profiles: profiles.size,
  });
  assert(f.retired > 10 && peak <= 42 && near === 0 && walls / samples < 0.005);
  if (scenario === "parked") assert(!stops);
}
