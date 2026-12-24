import { tuning as cfg } from "./tuning.ts";
import { lanes, lengths, random, seed } from "./roadData.ts";

export const profiles = [
  // cruise fraction, acceleration, braking, time headway, passing propensity
  {
    name: "Prudente",
    pace: 0.25,
    accel: 2,
    brake: 4.6,
    headway: 1.55,
    pass: 0.26,
  },
  {
    name: "Normale",
    pace: 0.5,
    accel: 2.9,
    brake: 5.5,
    headway: 1.12,
    pass: 0.55,
  },
  {
    name: "Sportivo",
    pace: 0.8,
    accel: 4.2,
    brake: 6.4,
    headway: 0.91,
    pass: 0.88,
  },
  {
    name: "Indeciso",
    pace: 0.38,
    accel: 2.1,
    brake: 4.8,
    headway: 1.38,
    pass: 0.31,
  },
  {
    name: "Spericolato",
    pace: 0.93,
    accel: 5,
    brake: 7,
    headway: 0.78,
    pass: 0.97,
  },
  {
    name: "Pesante",
    pace: 0.18,
    accel: 1.6,
    brake: 4.1,
    headway: 1.55,
    pass: 0.15,
  },
];
export function slot() {
  return {
    id: 0,
    x: 0,
    z: -1000,
    v: 0,
    truck: 0,
    variant: 0,
    passed: false,
    barrier: false,
    lane: 0,
    target: -1,
    profile: 1,
    pace: 0.5,
    desired: 0,
    acceleration: 0,
    safety: 0,
    propensity: 0,
    signal: 0,
    blink: false,
    notice: 0,
    progress: 0,
    duration: 0,
    cooldown: 0,
    turn: 0,
    braking: 0,
    fromRear: false,
  };
}
export type Agent = ReturnType<typeof slot>;
type Player = { speed: number; x: number; vx: number; distance: number };
const half = (t: Agent) => (t.barrier ? 0.14 : lengths[t.truck] * 0.5);
const nearestLane = (x: number) =>
  Math.max(0, Math.min(4, Math.round(2 + x / 3.8)));
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const reserve = (t: Agent) => t.target >= 0;
const active = (t: Agent) => t.id !== 0;
export class Flow {
  cars = Array.from({ length: 42 }, slot);
  rows = lanes.map(() => [] as Agent[]);
  rand = random(seed ^ 37411);
  next = 74;
  rearTime = 1.5;
  clock = 0;
  serial = 0;
  retired = 0;
  starts = 0;
  cancelled = 0;
  completed = 0;
  groupLeft = 0;
  groupFactor = 1;

  // A station change is independent of the player's progress. z is a
  // floating-origin coordinate. Only the change of origin is subtracted.
  private index() {
    for (const row of this.rows) row.length = 0;
    for (const t of this.cars)
      if (active(t)) {
        this.rows[t.lane].push(t);
        if (reserve(t)) this.rows[t.target].push(t);
      }
    for (const row of this.rows) row.sort((a, b) => a.z - b.z);
  }
  private cruise(t: Agent) {
    const fraction = clamp(
      t.pace +
        (cfg.aggression - 0.5) * 0.24 +
        (t.profile === 3 ? 0.09 * Math.sin(this.clock * 1.1 + t.id) : 0),
    );
    return (cfg.minSpeed + fraction * (cfg.maxSpeed - cfg.minSpeed)) / 3.6;
  }
  spawn(z: number, lane: number, profile: number, truck = 0, barrier = false) {
    const t = this.cars.find((o) => !o.id);
    if (!t) return;
    const p = profiles[profile];
    Object.assign(t, slot(), {
      id: ++this.serial,
      x: lanes[lane],
      z,
      lane,
      profile,
      truck,
      barrier,
      variant: Math.floor(this.rand() * 3),
      pace: clamp(p.pace + (this.rand() - 0.5) * 0.24),
      cooldown: 0.55 + this.rand(),
      fromRear: z < 0,
      passed: z < 0,
    });
    t.desired = t.v = barrier ? 0 : this.cruise(t);
    return t;
  }
  private emit(z: number, g: Player) {
    const rear = z < 0;
    const truck =
      this.rand() < cfg.truckProbability ? 1 + Math.floor(this.rand() * 4) : 0;
    const barrier =
      !rear &&
      g.distance > 100 &&
      this.rand() < 0.043 &&
      !this.cars.some((o) => o.barrier && o.id && o.z > z - 210);
    const u = this.rand();
    const profile = truck
      ? 5
      : u < 0.68
        ? 1
        : u < 0.8
          ? 0
          : u < 0.91
            ? 2
            : u < 0.975
              ? 3
              : 4;
    const start = this.serial === 0 ? 4 : Math.floor(this.rand() * 5);
    for (let j = 0; j < 5; j++) {
      const lane = (start + j * 2) % 5;
      if (rear && Math.abs(lanes[lane] - g.x) < 3.2) continue;
      if (this.serial < 3 && lane === 2) continue;
      if (
        this.cars.some(
          (o) =>
            o.id &&
            Math.abs(z - o.z) <
              (o.lane === lane || o.target === lane
                ? Math.max(50, cfg.safetyDistance + 28) +
                  half(o) +
                  lengths[truck] / 2
                : cfg.minSpacing),
        )
      )
        continue;
      this.spawn(z, lane, profile, barrier ? 0 : truck, barrier);
      return;
    }
  }
  private populate(dt: number, ds: number, g: Player) {
    if (!cfg.trafficDensity) {
      this.next = 365;
      return;
    }
    const mean = cfg.minSpeed / 3.6;
    this.next = Math.min(424, this.next - ds + mean * dt);
    while (this.next < 362) {
      if (this.groupLeft-- <= 0) {
        this.groupLeft = 1 + Math.floor(this.rand() * 4);
        this.groupFactor =
          1 + cfg.densityVariation * (this.rand() < 0.56 ? -0.59 : 1.08);
      }
      this.emit(this.next, g);
      const level = 1 - Math.exp(-g.distance / 2200);
      const gap =
        (60 - 14 * level) *
        this.groupFactor *
        (1 + (this.rand() * 2 - 1) * cfg.spacingVariation);
      this.next += Math.max(cfg.minSpacing, gap / cfg.trafficDensity);
    }
    this.rearTime -= dt;
    if (this.rearTime <= 0) {
      if (g.speed < cfg.maxSpeed / 3.6) this.emit(-103, g);
      this.rearTime = (1.35 + this.rand() * 2.2) / cfg.trafficDensity;
    }
  }
  private free(t: Agent, lane: number, g: Player, wait: number) {
    if (lane < 0 || lane > 4) return false;
    const duration = wait + t.duration;
    // Reject converging gaps on both sides including vehicles already signalling.
    for (const o of this.rows[lane]) {
      if (o === t) continue;
      const dz = o.z - t.z;
      const closing = Math.max(0, Math.sign(dz) * (t.v - o.v));
      if (
        Math.abs(dz) <
        half(o) + half(t) + cfg.safetyDistance + 7 + closing * duration
      )
        return false;
    }
    const playerNear =
      Math.min(
        Math.abs(g.x - lanes[lane]),
        Math.abs(g.x + g.vx * 0.6 - lanes[lane]),
      ) < 4.2;
    const closing = Math.max(0, Math.sign(t.z) * (g.speed - t.v));
    if (Math.abs(t.z) < half(t) + 15 + closing * duration && playerNear)
      return false;
    if (Math.abs(t.z) < half(t) + 10) return false;
    // Do not fill the last opening around a cluster.
    let occupied = 0;
    for (const row of this.rows)
      if (row.some((o) => o !== t && Math.abs(t.z - o.z) < 19 + half(o)))
        occupied++;
    return occupied < 3;
  }
  private decide(
    t: Agent,
    g: Player,
    lead: Agent | undefined,
    gap: number,
    playerAhead: boolean,
  ) {
    if (!cfg.changeRate || t.cooldown > 0 || t.z > 295) return;
    t.cooldown = 0.65 + this.rand() * 0.55;
    const work = lead?.barrier || (lead && lead.v < 3);
    const slower = playerAhead ? g.speed : (lead?.v ?? Infinity);
    if (slower + 1.6 >= t.desired || gap > Math.max(51, t.v * 3.6)) return;
    if (!work && this.rand() > t.propensity * cfg.changeRate) return;
    t.duration = t.truck
      ? 3.9
      : t.profile === 4
        ? 1.85
        : 2.4 + (1 - cfg.aggression) * 0.64;
    const first = this.rand() < 0.67 ? -1 : 1;
    for (const side of [first, -first]) {
      const lane = t.lane + side;
      if (!this.free(t, lane, g, cfg.indicatorTime)) continue;
      t.target = lane;
      t.notice = cfg.indicatorTime;
      t.signal = side;
      t.progress = 0;
      this.rows[lane].push(t);
      this.rows[lane].sort((a, b) => a.z - b.z);
      return;
    }
  }
  private manoeuvre(t: Agent, g: Player, dt: number) {
    if (!reserve(t)) return;
    if (t.notice > 0) {
      t.notice = Math.max(0, t.notice - dt);
      if (!t.notice) {
        if (!this.free(t, t.target, g, 0)) {
          t.signal = 0;
          t.target = -1;
          t.cooldown = 1.6;
          t.blink = false;
          this.cancelled++;
          return;
        }
        this.starts++;
      }
    } else {
      t.progress = Math.min(1, t.progress + dt / t.duration);
      const u = t.progress;
      const dx = lanes[t.target] - lanes[t.lane];
      t.x = lanes[t.lane] + dx * u * u * (3 - 2 * u);
      t.turn = -Math.atan2(
        (dx * 6 * u * (1 - u)) / t.duration,
        Math.max(7, t.v),
      );
      if (u >= 1) {
        t.lane = t.target;
        t.target = -1;
        t.signal = 0;
        t.turn = 0;
        t.cooldown = t.truck ? 12 : 5;
        t.progress = 0;
        this.completed++;
      }
    }
    t.blink =
      !!t.signal &&
      (Math.max(0, cfg.indicatorTime - t.notice) + t.progress * t.duration) %
        0.68 <
        0.37;
  }
  // Look ahead at clustered traffic. The last vehicle eases off before
  // closing the fifth lane. Never command a stop just to open a gap.
  private stagger() {
    const moving = this.cars.filter(active).sort((a, b) => a.z - b.z);
    for (let i = 0; i + 4 < moving.length; i++) {
      const car = moving[i];
      if (car.v < 8 || car.barrier || car.z < 8) continue;
      let mask = 1 << car.lane,
        slow = Infinity;
      for (let j = i + 1; j < moving.length; j++) {
        const other = moving[j],
          gap = other.z - car.z;
        if (gap > 85) break;
        if (gap + Math.min(0, other.v - car.v) * 3 > 43 + half(other)) continue;
        mask |= 1 << other.lane;
        slow = Math.min(slow, other.v);
        if (mask === 31) {
          car.acceleration = Math.min(
            car.acceleration,
            Math.max(-4.2, (Math.max(7, slow - 5) - car.v) * 0.92),
          );
          break;
        }
      }
    }
  }
  tick(dt: number, g: Player, ds: number) {
    this.clock += dt;
    for (const t of this.cars) {
      // Hand-placed fixtures in the development harness.
      if (!t.id && t.z >= -15) {
        t.id = ++this.serial;
        t.lane = nearestLane(t.x);
        t.pace = 0.45;
        t.cooldown = 4;
      }
      if (!t.id) continue;
      t.z -= ds;
      if (t.z > 470 || t.z < -120) {
        Object.assign(t, slot());
        this.retired++;
      }
    }
    this.populate(dt, ds, g);
    this.index();
    for (const t of this.cars) {
      if (!t.id || t.barrier) continue;
      const p = profiles[t.profile];
      t.cooldown -= dt;
      t.desired = this.cruise(t);
      t.propensity = p.pass * (0.55 + 0.9 * cfg.aggression);
      t.safety =
        cfg.safetyDistance + t.v * p.headway * (1.22 - 0.44 * cfg.aggression);
      let lead: Agent | undefined;
      for (const lane of [t.lane, t.target]) {
        if (lane < 0) continue;
        const row = this.rows[lane];
        const o = row[row.indexOf(t) + 1];
        if (o && (!lead || o.z < lead.z)) lead = o;
      }
      let gap = lead ? lead.z - t.z - half(t) - half(lead) : Infinity;
      const behind = t.z < 0 && Math.abs(g.x - t.x) < (t.truck ? 2.45 : 2.14);
      const playerAhead = behind && -t.z - half(t) - 2.3 < gap;
      if (playerAhead) gap = -t.z - half(t) - 2.3;
      const frontSpeed = playerAhead ? g.speed : (lead?.v ?? Infinity);
      if (!reserve(t)) this.decide(t, g, lead, gap, playerAhead);
      this.manoeuvre(t, g, dt);
      // Follow a moving leader and leave braking room for a stopped one.
      const safe = Math.sqrt(
        frontSpeed ** 2 + 2 * p.brake * Math.max(0, gap - cfg.safetyDistance),
      );
      const target = Math.min(
        t.desired,
        safe,
        frontSpeed + (gap - t.safety) * 0.74,
      );
      t.acceleration = Math.max(
        -p.brake * 1.55,
        Math.min(p.accel, (target - t.v) * 1.8),
      );
      if (gap < cfg.safetyDistance * 0.5 && t.v > frontSpeed)
        t.acceleration = Math.min(t.acceleration, (frontSpeed - t.v) / dt);
      t.braking =
        t.acceleration < -0.85 && t.v > 0.4
          ? 0.31
          : Math.max(0, t.braking - dt);
    }
    this.stagger();
    for (const t of this.cars)
      if (t.id) {
        if (t.acceleration < -0.85 && t.v > 0.4) t.braking = 0.31;
        t.v = t.barrier ? 0 : Math.max(0, t.v + dt * t.acceleration);
        t.z += dt * t.v;
        if (t.z > 10) t.fromRear = false;
      }
  }
}
