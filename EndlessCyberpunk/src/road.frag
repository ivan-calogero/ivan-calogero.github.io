uniform sampler2D tDiffuse;
uniform float travel,reflection;
uniform vec2 tail;
varying vec4 mirror;
varying vec3 world;
varying vec2 track;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
 vec2 p=track-vec2(0,travel);
 float d=distance(cameraPosition,world);
 float x=abs(p.x);
 float lane=abs(mod(p.x,3.8)-1.9);
 float grain=noise(p*95.);
 float patches=noise(p*vec2(1.7,.54))*.55+.3*noise(p*6.)+.15*grain;
 float rough=smoothstep(.31,.67,patches);
 float lines=max(step(abs(x-9.17),.083),step(lane,.071)*step(mod(p.y,9.),3.8));
 float lamp=pow(.5+.5*cos(p.y*.392699),3.)*exp(-abs(x-7.)*.37);
 vec3 base=vec3(.014,.023,.029)*(.43+grain+lamp*3.)*(.46+rough);
 base+=mix(vec3(.39,.46,.48),vec3(.97,.41,.035),step(8.,x))*lines*(.35+grain)*(.38+lamp);
 vec2 slope=vec2(noise(p*vec2(19.,48.)),grain)-.5;
 slope+=.5*(noise(p*vec2(4.,15.))-.5);
 vec2 uv=mirror.xy/mirror.w+slope*vec2(.027,.083)*(.12+rough)*min(1.,13./d);
 float fresnel=pow(1.-clamp(cameraPosition.y/d,0.,1.),4.);
 vec3 refl=vec3(.045,.09,.11);
 if(reflection>.5){
 refl=texture2D(tDiffuse,uv).rgb*.5;
 refl+=.25*(texture2D(tDiffuse,uv+vec2(.001,.008)*rough).rgb+texture2D(tDiffuse,uv-vec2(.001,.008)*rough).rgb);
 }
 vec3 col=base+refl*(.16+.63*fresnel)*(1.-rough*.61);
 float rear=abs(abs(track.x-tail.x)-.72+grain*.2-.1);
 col+=vec3(.56,.002,.013)*exp(-rear*5.-abs(track.y-2.32)*.92)*(.2+grain)*tail.y;
 col+=vec3(.07,.105,.115)*exp(-abs(track.y+6.)*.29-abs(track.x-tail.x)*.42);
 col*=1.-.94*(1.-smoothstep(.76,1.53,abs(track.x-tail.x)))*(1.-smoothstep(1.43,2.68,abs(track.y)));
 gl_FragColor=vec4(mix(col,vec3(.058,.115,.173),smoothstep(42.,300.,d)),1.);
}
