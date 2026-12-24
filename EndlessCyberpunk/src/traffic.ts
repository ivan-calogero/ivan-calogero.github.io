import { Signals } from "./signals";
import { truck, placeTruck } from "./trucks";
import { lengths } from "./game";
import { align } from "./path";
import * as T from "three";
import { part, box, lit, halo } from "./art";
import { shadow } from "./car";
import { Race } from "./game";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const paints = [0x47678a, 0xdfd7bd, 0x781728, 0x2d3539, 0xc58b36, 0x689792].map(
  (color) =>
    new T.MeshStandardMaterial({ color, metalness: 0.63, roughness: 0.27 }),
);
const body = new RoundedBoxGeometry(1.91, 0.76, 4.14, 2, 0.19),
  cab = new RoundedBoxGeometry(1.67, 0.75, 2.4, 2, 0.29);
const black = lit(0x10141b),
  glass = lit(0x142935),
  led = lit(0xff1022, 4),
  white = lit(0xe4faff, 2),
  orange = lit(0xff5613, 2);
const tire = new T.CylinderGeometry(0.337, 0.337, 0.24, 16);
function vehicle(i: number) {
  const group = new T.Group(),
    car = new T.Group(),
    block = new T.Group();
  const paint = paints[i % 6],
    height = (i % 3) * 0.15;
  part(car, body, paint, 0, 0.67, 0);
  part(
    car,
    cab,
    glass,
    0,
    1.04 + height * 0.48,
    0.18,
    1,
    1 + height,
    1 + height,
  );
  part(car, body, paint, 0, 1.4 + height * 0.84, 0.18, 0.76, 0.072, 0.47);
  part(car, box, black, 0, 0.69, 2.066, 1.72, 0.24, 0.036);
  part(car, box, white, 0, 0.47, 2.085, 0.33, 0.083, 0.01);
  for (const s of [-1, 1]) {
    for (const z of [-1.34, 1.34])
      part(car, tire, black, s * 0.86, 0.34, z).rotation.z = 1.57;
    part(car, box, led, s * 0.633, 0.763, 2.095, 0.523, 0.085, 0.04);
    halo(car, s * 0.64, 0.77, 2.13, 0xff0523, 1.55, 0.61);
    part(block, box, black, s * 1.14, 0.47, 0, 0.16, 0.94, 0.46);
    part(block, box, orange, s * 1.14, 1.03, 0, 0.17, 0.19, 0.16);
    halo(block, s * 1.14, 1.13, 0, 0xff7426, 1, 1);
  }
  part(block, box, orange, 0, 0.62, 0, 2.95, 0.59, 0.22);
  for (let j = -3; j <= 3; j++)
    part(
      block,
      box,
      white,
      j * 0.4,
      0.62,
      0.116,
      0.195,
      0.57,
      0.01,
    ).rotation.z = -0.42;
  group.add(car, block);
  return { group, car, block, shade: shadow(group) };
}
export class Fleet {
  trucks = new Map<number, ReturnType<typeof truck>[]>();
  pool: ReturnType<typeof vehicle>[] = [];
  lights: Signals;
  constructor(public scene: T.Scene) {
    this.lights = new Signals(scene);
  }
  stats() {
    let active = 0,
      allocated = 0,
      articulation = 0;
    for (const [key, bucket] of this.trucks) {
      allocated += bucket.length;
      for (const m of bucket)
        if (m.tractor.visible) {
          active++;
          if (m.semi)
            articulation = Math.max(
              articulation,
              m.tractor.quaternion.angleTo(m.cargo.quaternion),
            );
        }
    }
    return { active, allocated, articulation };
  }
  update(
    game: Race,
    shadows: boolean,
    camera: T.PerspectiveCamera,
    particles: number,
  ) {
    this.lights.begin(game.flow.clock + game.simTime);
    camera.updateMatrixWorld();
    const used = new Map<number, number>();
    game.traffic.forEach((t, i) => {
      let obj = this.pool[i];
      if (!t.id || t.z < -20 || t.z > 325) {
        if (obj) obj.group.visible = false;
        return;
      }
      if (!obj) {
        obj = this.pool[i] = vehicle(i);
        this.scene.add(obj.group);
      }
      obj.group.visible = true;
      obj.shade.scale.y = t.truck ? lengths[t.truck] / 4.14 : 1;
      if (t.truck && !t.barrier) {
        const key = t.truck * 3 + t.variant;
        const bucket = this.trucks.get(key) ?? [];
        const j = used.get(key) ?? 0;
        if (!bucket[j]) {
          const m = truck(t.truck, t.variant);
          bucket.push(m);
          this.trucks.set(key, bucket);
          this.scene.add(m.tractor, m.cargo);
        }
        used.set(key, j + 1);
        const m = bucket[j];
        m.tractor.visible = m.cargo.visible = true;
        placeTruck(
          m,
          game.distance + t.z,
          t.x,
          game.dead && game.target === i
            ? game.hitSide * 0.18 * (1 - Math.exp(-game.elapsed))
            : t.turn,
        );
        this.lights.add(t, m.cargo, m.len / 2 + 0.198, camera, particles);
      }
      align(obj.group, game.distance + t.z, t.x);
      obj.group.rotateY(t.turn);
      if (game.dead && i === game.target) {
        const f = 1 - Math.exp(-game.elapsed * 2);
        obj.group.rotateY(game.hitSide * f * (t.barrier ? 4.7 : 1.86));
        if (t.barrier) {
          obj.group.position.y += Math.sin(Math.PI * f) * 2;
          obj.group.rotateX(f * 1.52);
        }
      }
      obj.shade.visible = shadows;
      obj.block.visible = t.barrier;
      obj.car.visible = !t.barrier && !t.truck;
      if (obj.car.visible)
        this.lights.add(t, obj.group, 2.1, camera, particles);
    });
    this.lights.end();
    for (const [key, bucket] of this.trucks)
      for (let j = used.get(key) ?? 0; j < bucket.length; j++)
        bucket[j].tractor.visible = bucket[j].cargo.visible = false;
  }
}
