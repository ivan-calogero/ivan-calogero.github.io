import { direction, position, origin } from "./path.ts";
import type { PerspectiveCamera } from "three";
import type { Race } from "./game";
export const rig = {
  follow: 3.85,
  turn: 5.5,
  maxYaw: 0.72,
  maxPitch: 0.24,
  lookAhead: 18,
  fovRate: 2.4,
  sway: false,
};
const damp = (
  a: number,
  b: number,
  rate: number,
  dt: number,
  limit = Infinity,
) =>
  dt === 0
    ? a
    : a +
      Math.max(
        -limit * dt,
        Math.min(limit * dt, (b - a) * -Math.expm1(-rate * dt)),
      );
export class Chase {
  lateral = 0;
  heading = 0;
  pitch = 0;
  fov = 56;
  pull = 0;
  last = -100;
  session?: Race;
  update(camera: PerspectiveCamera, g: Race, dt: number, idle: boolean) {
    const s = g.distance,
      road = direction(s),
      ahead = direction(s + rig.lookAhead);
    const reset = this.session !== g || Math.abs(this.last - s) > 12;
    this.session = g;
    this.last = s;
    const yaw = road.yaw * 0.58 + ahead.yaw * 0.42;
    const angle = road.pitch * 0.74 + ahead.pitch * 0.26 - 0.063;
    const fov = 53 + g.speed * 0.155;
    if (reset) {
      this.lateral = g.x;
      this.heading = yaw;
      this.pitch = angle;
      this.fov = fov;
      this.pull = 0;
    }
    this.lateral = damp(this.lateral, g.x, rig.follow, dt);
    this.pull = damp(this.pull, g.dead ? 1 : 0, 2.4, dt);
    this.heading = damp(this.heading, yaw, rig.turn, dt, rig.maxYaw);
    this.pitch = damp(
      this.pitch,
      angle + 0.016 * this.pull,
      rig.turn,
      dt,
      rig.maxPitch,
    );
    this.fov = damp(this.fov, g.dead ? 61 : fov, rig.fovRate, dt);
    camera.fov =
      (idle ? 51 : this.fov) + Math.max(0, 1.54 - camera.aspect) * 24;
    camera.updateProjectionMatrix();
    const back = idle ? 6.38 : 7.14 + this.pull * 2.35;
    const height = idle
      ? 1.26
      : 2.18 + this.pull * 1.03 + (rig.sway ? 0.008 * Math.sin(s * 0.42) : 0);
    position(
      s - back,
      idle ? -1.98 : this.lateral,
      height,
      camera.position,
    ).sub(origin);
    camera.rotation.set(
      idle ? road.pitch + 0.032 : this.pitch,
      idle ? road.yaw - 0.184 : this.heading,
      0,
      "YXZ",
    );
  }
}
