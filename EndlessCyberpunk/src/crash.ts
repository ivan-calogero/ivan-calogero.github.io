import * as T from "three";
import { box, glow, lit } from "./art";
import { random, type Race } from "./game";
import { align } from "./path";

export const damage = { sparks: 110, shards: 28, smoke: 16 };
const clamp = (t: number) => Math.min(1, Math.max(0, t));
// Closed-form ballistic arcs with two damped bounces, sampled in road space.
function bounce(t: number, v: number) {
  for (let i = 0; i < 3; i++) {
    const period = (2 * v) / 13;
    if (t < period) return t * (v - 6.5 * t);
    t -= period;
    v *= 0.44;
  }
  return 0;
}
export class CrashFX {
  group = new T.Group();
  rand = random(446);
  pieces = Array.from(
    { length: damage.sparks + damage.shards + damage.smoke },
    () => [this.rand(), this.rand(), this.rand(), this.rand()],
  );
  constructor(
    scene: T.Scene,
    public wheels: T.Mesh[],
    public panels: T.Mesh[],
  ) {
    scene.add(this.group);
    const fire = lit(0xff9827, 6),
      white = lit(0xffed96, 8);
    const metal = new T.MeshStandardMaterial({
      color: 0x445667,
      roughness: 0.2,
      metalness: 0.8,
    });
    this.pieces.forEach(([a, b, c], i) => {
      if (i < damage.sparks) {
        const m = new T.Mesh(box, i % 3 ? fire : white);
        m.scale.set(0.015, 0.015, 0.09 + a * 0.38);
        this.group.add(m);
      } else if (i < damage.sparks + damage.shards) {
        const m = new T.Mesh(
          i % 3 ? box : new T.TetrahedronGeometry(0.66),
          i % 3
            ? metal
            : new T.MeshStandardMaterial({
                color: 0xbceeff,
                metalness: 0.75,
                roughness: 0.08,
                transparent: true,
                opacity: 0.76,
              }),
        );
        m.scale.set(0.05 + a * 0.14, 0.021, 0.065 + c * 0.201);
        this.group.add(m);
      } else {
        const m = new T.Sprite(
          new T.SpriteMaterial({
            map: glow,
            depthWrite: false,
            transparent: true,
            color: b > 0.5 ? 0x818991 : 0x292f36,
          }),
        );
        this.group.add(m);
      }
    });
    for (const mesh of [...wheels, ...panels]) this.group.add(mesh.clone());
  }
  update(g: Race, car: T.Group) {
    const power = g.energy,
      heavy = g.kind === "truck",
      rail = g.kind === "rail";
    const t = g.dead ? g.simTime : 0.52 - g.contact;
    const active = g.dead || g.contact > 0;
    const side = g.hitSide;
    const flip = power > (heavy ? 0.75 : rail ? 0.58 : 1.04);
    const twist = rail ? 1.45 : heavy ? 2.45 : 3.26;
    const randomPhase = Math.sin(g.impactDistance * 4.3 + g.impactX * 8);
    this.group.visible = active;
    if (g.dead) {
      const u = clamp((t - 0.05) / (1.12 + 0.32 * power));
      const roll = flip
        ? 2 * Math.PI * u
        : Math.sin(Math.PI * u) * (0.16 + 0.48 * power);
      const spin =
        side *
        (0.42 + power * twist + g.angle * 0.81 + randomPhase * 0.35) *
        (1 - Math.exp(-1.85 * t));
      car.rotateY(spin);
      car.rotateZ(-side * roll);
      car.rotateX((heavy ? 0.46 : 0.24) * Math.sin(u * Math.PI * 2));
      car.position.y +=
        Math.sin(Math.PI * u) *
          (flip ? 1.54 + 0.62 * power : 0.18 + 0.45 * power) +
        0.25 * bounce(Math.max(0, t - 1.17 - 0.32 * power), flip ? 3.7 : 1.5);
    }
    const age = t;
    for (let i = 0; i < this.wheels.length + this.panels.length; i++) {
      const wheel = i < 4,
        source = wheel ? this.wheels[i] : this.panels[i - 4];
      const obj = this.group.children[this.pieces.length + i];
      const facing = Math.sign(source.position.x) === side;
      const threshold = wheel
        ? facing
          ? source.position.z < 0
            ? 0.74
            : 1.32
          : 1.57
        : i === 4
          ? 1.17
          : facing
            ? 0.57
            : 1.42;
      const delay = 0.06 + 0.036 * (i % 4);
      obj.visible = g.dead && power > threshold && t > delay;
      source.visible = !obj.visible;
      if (!obj.visible) continue;
      const life = t - delay;
      const dir = Math.sign(source.position.x) || side;
      const out = g.impactX + source.position.x + dir * (1.9 + i * 0.41) * life;
      const x = Math.sign(out) * (9 - Math.abs(9 - Math.abs(out)));
      const h = bounce(
        life,
        (wheel ? 4.65 : 6.14) + power * 0.78 + randomPhase * 0.68,
      );
      const z = g.distance - source.position.z + life * (1.2 + power * (i % 3));
      align(obj, z, x, (wheel ? 0.37 : 0.25) + h);
      obj.rotateZ(
        wheel ? Math.PI / 2 + 0.24 * Math.sin(life * 12) : life * 6 * dir,
      );
      obj.rotateY(life * (wheel ? 18 : 4) * dir);
      if (!wheel) obj.rotateX(life * 3);
    }
    if (!active) return;
    this.pieces.forEach(([a, b, c, d], i) => {
      const obj = this.group.children[i];
      const spark = i < damage.sparks,
        smoke = i >= damage.sparks + damage.shards;
      obj.visible = g.dead || (spark && i < 32);
      if (!obj.visible) return;
      const time = age * (0.78 + d * 0.5);
      if (smoke) {
        const life = clamp((t - a * 0.84) / 2.2);
        const sprite = obj as T.Sprite;
        sprite.material.opacity = 0.72 * Math.sin(Math.PI * life);
        sprite.scale.setScalar(1 + life * 7);
        align(
          sprite,
          g.distance + 1 - 4 * life,
          g.x + 4 * (b - 0.5),
          0.44 + life * (2 + c * 5),
        );
        return;
      }
      const trail = spark && i % 3 === 0;
      const duration = spark ? (trail ? 1.92 : 0.32 + a * 0.68) : 2.32;
      obj.visible = time < duration && (i % 4 === 0 || power > d * 0.83);
      if (!obj.visible) return;
      const scatter = (b - 0.5 + randomPhase * 0.18) * (spark ? 19 : 12);
      const offset =
        side * ((g.dead ? 0.5 : 1) + scatter * time * Math.min(1, power + 0.3));
      const h = bounce(time, 1.4 + c * (spark ? 5 : 8) * power);
      const z = trail
        ? g.distance - ((time * 9 + a * 4) % 4)
        : g.distance +
          g.impactZ +
          time * (d - 0.57) * Math.min(23, g.impactSpeed * 0.52);
      const tx = trail
        ? g.x + side * (0.77 + (b - 0.5) * 1.6)
        : g.impactX + offset;
      align(
        obj,
        z,
        tx,
        trail
          ? 0.065 + 0.36 * Math.abs(Math.sin(time * 16 + c * 5))
          : 0.05 + h + 0.49 * Math.max(0, 1 - time * 3),
      );
      if (spark) {
        obj.rotateY((b - 0.55) * 1.8);
        obj.rotateX((c - 0.35) * 1.1 - time);
        obj.scale.z = (0.1 + d * 0.52) * (1 - time / duration);
      } else {
        obj.rotateY(time * a * 15);
        obj.rotateX(time * c * 18);
      }
    });
  }
}
