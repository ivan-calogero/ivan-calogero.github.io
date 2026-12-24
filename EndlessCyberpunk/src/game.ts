import { direction } from "./path.ts";
import { tuning } from "./tuning.ts";
import { lengths, widths } from "./roadData.ts";
export * from "./roadData.ts";
import { Flow } from "./flow.ts";
export class Input {
  keys = new Set<string>();
  constructor() {
    window.addEventListener("keydown", (e) => this.keys.add(e.code));
    window.addEventListener("keyup", (e) => this.keys.delete(e.code));
    window.addEventListener("blur", () => this.keys.clear());
  }
  axis(...codes: string[]) {
    return +codes.some((k) => this.keys.has(k));
  }
  get steer() {
    return this.axis("KeyD", "ArrowRight") - this.axis("KeyA", "ArrowLeft");
  }
  get throttle() {
    return this.axis("KeyW", "ArrowUp") - this.axis("KeyS", "ArrowDown");
  }
}
export type Driver = Pick<Input, "steer" | "throttle">;
export class Race {
  // Positive heading error points to the right of the centreline.
  heading = 0;
  drift = 0;
  steering = 0;
  energy = 0;
  angle = 0;
  impactZ = 0;
  simTime = 0;
  kind: "rail" | "side" | "truck" | "car" | "barrier" = "rail";
  flow = new Flow();
  get traffic() {
    return this.flow.cars;
  }
  get next() {
    return this.flow.next;
  }
  set next(value: number) {
    this.flow.next = value;
  }
  get yawOffset() {
    return this.dead
      ? -this.vx * 0.018
      : -this.heading - this.steering * 0.018 * tuning.steeringAssist;
  }
  private drive(dt: number, input: Driver) {
    const a = tuning.steeringAssist;
    if (a === 1) this.steering = this.vx;
    const gain =
      10.4 *
      tuning.sensitivity *
      (1 - tuning.speedInfluence * Math.min(1, this.speed / 84));
    const rate =
      (input.steer ? tuning.steerIn : tuning.steerReturn) / tuning.smoothing;
    this.steering +=
      (input.steer * gain - this.steering) * -Math.expm1(-rate * dt);
    const road = direction(this.distance);
    // Offset lane metric along the horizontal tangent is cos(pitch) + x * yaw'.
    const curvature =
      (direction(this.distance + 0.25).yaw -
        direction(this.distance - 0.25).yaw) *
      2;
    const slope = Math.cos(road.pitch);
    const ds =
      this.speed *
      dt *
      (a +
        ((1 - a) * Math.cos(this.heading) * slope) /
          (slope + this.x * curvature));
    const delta = direction(this.distance + ds).yaw - road.yaw;
    const turn = this.steering * 0.064 * dt;
    const previous = this.heading;
    this.heading =
      a === 1
        ? 0
        : (previous + (delta + turn) * (1 - a)) * Math.exp(-a * 3.1 * dt);
    this.drift = this.speed * slope * Math.sin((previous + this.heading) * 0.5);
    this.vx = this.drift + a * this.steering;
    this.x += this.vx * dt;
    this.distance += ds;
  }

  x = 0;
  vx = 0;
  distance = 0;
  speed = 32;
  bonus = 0;
  dead = false;
  phase: "drive" | "collision" | "crash" | "over" = "drive";
  elapsed = 0;
  contact = 0;
  hitSide = 1;
  impactSpeed = 0;
  impactX = 0;
  impactDistance = 0;
  target = -1;
  events = 0;

  strike(side: number, index: number, scrape = false) {
    const other = this.traffic[index];
    const lateral = Math.abs(this.vx);
    const closing = other ? Math.max(0, this.speed - other.v) : 0;
    this.kind = scrape
      ? "side"
      : !other
        ? "rail"
        : other.barrier
          ? "barrier"
          : other.truck
            ? "truck"
            : "car";
    this.angle = Math.atan2(lateral, closing);
    this.impactZ = other ? Math.max(-2, Math.min(2, other.z)) : 0;
    const weight =
      this.kind === "truck" ? 1.36 : this.kind === "barrier" ? 1.18 : 1;
    this.energy = Math.min(
      1.75,
      (tuning.crashIntensity *
        weight *
        Math.hypot(closing * (scrape ? 0.23 : 1), lateral * 2.35)) /
        54,
    );
    this.heading = 0;
    this.steering = 0;
    this.hitSide = side;
    this.events++;
    this.impactSpeed = this.speed;
    this.impactX = this.x;
    this.impactDistance = this.distance;
    this.contact = 0.52;
    if (scrape || (index < 0 && lateral < 13)) {
      this.speed = Math.max(
        16,
        this.speed * Math.max(0.54, 0.89 - 0.23 * this.energy),
      );
      this.heading = -side * 0.084 * (1 - tuning.steeringAssist);
      this.steering = this.vx = -side * 5.2;
      return;
    }
    this.target = index;
    this.phase = "collision";
    this.simTime = 0;
    this.dead = true;
    this.elapsed = 0;
    this.speed *=
      this.kind === "truck" ? 0.49 : this.kind === "rail" ? 0.82 : 0.74;
    this.vx = -side * (2.5 + this.speed * 0.09);
  }
  wreck(dt: number) {
    if (this.phase === "over") return;
    this.elapsed += dt;
    this.phase =
      this.elapsed < 0.16
        ? "collision"
        : this.elapsed < 3.25
          ? "crash"
          : "over";
    const step =
      dt *
      (1 -
        tuning.slowMotion *
          Math.min(1, this.energy) *
          Math.max(0, 1 - this.elapsed / 0.7));
    this.simTime += step;
    this.speed *= Math.exp(-(1.55 + 0.35 / (0.25 + this.energy)) * step);
    this.x += this.vx * step;
    if (Math.abs(this.x) > 7.64) {
      this.x = Math.sign(this.x) * 7.64;
      this.vx *= -0.38;
    }
    this.vx *= Math.exp(-1.75 * step);
    this.distance += this.speed * step;
    for (const [i, t] of this.traffic.entries()) {
      if (!t.id) continue;
      if (i === this.target) {
        t.z +=
          step *
          (t.truck ? 1 : 3 + this.impactSpeed * 0.17) *
          Math.exp(-0.6 * this.elapsed);
        t.x = Math.max(
          -8,
          Math.min(8, t.x + this.hitSide * step * (t.truck ? 0.65 : 3.6)),
        );
      } else t.z += (t.v - this.speed) * step;
    }
    if (this.phase === "over") this.speed = 0;
  }
  get score() {
    return (
      Math.floor(this.dead ? this.impactDistance : this.distance) + this.bonus
    );
  }
  step(dt: number, input: Driver) {
    if (this.dead) {
      this.wreck(dt);
      return;
    }
    this.contact = Math.max(0, this.contact - dt);
    const level = 1 - Math.exp(-this.distance / 3500);
    const goal =
      input.throttle < 0 ? 21 : 40 + level * 21 + input.throttle * 23;
    this.speed +=
      (goal - this.speed) *
      (1 - Math.exp(-dt * (input.throttle < 0 ? 1.9 : 0.82)));
    const previousDistance = this.distance;
    this.drive(dt, input);
    if (Math.abs(this.x) > 8.48) {
      this.x = Math.sign(this.x) * 8.48;
      if (!this.contact && Math.abs(this.vx) > 3) {
        this.strike(Math.sign(this.x), -1);
        if (this.dead) return;
      } else {
        this.vx = this.steering = 0;
        this.heading = 0;
        this.speed *= Math.exp(-dt * 0.65);
      }
    }
    this.flow.tick(dt, this, this.distance - previousDistance);
    for (const [i, t] of this.traffic.entries()) {
      if (!t.id || t.z < -15) continue;
      const gap = Math.abs(t.x - this.x),
        length = t.barrier
          ? 2.45
          : t.truck
            ? 2.19 + lengths[t.truck] / 2
            : 4.08;
      const width = t.barrier ? 2.35 : t.truck ? 1 + widths[t.truck] / 2 : 1.88;
      if (
        Math.abs(t.z) < length &&
        gap < width &&
        !this.dead &&
        !(t.fromRear && t.z < 0 && t.v >= this.speed)
      ) {
        const side = Math.sign(t.x - this.x) || Math.sign(this.vx) || 1;
        if (
          gap > width - 0.34 &&
          !t.barrier &&
          Math.abs(t.x - side * width) < 8.49
        ) {
          if (!this.contact) this.strike(side, i, true);
          this.x = t.x - side * (width + 0.025);
          this.steering = this.vx =
            -side * Math.max(1.5, Math.abs(this.vx) * 0.4);
          t.passed = true;
        } else this.strike(side, i);
      }
      if (t.z < -length && !t.passed) {
        t.passed = true;
        if (gap < width + 1.24 && !t.barrier) this.bonus += 250;
      }
    }
  }
}
