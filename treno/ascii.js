// Filtro ASCII di The Snow Remembers (thesnowremember/src/render.ts), con gli stessi valori.
// Differenze: neve e foschia cadono solo sullo sfondo, fuori dal treno in sezione,
// e i caratteri sono più piccoli, per gli schermi molto grandi.
import * as T from "./lib/three.min.js";

const SET = " .:;-~=+!*trox%#MW@";

export function asciiFilter(renderer) {
  const atlas = document.createElement("canvas");
  atlas.width = 24 * SET.length;
  atlas.height = 36;
  const ctx = atlas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.font = "bold 34px Consolas, monospace";
  ctx.textAlign = "center";
  [...SET].forEach((c, i) => ctx.fillText(c, 24 * i + 12, 28));

  const target = new T.WebGLRenderTarget(1, 1, { minFilter: T.LinearFilter });
  target.depthTexture = new T.DepthTexture(1, 1);
  const u = {
    map: { value: target.texture },
    depth: { value: target.depthTexture },
    atlas: { value: new T.CanvasTexture(atlas) },
    res: { value: new T.Vector2() },
    cell: { value: 7 },
    count: { value: SET.length },
    gain: { value: 1.09 },
    contrast: { value: 1.26 },
    time: { value: 0 },
    mist: { value: 0.065 },
    snow: { value: 1 },
    detail: { value: new T.Vector4(0.47, 0.12, 0.57, 0.27) },
  };
  const pass = new T.Scene();
  const quad = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  pass.add(
    new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms: u,
        vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}",
        fragmentShader: `
 uniform sampler2D map,atlas,depth;
 uniform vec4 detail;
 uniform vec2 res;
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
 float z=texture2D(depth,p).x;
 vec4 dif=z-vec4(texture2D(depth,p+dx*2.).x,texture2D(depth,p-dx*2.).x,texture2D(depth,p+dy*2.).x,texture2D(depth,p-dy*2.).x);
 l*=1.-detail.w*dot(smoothstep(vec4(.0015),vec4(.005),dif)*(1.-smoothstep(vec4(.009),vec4(.023),dif)),vec4(.37));
 l=(l-.32)*contrast+.32+edge*.21;
 float sky=step(.9999,z);
 l+=sky*mist*(.45+.4*sin(p.x*7.+sin(p.y*11.)+time*.41))*p.y;
 l+=sky*snow*max(flakes(id*cs,28.),flakes(id*cs,51.));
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

  return {
    resize(width, height) {
      renderer.setSize(width, height, false);
      u.res.value.set(width, height);
      u.cell.value = Math.max(5, Math.round(width / 420));
      target.setSize(Math.ceil(width * 0.8), Math.ceil(height * 0.8));
    },
    render(scene, camera, time) {
      u.time.value = time;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(pass, quad);
    },
  };
}
