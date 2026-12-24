import { generate, origin, position, align, direction, tunnels } from "./path";
import { CrashFX } from "./crash";
import { Chase } from "./chase";
import { seed } from "./game";
import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import fragmentShader from "./road.frag?raw";
import { studio, halo } from "./art";
import { City } from "./city";
import { coupe, shadow } from "./car";
import { Race, random } from "./game";
import { Fleet } from "./traffic";
export const presets = [
  [65, 5, 1, 650, 0, 0, 0],
  [90, 7, 2, 2100, 1, 512, 1],
  [100, 10, 4, 5200, 1, 1024, 1],
];
export const settings = [...presets[2]];
const renderer = new T.WebGLRenderer({ powerPreference: "high-performance" });
renderer.info.autoReset = false;
document.body.prepend(renderer.domElement);
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.03;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(61, 1, 0.32, 780);
scene.environment = studio();
scene.environmentIntensity = 2.25;
scene.background = new T.Color(0x416073);
scene.fog = new T.FogExp2(0x416073, 0.009);
scene.add(new T.HemisphereLight(0xbdefff, 0x293137, 2.25));
const key = new T.DirectionalLight(0xffdbc2, 2.4);
key.position.set(6, 12, -5);
scene.add(key);
const city = new City(scene),
  hero = coupe(),
  shade = shadow(hero.car),
  fleet = new Fleet(scene);
scene.add(hero.car);
export const fleetStats = () => fleet.stats();
generate(seed);
export const cameraFinite = () =>
  [...camera.matrixWorld.elements, ...camera.projectionMatrix.elements].every(
    Number.isFinite,
  );
const chase = new Chase();
const deck = new T.PlaneGeometry(20, 760, 1, 380);
const vertices = deck.attributes.position;
const road = new Reflector(deck, {
  multisample: 0,
  textureWidth: 1024,
  textureHeight: 576,
  shader: {
    uniforms: {
      textureMatrix: { value: null },
      tDiffuse: { value: null },
      color: { value: null },
      travel: { value: 0 },
      reflection: { value: 1 },
      tail: { value: new T.Vector2() },
    },
    vertexShader: `
 uniform mat4 textureMatrix;varying vec4 mirror;varying vec3 world;varying vec2 track;
 void main(){track=vec2(uv.x*20.-10.,20.-uv.y*760.);mirror=textureMatrix*vec4(position,1.);world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader,
  },
});
road.rotation.x = -Math.PI * 0.5;
road.frustumCulled = false;
const inv = new T.Quaternion(),
  point = new T.Vector3();
function bend(s: number) {
  position(s, 0, 0, origin);
  const { yaw, pitch } = direction(s);
  road.rotation.set(pitch - Math.PI / 2, yaw, 0, "YXZ");
  inv.copy(road.quaternion).invert();
  for (let i = 0; i <= 380; i++)
    for (let j = 0; j < 2; j++) {
      position(s + 740 - i * 2, j * 20 - 10, 0, point)
        .sub(origin)
        .applyQuaternion(inv);
      vertices.setXYZ(i * 2 + j, point.x, point.y, point.z);
    }
  vertices.needsUpdate = true;
}
scene.add(road);
const reflect = road.onBeforeRender;
const uniforms = (road.material as T.ShaderMaterial).uniforms;
const lamps = Array.from({ length: 18 }, (_, i) =>
  halo(scene, i % 2 ? 7.57 : -7.57, 8.84, 0, 0xffecd4, 8, 7),
);
const rand = random(31);
const rain = new T.BufferGeometry(),
  drops = new Float32Array(5200 * 6);
rain.setAttribute("position", new T.BufferAttribute(drops, 3));
const streaks = new T.LineSegments(
  rain,
  new T.LineBasicMaterial({
    color: 0xbce4f9,
    transparent: true,
    opacity: 0.089,
    depthWrite: false,
  }),
);
streaks.frustumCulled = false;
scene.add(streaks);
const spray = new T.BufferGeometry(),
  mist = new Float32Array(420 * 3);
spray.setAttribute("position", new T.BufferAttribute(mist, 3));
const water = new T.Points(
  spray,
  new T.PointsMaterial({
    color: 0xd9e4ed,
    size: 0.022,
    opacity: 0.35,
    transparent: true,
    depthWrite: false,
  }),
);
water.frustumCulled = false;
scene.add(water);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new T.Vector2(800, 450), 0.32, 0.36, 0.91);
composer.addPass(bloom);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, speed: { value: 0 } },
  vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform float speed;
 void main(){
 vec2 a=v-.5;
 float r=dot(a,a);
 vec3 c=texture2D(tDiffuse,v).rgb;
 for(int i=1;i<=4;i++)c+=texture2D(tDiffuse,v-a*float(i)*r*.009*speed).rgb;
 c*=.2*(1.09-.98*r);
 gl_FragColor=vec4(c*vec3(.98,1.,1.04),1.);
 }`,
});
composer.addPass(grade);
composer.addPass(new OutputPass());
export function resize() {
  const [scale, , , particles, , ref, post] = settings;
  const w = Math.round((innerWidth * scale) / 100),
    h = Math.round((innerHeight * scale) / 100);
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  camera.aspect = w / h;
  road.onBeforeRender = ref ? reflect : () => {};
  uniforms.reflection.value = ref;
  road
    .getRenderTarget()
    .setSize(ref || 1, Math.max(1, Math.round((ref * h) / w)));
  bloom.enabled = grade.enabled = !!post;
  rain.setDrawRange(0, particles * 2);
  spray.setDrawRange(0, Math.floor(particles * 0.08));
  for (const b of city.blocks) b.id = NaN;
}
window.addEventListener("resize", resize);
resize();
const fx = new CrashFX(scene, hero.wheels, hero.panels);
export function draw(g: Race, dt: number, idle: boolean, braking: boolean) {
  const { x, distance, speed, vx } = g;
  bend(distance);
  align(hero.car, distance, x);
  hero.car.rotateY(g.yawOffset);
  hero.car.rotateZ(-Math.max(-12, Math.min(12, vx)) * 0.006);
  hero.under.visible = g.dead;
  fx.update(g, hero.car);
  chase.update(camera, g, dt, idle);
  hero.wheels.forEach((w) => (w.rotation.y = distance / 0.35));
  hero.brake.color.setHex(0xff1022).multiplyScalar(braking ? 15 : 2);
  shade.visible = !!settings[4] && !g.dead;
  scene.environmentRotation.y = 0.22 * Math.sin(distance * 0.08) + vx * 0.02;
  city.update(distance, settings[1], settings[2]);
  fleet.update(g, !!settings[4], camera, settings[3]);
  uniforms.travel.value = distance % 14400;
  uniforms.tail.value.set(x, g.dead ? 0 : braking ? 2 : 1);
  lamps.forEach((s, i) =>
    align(
      s,
      Math.floor(distance / 16) * 16 + 16 * Math.floor(i / 2),
      i % 2 ? 7.57 : -7.57,
      8.84,
    ),
  );
  for (let i = 0; i < settings[3] * 6; i += 6) {
    if (!drops[i + 1] || drops[i + 1] < 0 || drops[i + 2] > 7) {
      drops[i] = rand() * 25 - 12.5;
      drops[i + 1] = rand() * 10;
      drops[i + 2] = 7 - rand() * 39;
    }
    drops[i + 1] -= dt * 14;
    drops[i + 2] += dt * speed;
    drops[i + 3] = drops[i] + 0.024;
    drops[i + 4] = drops[i + 1] - 0.112;
    drops[i + 5] = drops[i + 2] + speed * 0.004;
  }
  rain.attributes.position.needsUpdate = true;
  streaks.visible = !tunnels(distance);
  align(water, distance, 0);
  water.visible = !idle && !g.dead;
  for (let i = 0; dt > 0 && i < mist.length; i += 3) {
    const a = rand();
    mist[i] = x + (i % 2 ? 1 : -1) * (0.9 + (rand() - 0.34) * a);
    mist[i + 1] = rand() * a * 0.009 * speed;
    mist[i + 2] = 1.57 + a * 2.9;
  }
  spray.attributes.position.needsUpdate = true;
  grade.uniforms.speed.value = idle ? 0 : speed / 80;
  renderer.info.reset();
  composer.render();
  return renderer.info;
}
