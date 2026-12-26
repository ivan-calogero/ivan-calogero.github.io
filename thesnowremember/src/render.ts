import * as T from "three";
export const defaults = {
  ascii: true,
  // One point smaller on phones, so details stay readable.
  size: matchMedia("(pointer: coarse)").matches ? 6 : 7,
  set: " .:;-~=+!*trox%#MW@",
  contrast: 1.26,
  brightness: 1.09,
  snow: 1,
  fog: 0.065,
  lights: 1,
  zoom: 1,
  tilt: 32,
  speed: 3.1,
  shoulder: 0.47,
  local: 0.12,
  stable: 0.57,
  occlusion: 0.27,
};
export const presets = {
  "Fase 1": { ...defaults, shoulder: 0, local: 0, stable: 0, occlusion: 0 },
  Neve: defaults,
  Argento: {
    ...defaults,
    size: 6,
    contrast: 1.41,
    brightness: 1.16,
    set: " .,:;!+*xX%#&WM@",
    local: 0.24,
    shoulder: 0.64,
    stable: 0.74,
  },
};
export const cfg = {
  ...defaults,
  ...JSON.parse(localStorage.getItem("noir-v1") || "{}"),
} as typeof defaults;
export const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 95);
const renderer = new T.WebGLRenderer({
  antialias: false,
  preserveDrawingBuffer: true,
});
document.body.prepend(renderer.domElement);
renderer.info.autoReset = false;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
scene.background = new T.Color(0x16181a);
const fog = (scene.fog = new T.Fog(0x55585a, 36, 55));
const target = new T.WebGLRenderTarget(1, 1, { minFilter: T.LinearFilter });
const atlas = document.createElement("canvas"),
  ctx = atlas.getContext("2d")!;
const tex = new T.CanvasTexture(atlas);
let last = "";
function glyphs() {
  last = cfg.set;
  atlas.width = 24 * last.length;
  atlas.height = 36;
  ctx.fillStyle = "white";
  ctx.font = "bold 34px Consolas, monospace";
  ctx.textAlign = "center";
  for (let i = 0; i < last.length; i++) ctx.fillText(last[i], 24 * i + 12, 28);
  tex.needsUpdate = true;
}
const u = {
  map: { value: target.texture },
  atlas: { value: tex },
  res: { value: new T.Vector2() },
  cell: { value: 6 },
  count: { value: 1 },
  gain: { value: 1 },
  contrast: { value: 1 },
  time: { value: 0 },
  mist: { value: 0 },
  snow: { value: 0 },
  detail: { value: new T.Vector4() },
  depth: { value: (target.depthTexture = new T.DepthTexture(1, 1)) },
};
const pass = new T.Scene(),
  quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
pass.add(
  new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: `
 uniform sampler2D map,atlas,depth;
 uniform vec4 detail;
 uniform vec2 res,center;
 uniform float cell,count,gain,contrast,time,mist,snow;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float lum(vec2 p){return sqrt(max(0.,texture2D(map,p).g));}
 float flakes(vec2 p,float s){
 vec2 a=p/s+vec2(time*.67,time*1.52);
 a.x+=.38*sin(time*1.5+a.y*.4);
 vec2 id=floor(a);float h=hash(id);
 vec2 d=(fract(a)-.2-.6*vec2(hash(id+3.),hash(id+7.)))*s;
 return step(h,snow*.31)*(1.-smoothstep(.0,2.4+s*.016,length(d*vec2(1.,.72))));}
 void main(){
 vec2 xy=gl_FragCoord.xy,cs=vec2(floor(cell*.7+.5),cell);
 vec2 uv=xy/res,id=floor(xy/cs),p=(id+.5)*cs/res,d=cs/res*.32;
 float a=lum(p-d),b=lum(p+d),c=lum(p+vec2(d.x,-d.y)),e=lum(p+vec2(-d.x,d.y));
 float edge=max(abs(a-b),abs(c-e));
 float l=(a+b+c+e+lum(p)*2.)/6.;
 vec2 dx=vec2(cs.x/res.x,0.),dy=vec2(0.,cs.y/res.y);
 float vicinity=(lum(p+dx)+lum(p-dx)+lum(p+dy)+lum(p-dy))*.25;
 l+=detail.y*(l-vicinity);
 if(detail.w>0.){
 float z=texture2D(depth,p).x;
 vec4 dif=z-vec4(texture2D(depth,p+dx*2.).x,texture2D(depth,p-dx*2.).x,texture2D(depth,p+dy*2.).x,texture2D(depth,p-dy*2.).x);
 l*=1.-detail.w*dot(smoothstep(vec4(.0015),vec4(.005),dif)*(1.-smoothstep(vec4(.009),vec4(.023),dif)),vec4(.37));
 }
 l=(l-.32)*contrast+.32+edge*.21;
 l+=mist*(.45+.4*sin(p.x*7.+sin(p.y*11.)+time*.41))*p.y;
 l+=snow*max(flakes(id*cs,28.),flakes(id*cs,51.));
 l=max(l*gain,0.);l=clamp(mix(l,.68+.32*(1.-exp(-max(0.,l-.68)*2.55)),detail.x*step(.68,l)),0.,1.);
 float idx=floor(l*(count-1.)+.5);
 vec2 q=fract(xy/cs);
 float ink=texture2D(atlas,vec2((idx+q.x)/count,q.y)).a;
 float fidx=l*(count-1.);
 float adjacent=clamp(idx+sign(fidx-idx),0.,count-1.);
 ink=mix(ink,texture2D(atlas,vec2((adjacent+q.x)/count,q.y)).a,detail.z*abs(fidx-idx));
 float f=l*(.19+.38*l)+ink*(.44+.62*l);
 f*=1.-.59*dot(uv-.5,uv-.5);
 f+=(hash(xy+floor(time*13.))-.5)*.045;
 gl_FragColor=vec4(vec3(.016,.022,.028)+vec3(.99,1.,.99)*f,1.);
 }`,
    }),
  ),
);
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  u.res.value.set(innerWidth, innerHeight);
  target.setSize(Math.ceil(innerWidth * 0.8), Math.ceil(innerHeight * 0.8));
}
resize();
window.addEventListener("resize", resize);
export function draw(
  x: number,
  z: number,
  span: number,
  inside: boolean,
  time: number,
  title: boolean,
  north = false,
) {
  if (cfg.set !== last) glyphs();
  const h = span / cfg.zoom / 2,
    w = (h * innerWidth) / innerHeight;
  Object.assign(camera, { left: -w, right: w, top: h, bottom: -h });
  const t = ((title ? 22 : cfg.tilt - (north ? 5 : 0)) * Math.PI) / 180,
    r = 36 * Math.cos(t);
  camera.position.set(x + r * 0.51, 36 * Math.sin(t), z + r * 0.86);
  camera.lookAt(x, 0, z);
  camera.updateProjectionMatrix();
  fog.near = inside ? 55 : 35;
  fog.far = fog.near + 1.15 / Math.max(cfg.fog, 0.001);
  renderer.info.reset();
  renderer.setRenderTarget(cfg.ascii ? target : null);
  renderer.render(scene, camera);
  if (cfg.ascii) {
    u.detail.value.set(cfg.shoulder, cfg.local, cfg.stable, cfg.occlusion);
    u.cell.value = cfg.size;
    u.count.value = last.length;
    u.contrast.value = cfg.contrast;
    u.gain.value = cfg.brightness;
    u.time.value = time;
    u.snow.value = inside
      ? 0
      : cfg.snow * (1 + 0.34 * Math.pow(0.5 + 0.5 * Math.sin(time * 0.57), 6));
    u.mist.value = inside ? 0 : cfg.fog;
    renderer.setRenderTarget(null);
    renderer.render(pass, quadCam);
  }
  return renderer.info.render;
}
