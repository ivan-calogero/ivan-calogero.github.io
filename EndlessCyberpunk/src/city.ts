import { direction, position, origin, tunnels } from "./path";
import * as T from "three";
import { canvas, box } from "./art";
import { random, seed } from "./game";
export const district = ["CENTRAL", "KAI MARKET", "DOCKS"];
const ads = canvas(1024, 2048, (c) => {
  const brands = [
    "K A I",
    "夜 行",
    "ORBIT",
    "無 限",
    "VOLT",
    "NOVA",
    "光 速",
    "AXIOM",
  ];
  brands.forEach((name, i) => {
    const y = i * 256;
    c.fillStyle = [
      "#eb4324",
      "#104a68",
      "#dfe7df",
      "#c42032",
      "#ff9135",
      "#134e62",
      "#021d24",
      "#264894",
    ][i];
    c.fillRect(0, y, 1024, 256);
    c.fillStyle = i === 2 || i === 4 ? "#111825" : "white";
    c.font = "italic 900 166px Arial, sans-serif";
    c.fillText(name, 235, y + 182, 735);
    c.font = "bold 22px monospace";
    c.fillText(
      "0" + i + "    /    TOKYO    +    NEW SHANGHAI     •     2097",
      252,
      y + 227,
    );
    c.save();
    c.translate(125, y + 132);
    c.rotate(i * 0.4);
    for (let j = 0; j < 5; j++) {
      c.rotate(0.36);
      c.fillRect(-75, -76, 150, 13);
    }
    c.restore();
  });
});
const material = new T.ShaderMaterial({
  uniforms: { ads: { value: ads }, mist: { value: new T.Color(0x416073) } },
  vertexShader: `
 attribute vec4 info,front,back;
 varying vec4 style;
 varying vec3 local,n,world;
 varying vec2 v;
 void main(){
 style=info;v=uv;n=normal;
 local=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vec4 frame=mix(front,back,position.z+.5);
 vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
 float c=cos(frame.w),s=sin(frame.w);
 world=(modelMatrix*vec4(frame.xyz+vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x),1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,
  fragmentShader: `
 varying vec4 style;
 varying vec3 local,n,world;
 varying vec2 v;
 uniform sampler2D ads;
 uniform vec3 mist;
 float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(12.13,78.233)))*4375.541);}
 void main(){
 vec3 col=style.rgb;
 float kind=style.a;
 vec2 p=vec2(abs(n.x)>.5?local.z:local.x,local.y);
 if(kind>=9.5){
 float id=kind-10.;
 vec2 f=p/vec2(.84+fract(id)*1.5,2.7+fract(id*4.)*1.6)+id;
 vec2 cell=floor(f);
 vec2 uv=fract(f);
 float run=hash(vec2(floor(cell.x/5.),cell.y));
 float r=hash(cell);
 float win=step(.084,uv.x)*step(.36,uv.y)*step(uv.y,.96);
 vec3 light=mix(vec3(.35,.76,1.),vec3(1.,.62,.28),step(.79,run));
 float on=step(.71,run*.63+r*.37);
 col*=.36+.56*abs(n.z)+.21*hash(vec2(cell.x,1.));
 col+=win*(vec3(.011,.026,.031)*(r+.2)+light*on*(.028+.81*pow(r,6.))*(.32+.68*uv.y));
 col*=.65+.35*step(.06,fract(f.y*3.));
 if(fract(id*5.)>.54&&fract(f.x*.125)<.034)col*=.13;
 if(fract(id*3.)>.62&&fract(f.y*.1)<.017)col+=style.rgb*5.;
 }else if(kind>3.5){
 float u=style.r>.5?v.x:1.-v.x;
 float stripe=abs(u-.68+.68*abs(v.y-.5));
 col=mix(vec3(.015,.021,.029),vec3(3.1,1.22,.13),1.-smoothstep(.114,.129,stripe));
 }else if(kind>=1.5){
 vec2 a=v;
 if(kind>=2.5)a=vec2(1.-v.y,v.x);
 col=texture2D(ads,vec2(a.x,(a.y+style.r)/8.)).rgb*1.76*(.9+.1*sin(a.y*310.));
 }else if(kind<.5){
 col*=.38+.56*abs(n.z)+max(0.,n.y);
 col+=vec3(.016,.022,.025)*step(.95,fract(p.y*4.));
 }
 float dist=length(world-cameraPosition);
 float fog=1.-exp(-dist*.0055);
 vec3 sky=mist*(.24+.79*exp(-abs(world.y-6.)*.019));
 gl_FragColor=vec4(mix(col,sky,fog),1.);
 }`,
});
export const chunkSize = 64;
class Block {
  id = NaN;
  geo = box.clone();
  data = new T.InstancedBufferAttribute(new Float32Array(1700 * 4), 4);
  front = new T.InstancedBufferAttribute(new Float32Array(1700 * 4), 4);
  back = new T.InstancedBufferAttribute(new Float32Array(1700 * 4), 4);
  mesh = new T.InstancedMesh(this.geo, material, 1700);
  constructor() {
    this.geo.setAttribute("info", this.data);
    this.geo.setAttribute("front", this.front);
    this.geo.setAttribute("back", this.back);
    this.mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 70, -32), 235);
  }
  build(id: number, density: number) {
    this.id = id;
    const r = random(seed + Math.imul(id, 73471)),
      districtId = Math.floor(Math.abs(id) / 9) % 3;
    const accent = [0x43d3fb, 0xff284f, 0xff822c][districtId];
    const mat = new T.Matrix4(),
      color = new T.Color();
    const base = position(id * 64);
    const sample = new T.Vector3();
    const frame = (attr: T.InstancedBufferAttribute, z: number) => {
      const s = id * 64 - z;
      position(s, 0, 0, sample).sub(base);
      attr.setXYZW(count, sample.x, sample.y, sample.z, direction(s).yaw);
    };
    let count = 0;
    const put = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      c: number,
      k = 0,
      power = 1,
    ) => {
      const curved = d >= 8 && Math.abs(x) <= 15 && w < 30 && k < 1.5;
      if (curved && d > 4.01) {
        const n = Math.ceil(d / 4);
        for (let i = 0; i < n; i++)
          put(x, y, z + d * ((i + 0.5) / n - 0.5), w, h, d / n, c, k, power);
        return;
      }
      const strip = d >= 3.9 && Math.abs(x) <= 15 && w < 30 && k < 1.5;
      frame(this.front, z - (strip ? d / 2 : 0));
      frame(this.back, z + (strip ? d / 2 : 0));
      mat.makeScale(w, h, strip ? 0 : d).setPosition(x, y, 0);
      this.mesh.setMatrixAt(count, mat);
      color.setHex(c).multiplyScalar(power);
      this.data.setXYZW(
        count++,
        k === 2 || k === 3 || k === 4 ? c : color.r,
        color.g,
        color.b,
        k,
      );
    };
    const tunnel = tunnels(id * 64);
    for (const s of [-1, 1]) {
      put(s * 10, 0.34, -32, 0.65, 0.68, 64, 0x596068);
      put(s * 10, 0.81, -32, 0.28, 0.13, 64, 0x869399);
      put(s * 9.826, 0.75, -32, 0.045, 0.038, 64, accent, 1, 1.6);
      for (let j = 0; j < 16; j++) {
        const z = -j * 4;
        const station = id * 64 - z;
        const turn = direction(station + 24).yaw - direction(station - 24).yaw;
        if (j % 2 === 1 && turn * s > 0.175) {
          put(s * 9.88, 1.69, z + 0.18, 0.1, 1.54, 0.12, 0x243341);
          put(s * 9.88, 2.1, z + 0.31, 1.32, 1.1, 0.09, s > 0 ? 0 : 1, 4);
        }
        put(s * 10, 0.98, z, 0.14, 0.67, 0.15, 0x263542);
        put(s * 9.648, 0.448, z, 0.07, 0.124, 0.38, 0xff9f42, 1, 3);
        if (j % 4 === 0) {
          put(s * 10.36, 4.54, z, 0.14, 9.08, 0.16, 0x45535d);
          put(s * 8.74, 9, z, 3.38, 0.105, 0.23, 0x707a7f);
          put(
            s * 7.57,
            8.9,
            z,
            1.12,
            0.095,
            0.34,
            districtId === 2 ? 0xffba70 : 0xddffff,
            1,
            12,
          );
        }
      }
      if (tunnel) {
        put(s * 11, 4, -32, 1, 9, 64, 0x31434c);
        put(s * 10.36, 2.7, -32, 0.24, 0.14, 64, accent, 1, 3);
        for (let j = 0; j < 16; j++)
          put(s * 10.32, 4, -j * 4, 0.44, 9, 0.48, 0x687278);
      }
      for (let row = 0; row < density; row++) {
        const num = row === 0 ? 4 : 2;
        for (let j = 0; j < num; j++) {
          const d = 64 / num,
            w = 10 + r() * 15,
            x =
              s *
              (14 + w / 2 + row * 27 + r() * 4 + ((id + s) % 5 === 0 ? 16 : 0)),
            z = -(j + 0.5) * d;
          const h =
              (24 + r() ** 2 * 155 + row * 34) * (districtId === 2 ? 0.62 : 1),
            kind = 10 + r() * 100;
          const tint = [0x233d50, 0x273440, 0x364455, 0x273d44, 0x413b40][
            Math.floor(r() * 5)
          ];
          put(x, h * 0.5 - 5, z, w, h + 10, d - 1, tint, kind);
          put(x, h + 2, z, w * 0.65, 5, d * 0.7, tint, kind);
          put(x, h + 6, z, 0.24, 10, 0.24, 0x334456);
          put(x, h + 11, z, 0.34, 0.34, 0.34, 0xff1624, 1, 8);
          const edge = x - s * w * 0.5;
          if (row > 0) continue;
          if (districtId === 2) {
            for (let q = 0; q < 4; q++) {
              put(s * 12.3, 9 + q * 0.72, z, 0.46, 0.54, 16, 0x704739);
              put(s * 12, 9 + q * 0.72, z, 0.07, 0.08, 16, 0xff9632, 1, 1.3);
            }
          }
          const thickness = 1 + r() * 3;
          put(
            edge - s * 0.5,
            h * 0.4,
            z + 4,
            thickness,
            h * 0.8,
            4,
            tint,
            kind + 1.32,
          );
          for (let m = 0; m < 5; m++)
            put(
              edge - s * 0.23,
              h * 0.5,
              z + m * 3 - 6,
              0.52,
              h,
              0.25,
              0x12202b,
            );
          for (let y = 3; y < h; y += districtId === 2 ? 5 : 12)
            put(x, y, z, w + 1, 0.49, d - 0.4, 0x29343b);
          if (r() < 0.59)
            put(
              edge - s * (thickness / 2 + 0.56),
              h * 0.45,
              z + 5,
              0.1,
              h * 0.61,
              0.22,
              accent,
              1,
              2.7,
            );
          if ((id + s) % 5 === 0 && districtId !== 1) {
            put(s * 14, 1.3, z, 0.32, 2.6, 0.34, 0x354351);
            put(s * 14, 2.6, z, 0.43, 0.09, 16, accent, 1, 1.5);
            continue;
          }
          put(s * 14.1, 3.5, z, 4.6, 9, 15.92, 0x1b2c33, kind + 6);
          for (let m = 0; m < 7; m++) {
            put(s * 11.72, 2.4, z + m * 2 - 6, 0.24, 7, 0.145, 0x273945);
            put(s * 11.74, 4.15 + m * 0.149, z, 0.2, 0.073, 15.93, 0x192a34);
          }
          put(s * 11.48, 7.88, z, 1.3, 0.24, 15.97, 0x3c5960);
          put(s * 11.48, 4.32, z, 1.12, 0.18, 15.97, 0x2c3539);
          put(s * 11.37, 4.21, z, 0.08, 0.05, 12.76, accent, 1, 1.34);
          if (!tunnel && r() < (districtId === 1 ? 0.96 : 0.61)) {
            const y = 13 + r() * 14;
            put(s * 12.96, y, z, 4.32, 16.4, 0.62, 0x101b22);
            put(s * 12.96, y, z + 0.4, 4, 16, 0.06, Math.floor(r() * 8), 3);
          }
          if ((id + j + (s > 0 ? 1 : 0)) % 3 === 0 || districtId === 1)
            put(s * 11.47, 6.14, z, 0.21, 2.72, 11.8, Math.floor(r() * 8), 2);
        }
      }
    }
    if (tunnel)
      for (let k = 0; k < 8; k++) {
        put(0, 8.94, -8 * k, 20, 0.17, 0.41, 0x1e2d38);
        for (const s of [-1, 1])
          put(
            s * 4.5,
            8.79,
            -8 * k,
            2.87,
            0.08,
            0.23,
            k % 3 === 0 ? accent : 0xe4fdff,
            1,
            4,
          );
      }
    if (!tunnel && id % 5 === 3) {
      for (const s of [-1, 1]) {
        put(s * 10.78, 19, -31, 0.65, 38, 0.68, 0x45565f);
        for (let m = 0; m < 8; m++) {
          put(s * 10.78, 24 + m * 1.6, -31, 0.83, 0.33, 0.79, accent, 1, 3);
        }
      }
      put(0, 36, -31, 22, 1.2, 1.2, 0x526475);
      put(0, 32.2, -31, 22, 5.34, 0.36, Math.abs(id) % 8, 2);
    }
    if (tunnel) put(0, 9.5, -32, 24, 1, 64, 0x253746);
    if (id % 3 === 1 || tunnel) {
      put(0, 10.8, -42, 104, 1.53, 9, 0x354151);
      for (let j = 0; j < 5; j++)
        put(0, 9.78, -38 - j * 2, 72, 0.72, 0.44, 0x152636);
      put(0, 11.5, -37.4, 90, 0.091, 0.1, accent, 1, 3);
      put(0, 10.7, -37.3, 7, 1.72, 0.18, id % 8, 2);
    }
    if (id % 4 === 2)
      for (const s of [-1, 1]) {
        put(s * 12, 18, -32, 5, 1.25, 64, 0x334757);
        put(s * 9.43, 18.3, -32, 0.06, 0.12, 64, 0xff8045, 1, 3);
      }
    this.mesh.count = count;
    this.data.needsUpdate = true;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.front.needsUpdate = this.back.needsUpdate = true;
  }
}
export class City {
  blocks: Block[] = [];
  constructor(public scene: T.Scene) {}
  update(distance: number, range: number, density: number) {
    const first = Math.floor(distance / chunkSize) - 1;
    while (this.blocks.length < range) {
      const b = new Block();
      this.scene.add(b.mesh);
      this.blocks.push(b);
    }
    this.blocks.forEach((b, i) => (b.mesh.visible = i < range));
    for (let i = first; i < first + range; i++) {
      const b = this.blocks[(i + range) % range];
      if (b.id !== i) b.build(i, density);
      position(i * chunkSize, 0, 0, b.mesh.position).sub(origin);
    }
  }
}
