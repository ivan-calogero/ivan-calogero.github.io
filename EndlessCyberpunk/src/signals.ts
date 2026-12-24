import * as T from "three";
import { box, glow, lit } from "./art";
import { type Agent, profiles } from "./flow";
import { widths } from "./roadData";
import { labels } from "./debug";

// All traffic signals share a single batch. Coordinates are local to the
// rear body (the trailer on an articulated truck).
export class Signals {
  lamps = new T.InstancedMesh(box, lit(0xffffff), 42 * 6);
  mist = new T.BufferGeometry();
  drops = new Float32Array(42 * 104 * 3);
  water = new T.Points(
    this.mist,
    new T.PointsMaterial({
      color: 0xb8deef,
      map: glow,
      size: 0.29,
      opacity: 0.27,
      transparent: true,
      depthWrite: false,
    }),
  );
  tags: HTMLElement[] = [];
  positions: { x: number; y: number }[] = [];
  count = 0;
  tag = 0;
  clock = 0;
  local = new T.Matrix4();
  world = new T.Matrix4();
  point = new T.Vector3();
  constructor(scene: T.Scene) {
    this.mist.setAttribute("position", new T.BufferAttribute(this.drops, 3));
    this.lamps.frustumCulled = this.water.frustumCulled = false;
    scene.add(this.lamps, this.water);
  }
  begin(time: number) {
    this.positions.length = 0;
    this.count = this.tag = this.lamps.count = 0;
    this.clock = time;
  }
  add(
    t: Agent,
    body: T.Object3D,
    rear: number,
    camera: T.PerspectiveCamera,
    particles: number,
  ) {
    if (t.z > 158 || t.z < -11) return;
    body.updateWorldMatrix(true, false);
    const w = widths[t.truck] * 0.5,
      truck = !!t.truck;
    const lamp = (
      x: number,
      y: number,
      width: number,
      h: number,
      amber = false,
    ) => {
      this.local.makeScale(width, h, 0.065).setPosition(x, y, rear + 0.047);
      this.world.multiplyMatrices(body.matrixWorld, this.local);
      const i = this.lamps.count++;
      this.lamps.setMatrixAt(i, this.world);
      this.lamps.setColorAt(i, amber ? orange : red);
    };
    if (t.braking > 0) {
      for (const s of [-1, 1]) lamp(s * w * 0.65, 0.75, w * 0.56, 0.142);
      lamp(
        0,
        truck ? (t.truck === 4 ? 3.18 : t.truck === 1 ? 2.89 : 3.47) : 1.17,
        w * 0.78,
        0.077,
      );
    }
    if (t.blink) {
      lamp(w * 0.79 * t.signal, 0.965, 0.361, 0.155, true);
      lamp(
        w * 0.91 * t.signal,
        truck ? 2.59 : 1.04,
        0.105,
        truck ? 0.48 : 0.29,
        true,
      );
    }
    if (t.z < 73 && particles > 0) {
      const strength = Math.min(1, t.v / 32);
      const n = Math.floor(
        strength * (truck ? 104 : 54) * Math.sqrt(particles / 5200),
      );
      for (let i = 0; i < n; i++) {
        const a = (i * 0.618034 + this.clock * 2.35) % 1;
        const spread = Math.sin(i * 37 + t.id);
        const p = this.point
          .set(
            (i % 2 ? 1 : -1) * w * (0.8 + spread * 0.44 * a),
            0.07 +
              (truck ? 0.89 : 0.53) *
                a *
                strength *
                (0.5 + 0.49 * Math.cos(i * 13)),
            rear + a * (1.4 + strength * 2.7),
          )
          .applyMatrix4(body.matrixWorld);
        p.toArray(this.drops, this.count++ * 3);
      }
    }
    if (labels && t.z > 0 && t.z < 108) {
      const p = this.point
        .set(0, truck ? 4.65 : 2.33, rear)
        .applyMatrix4(body.matrixWorld)
        .project(camera);
      if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || p.z > 1) return;
      let node = this.tags[this.tag];
      if (!node) {
        node = document.createElement("div");
        node.className = "agent";
        this.tags.push(node);
        document.body.appendChild(node);
      }
      node.hidden = false;
      this.tag++;
      const x = (p.x + 1) * innerWidth * 0.5;
      const anchor = (1 - p.y) * innerHeight * 0.5;
      let y = anchor;
      while (
        this.positions.some(
          (q) => Math.abs(x - q.x) < 185 && Math.abs(y - q.y) < 46,
        )
      )
        y -= 47;
      if (y < 52) {
        node.hidden = true;
        return;
      }
      this.positions.push({ x, y });
      node.style.left = x + "px";
      node.style.top = y + "px";
      node.style.setProperty("--leader", anchor - y + "px");
      node.style.borderColor = t.signal
        ? "#ffa325"
        : t.braking
          ? "#ff3656"
          : "#72edff";
      node.textContent =
        profiles[t.profile].name +
        "  " +
        Math.round(t.v * 3.6) +
        " / " +
        Math.round(t.desired * 3.6) +
        " km/h\nC" +
        (t.lane + 1) +
        (t.target < 0
          ? t.braking
            ? " · FRENA"
            : " · MARCIA"
          : " → " + (t.target + 1) + (t.notice ? " · AVVISO" : " · CAMBIO")) +
        "  " +
        Math.round(t.safety) +
        " m";
    }
  }
  end() {
    for (let i = this.tag; i < this.tags.length; i++)
      this.tags[i].hidden = true;
    this.lamps.instanceMatrix.needsUpdate = true;
    if (this.lamps.instanceColor) this.lamps.instanceColor.needsUpdate = true;
    this.mist.setDrawRange(0, this.count);
    this.mist.attributes.position.needsUpdate = true;
  }
}
const red = new T.Color(14, 0.05, 0.12),
  orange = new T.Color(12, 3.8, 0.018);
