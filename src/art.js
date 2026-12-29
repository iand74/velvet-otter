import * as T from 'three';
import {mergeGeometries} from '../lib/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from '../lib/geometries/RoundedBoxGeometry.js';
export const DRINKS=[{n:'Amber',c:'#ffab2e',d:'#a84a00'},{n:'Rose',c:'#ff4f86',d:'#8e0f43'},{n:'Mint',c:'#3df0b0',d:'#04705a'}];

// One merged, vertex-coloured mesh per body part keeps draw calls low on phones.
const col=new T.Color();
function part(g,c,p=[0,0,0],r=[0,0,0],s=[1,1,1]){
  g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(...s)));
  col.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([col.r,col.g,col.b],i*3);
  g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g}
const S=(r)=>new T.SphereGeometry(r,20,14),C=(a,b,h)=>new T.CylinderGeometry(a,b,h,18),K=(r,h)=>new T.ConeGeometry(r,h,14),P=(r,l)=>new T.CapsuleGeometry(r,l,6,16);
const fur=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.55});
fur.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=vec3(1.,.8,.55)*pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),3.5)*.4;\n#include <opaque_fragment>')};
// a dark outline keeps every character crisp against the room
const inkM=new T.MeshBasicMaterial({color:'#16080f',side:T.BackSide});inkM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*.022;')};
const eyes=(x,y,z,r=.055)=>[-1,1].flatMap(s=>[part(S(r),'#120b10',[s*x,y,z],[0,0,0],[1,1.2,.7]),part(S(r*.36),'#ffffff',[s*x+.018,y+.025,z+r*.62])]);
const cache={};
const KINDS={
 otter(){const f='#8a5534',c='#f0d6b4';return{
  body:[part(P(.3,.42),f,[0,.62,0]),part(P(.31,.26),'#8d1f3c',[0,.7,0]),part(S(.2),'#fff4e4',[0,.83,.2],[0,0,0],[.75,1,.55]),part(K(.08,.15),'#ffc23d',[-.09,.98,.29],[0,0,-1.57]),part(K(.08,.15),'#ffc23d',[.09,.98,.29],[0,0,1.57]),part(S(.045),'#ffe08a',[0,.98,.32]),
   part(new RoundedBoxGeometry(.42,.38,.08,2,.03),'#2b1a2e',[0,.45,.27]),part(P(.12,.65),f,[0,.24,-.5],[1.25,0,0],[1,1,.7]),part(P(.1,.08),f,[-.15,.1,.08],[1.57,0,0]),part(P(.1,.08),f,[.15,.1,.08],[1.57,0,0])],
  head:[part(S(.31),f,[0,.1,0],[0,0,0],[1.08,.92,1]),part(S(.17),c,[0,.01,.21],[0,0,0],[1.35,.85,.8]),part(S(.055),'#2a1518',[0,.09,.36],[0,0,0],[1.3,.85,.8]),part(S(.08),f,[-.27,.28,-.02]),part(S(.08),f,[.27,.28,-.02]),...eyes(.13,.16,.265),
   ...[-1,1].flatMap(s=>[-.12,.06,.22].map(a=>part(C(.006,.006,.3),'#fff1dd',[s*.27,.0+a*.25,.27],[0,s*.3,1.57+a*s])))],arm:f,sleeve:'#fff4e4'}},
 fox(){const f='#e06a26';return{body:[part(P(.3,.4),'#1f5a66',[0,.62,0]),part(S(.18),'#ffe9d2',[0,.88,.17],[0,0,0],[.8,.9,.6]),part(P(.15,.5),f,[.2,.4,-.42],[.9,0,.3]),part(S(.13),'#fff3e2',[.28,.62,-.68])],
  head:[part(S(.3),f,[0,.1,0]),part(K(.17,.34),'#ffe9d2',[0,.02,.32],[1.57,0,0]),part(S(.05),'#1b1014',[0,.03,.49]),part(K(.12,.3),f,[-.19,.4,0],[0,0,.2]),part(K(.12,.3),f,[.19,.4,0],[0,0,-.2]),part(K(.065,.2),'#3a1a1a',[-.19,.4,.055],[0,0,.2]),part(K(.065,.2),'#3a1a1a',[.19,.4,.055],[0,0,-.2]),...eyes(.13,.15,.255)],arm:'#1f5a66',sleeve:f}},
 frog(){const f='#5fae3f';return{body:[part(P(.34,.28),'#e8b23a',[0,.58,0]),part(S(.2),'#e9f2bd',[0,.72,.2],[0,0,0],[1,.9,.6])],
  head:[part(S(.33),f,[0,.02,.02],[0,0,0],[1.2,.78,1]),part(S(.12),f,[-.2,.27,.08]),part(S(.12),f,[.2,.27,.08]),...eyes(.2,.29,.17,.07),part(new T.TorusGeometry(.2,.018,8,20,Math.PI),'#1f4a18',[0,.02,.27],[.25,0,Math.PI]),part(C(.24,.26,.05),'#2a2140',[0,.4,-.05]),part(C(.16,.17,.2),'#2a2140',[0,.5,-.05])],arm:f,sleeve:'#e8b23a'}},
 heron(){const f='#8fa9c4';return{body:[part(P(.25,.5),'#5d3a7a',[0,.65,0]),part(C(.08,.12,.4),f,[0,1.2,0])],
  head:[part(S(.22),'#eef4fa',[0,.28,.02]),part(K(.07,.55),'#ffa62b',[0,.25,.42],[1.57,0,0]),part(K(.05,.42),'#1c2740',[0,.42,-.2],[-1.1,0,0]),part(S(.2),'#1c2740',[0,.36,-.03],[0,0,0],[1.02,.6,1]),...eyes(.13,.31,.16,.045)],arm:f,sleeve:'#5d3a7a'}},
 hedgehog(){const f='#e8c39a';const sp=[];for(let i=0;i<46;i++){const u=Math.acos(1-1.35*(i+.5)/46),v=i*2.4;const d=new T.Vector3(Math.sin(u)*Math.cos(v),Math.cos(u),Math.sin(u)*Math.sin(v)).applyAxisAngle(new T.Vector3(1,0,0),-1.05);const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d));sp.push(part(new T.ConeGeometry(.055,.26,6),i%3?'#5b3b2e':'#8a6248',[d.x*.34,d.y*.32+.1,d.z*.34],[e.x,e.y,e.z]))}
  return{body:[part(P(.32,.26),'#c03a4a',[0,.56,0]),part(S(.33),'#5b3b2e',[0,.6,-.12])],head:[part(S(.3),f,[0,.08,.03]),part(K(.13,.25),f,[0,.02,.33],[1.57,0,0]),part(S(.055),'#1b1014',[0,.03,.46]),...eyes(.13,.13,.29),...sp],arm:f,sleeve:'#c03a4a'}},
 badger(){return{body:[part(P(.34,.34),'#2f3f6e',[0,.62,0]),part(S(.18),'#f5efe6',[0,.84,.2],[0,0,0],[.7,.9,.6])],
  head:[part(S(.31),'#f3eee8',[0,.1,0]),part(S(.17),'#f3eee8',[0,.0,.25]),part(S(.055),'#15101a',[0,.04,.42]),...[-1,1].flatMap(s=>[part(S(.17),'#2a2630',[s*.17,.16,.09],[0,0,0],[.62,1.25,1.15]),part(S(.09),'#2a2630',[s*.24,.36,-.03]),part(S(.04),'#ffffff',[s*.15,.17,.275]),part(S(.024),'#120b10',[s*.145,.17,.31])])],arm:'#2f3f6e',sleeve:'#2a2630'}},
 rabbit(){const f='#e9dccf';return{body:[part(P(.29,.36),'#2f8f7a',[0,.6,0]),part(S(.12),'#ffffff',[0,.42,-.33])],head:[part(S(.29),f,[0,.1,0]),part(S(.13),'#fff8f0',[0,.0,.22],[0,0,0],[1.3,.85,.8]),part(S(.04),'#e0708a',[0,.07,.32]),part(P(.075,.36),f,[-.13,.55,-.02],[0,0,.14]),part(P(.075,.36),f,[.13,.55,-.02],[0,0,-.3]),part(P(.04,.3),'#eaa0a8',[-.13,.55,.045],[0,0,.14]),part(P(.04,.3),'#eaa0a8',[.13,.55,.045],[0,0,-.3]),...eyes(.12,.15,.245)],arm:f,sleeve:'#2f8f7a'}}
};
export const GUESTS=['fox','frog','heron','hedgehog','badger','rabbit'];
export function animal(k){
  if(!cache[k]){const d=KINDS[k]();cache[k]={b:mergeGeometries(d.body),h:mergeGeometries(d.head),a:mergeGeometries([part(P(.075,.26),d.sleeve,[0,-.15,0]),part(S(.095),d.arm,[0,-.36,0])])}}
  const c=cache[k],g=new T.Group(),m=q=>{const o=new T.Mesh(q,fur);o.castShadow=true;o.add(new T.Mesh(q,inkM));return o};
  const b=m(c.b),h=m(c.h),l=m(c.a),r=m(c.a);h.position.y=1.13;h.scale.setScalar(1.2);l.position.set(-.33,.95,.05);r.position.set(.33,.95,.05);l.rotation.z=-.35;r.rotation.z=.35;
  g.add(b,h,l,r);g.userData={h,l,r,b};return g}

// ---- drinks: three silhouettes, so colour is never the only clue
const glassM=new T.MeshPhysicalMaterial({color:'#eaf6ff',transparent:true,opacity:.26,roughness:.03,metalness:0,clearcoat:1,envMapIntensity:2.4,depthWrite:false,side:T.DoubleSide});
const L=a=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),24);
const GL=[L([[0,0],[.17,0],[.19,.05],[.2,.5],[.22,.52]]),L([[0,0],[.15,0],[.14,.02],[.025,.05],[.025,.24],[.1,.28],[.24,.42],[.25,.5]]),L([[0,0],[.12,0],[.13,.04],[.17,.68]])];
const LQ=[L([[0,.03],[.165,.03],[.185,.4],[0,.4]]),L([[0,.27],[.09,.29],[.215,.42],[0,.42]]),L([[0,.03],[.11,.03],[.145,.54],[0,.54]])];
const top=[()=>mergeGeometries([part(S(.1),'#fff6df',[0,.43,0],[0,0,0],[1.85,.6,1.85]),part(S(.08),'#fff6df',[.08,.48,.05]),part(S(.07),'#fff6df',[-.07,.48,-.04]),part(new T.TorusGeometry(.13,.028,8,16),'#ffe9c0',[.24,.25,0])]),
 ()=>mergeGeometries([part(S(.06),'#c4123f',[.05,.45,.02]),part(C(.008,.008,.42),'#ffd27a',[-.06,.52,0],[0,0,.6])]),
 ()=>mergeGeometries([part(S(.09),'#2f9c4a',[.05,.62,0],[0,0,.5],[1.2,.4,.8]),part(S(.08),'#54c46a',[-.05,.66,.03],[0,0,-.6],[1.2,.4,.8]),part(C(.014,.014,.6),'#ffffff',[-.05,.6,-.04],[0,0,.18])])].map(f=>f());
const topM=new T.MeshStandardMaterial({vertexColors:true,roughness:.5});
const liq=DRINKS.map(d=>new T.MeshPhysicalMaterial({color:d.c,emissive:d.c,emissiveIntensity:.4,roughness:.15,clearcoat:1}));
export function drink(k,full=true){const g=new T.Group();const o=new T.Mesh(GL[k],glassM);o.renderOrder=2;g.add(o);
  if(full){g.add(new T.Mesh(LQ[k],liq[k]),new T.Mesh(top[k],topM))}else{const r=new T.Mesh(LQ[k],liq[k]);r.scale.y=.12;r.position.y=k===1?.24:.02;g.add(r)}
  const s=new T.Mesh(blobG,blobM);s.rotation.x=-Math.PI/2;s.position.y=.006;g.add(s);return g}
const bc=document.createElement('canvas');bc.width=bc.height=64;{const x=bc.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(0,0,0,.65)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,64,64)}
const blobG=new T.PlaneGeometry(.75,.75),blobM=new T.MeshBasicMaterial({map:new T.CanvasTexture(bc),transparent:true,depthWrite:false});
export function coin(){const m=new T.Mesh(coinG,coinM);m.rotation.x=Math.PI/2;const g=new T.Group();g.add(m);return g}
const coinG=new T.CylinderGeometry(.17,.17,.05,24),coinM=new T.MeshStandardMaterial({color:'#ffd24a',metalness:1,roughness:.22,emissive:'#7a4600',emissiveIntensity:.6});

// flat icon with the same silhouette, for buttons and order bubbles
export function icon(x,k,cx,cy,s){const d=DRINKS[k];x.save();x.translate(cx,cy);x.scale(s,s);x.lineJoin='round';x.lineWidth=5;x.strokeStyle=d.d;x.fillStyle=d.c;x.beginPath();
  if(k===0){x.strokeRect(17,-16,14,28);x.roundRect(-22,-24,40,54,6);x.fill();x.stroke();x.fillStyle='#fff6df';x.beginPath();for(const[a,b,r]of[[-16,-26,11],[-2,-31,13],[12,-26,11]]){x.moveTo(a+r,b);x.arc(a,b,r,0,7)}x.fill()}
  else if(k===1){x.moveTo(-32,-28);x.quadraticCurveTo(-24,8,0,8);x.quadraticCurveTo(24,8,32,-28);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(0,8);x.lineTo(0,32);x.moveTo(-17,33);x.lineTo(17,33);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(9,-28,8,0,7);x.fill()}
  else{x.moveTo(-19,-28);x.lineTo(-12,33);x.lineTo(12,33);x.lineTo(19,-28);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(3,-10);x.lineTo(14,-46);x.stroke();x.fillStyle='#1f9a55';x.beginPath();x.ellipse(-8,-34,13,6,.5,0,7);x.fill()}
  x.restore()}
const bub=[];
export function bubble(k){if(!bub[k]){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fffaf0';x.beginPath();x.roundRect(10,6,108,98,30);x.fill();x.beginPath();x.moveTo(48,100);x.lineTo(64,126);x.lineTo(80,100);x.fill();icon(x,k,k?64:60,59,1.02);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;bub[k]=new T.SpriteMaterial({map:t,depthTest:false,toneMapped:false,color:'#eeeeee'})}
  const s=new T.Sprite(bub[k]);s.renderOrder=9;return s}

// ---- room
function canvasTex(w,h,f,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}
const wood=(a,b)=>(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);for(let i=0;i<150;i++){x.strokeStyle=b;x.globalAlpha=.05+Math.random()*.22;x.lineWidth=.6+Math.random()*2.6;const y=Math.random()*h,q=Math.random()*9;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+q,w*.6,y-q,w,y);x.stroke()}x.globalAlpha=1};
const SKY=`varying vec2 v;uniform float t,wx;uniform vec3 a,b,c;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
vec3 city(vec2 p){vec3 s=mix(b,a,smoothstep(.0,.75,p.y));vec2 m=p-vec2(1.15,.58);s+=vec3(1.,.93,.78)*(smoothstep(.075,.068,length(m))+.22*exp(-length(m)*7.));
 vec2 q=p*70.;s+=step(.985,h(floor(q)))*(.5+.5*sin(t*2.+h(floor(q))*40.))*smoothstep(.2,.6,p.y)*smoothstep(.4,.0,length(fract(q)-.5));
 for(int i=0;i<2;i++){float f=float(i),w=9.+f*5.,id=floor(p.x*w+f*3.),H=.12+h(vec2(id,f))*(.36-f*.16);if(p.y<H){vec3 k=mix(b*.35,a*.25,f*.8);vec2 z=vec2(fract(p.x*w+f*3.)*5.,p.y*46.);float o=step(.62,h(floor(z)+id*7.));o*=step(.2,fract(z.x))*step(.3,fract(z.y))*step(.5,z.x)*step(z.x,4.5);s=k+o*mix(c,vec3(1.,.72,.35),h(floor(z)+3.))*(.8-f*.1);}}return s;}
void main(){vec2 p=v*vec2(3.,1.);float r=.26;vec3 s;if(p.y>r)s=city(vec2(p.x,(p.y-r)*1.3));else{float d=r-p.y;p.x+=sin(p.y*150.+t*1.6)*.012*(1.+d*5.)+sin(p.y*61.-t)*.01;s=city(vec2(p.x,d*1.7))*.62+b*.05;}
 if(wx>.5&&wx<1.5){vec2 q=vec2(v.x*150.+v.y*9.,v.y*5.+t*3.);float n=h(vec2(floor(q.x),3.));s+=.14*step(.7,n)*smoothstep(.75,1.,fract(q.y+n*9.));}
 if(wx>1.5&&wx<2.5){for(int i=0;i<9;i++){float f=float(i);vec2 q=vec2(fract(h(vec2(f,1.))+t*.006*(1.+f*.2))*3.,.36+fract(h(vec2(f,2.))+t*.012)*.6);float d=length((v*vec2(3.,1.)-q)*vec2(1.,.75));s+=vec3(1.,.5,.15)*(smoothstep(.022,.012,d)+.2*exp(-d*28.));}}
 if(wx>2.5){for(int i=0;i<3;i++){float f=float(i);vec2 q=v*vec2(3.,1.)*(11.+f*8.)+vec2(sin(t*.5+f)*.7,t*(.7+f*.35));vec2 g=floor(q);s+=.75*smoothstep(.13,.03,length(fract(q)-.2-.6*vec2(h(g),h(g+7.))));}}
 gl_FragColor=vec4(s,1.);
 #include <colorspace_fragment>
}`;
export const VENUES=[
 {n:'Riverside dusk',a:'#22114f',b:'#ff7a5c',c:'#ffd27a',led:'#ff8a3c',neon:'#ff5d8f',w:0},
 {n:'Rain on the roof',a:'#071a3a',b:'#1b6f8f',c:'#7be8ff',led:'#22d3e8',neon:'#38e0ff',w:1},
 {n:'Lantern festival',a:'#1a0b3d',b:'#8a2f7a',c:'#ffb35c',led:'#e94bd0',neon:'#ffb52e',w:2},
 {n:'First snow',a:'#0c2350',b:'#7fa8d8',c:'#ffe2a8',led:'#7da2ff',neon:'#ff6a5e',w:3}];
export function room(o){ // o: {lanes,L,gap,venue}
  const g=new T.Group(),V=VENUES[o.venue],X=o.L/2,zs=[],up=[],led=[];
  const add=(q,m,p,r,sh)=>{const e=new T.Mesh(q,m);if(p)e.position.set(...p);if(r)e.rotation.set(...r);if(sh)e.castShadow=true;g.add(e);return e};
  const z0=-(o.lanes-1)*o.gap/2,back=z0-4.6;for(let i=0;i<o.lanes;i++)zs.push(z0+i*o.gap);
  const floor=add(new T.PlaneGeometry(70,60),new T.MeshPhysicalMaterial({map:canvasTex(512,512,(x,w,h)=>{x.fillStyle='#1c1016';x.fillRect(0,0,w,h);for(let i=-1;i<9;i++)for(let j=-1;j<17;j++){x.save();x.translate(i*64+(j%2?32:0),j*32);x.rotate(j%2?.785:-.785);x.fillStyle=`hsl(${14+Math.random()*8} 38% ${9+Math.random()*3}%)`;x.fillRect(-44,-10,86,20);x.restore()}},14,12),roughness:.32,clearcoat:.6,clearcoatRoughness:.4,envMapIntensity:.55}),[0,0,0],[-Math.PI/2,0,0]);floor.receiveShadow=true;
  const topM=new T.MeshPhysicalMaterial({map:canvasTex(1024,128,wood('#74381d','#2a0f08'),Math.max(1,o.L/7),1),roughness:.42,clearcoat:.6,clearcoatRoughness:.42,envMapIntensity:1.1});
  const sideM=new T.MeshStandardMaterial({map:canvasTex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){const q=x.createLinearGradient(i*32,0,i*32+32,0);q.addColorStop(0,'#160a18');q.addColorStop(.5,'#5a2140');q.addColorStop(1,'#160a18');x.fillStyle=q;x.fillRect(i*32,0,32,h)}},o.L/1.6,1),roughness:.55});
  const brass=new T.MeshStandardMaterial({color:'#e8b45a',metalness:1,roughness:.22});
  zs.forEach((z,i)=>{
    const c=add(new RoundedBoxGeometry(o.L+.7,.12,.86,3,.05),topM,[0,1,z],0,1);c.receiveShadow=true;
    const s=add(new T.BoxGeometry(o.L+.4,.94,.6),sideM,[0,.47,z],0,1);s.receiveShadow=true;
    const lm=new T.MeshBasicMaterial({color:V.led});lm.userData.base=new T.Color(V.led);led.push(lm);add(new T.BoxGeometry(o.L+.5,.06,.04),lm,[0,.9,z+.43]);
    add(C(.03,.03,o.L+.4),brass,[0,.18,z+.46],[0,0,Math.PI/2]);
    // taps
    const tx=X+.12;add(C(.07,.1,.62),brass,[tx,1.36,z-.24],0,1);add(new RoundedBoxGeometry(.18,.18,.8,2,.07),brass,[tx,1.72,z-.1],0,1);
    for(let k=0;k<o.kinds;k++)add(P(.07,.22),new T.MeshPhysicalMaterial({color:DRINKS[k].c,emissive:DRINKS[k].c,emissiveIntensity:.5,clearcoat:1}),[tx,1.98,z-.35+k*.25]);
    // doorway glow where guests come in
    add(new T.PlaneGeometry(1.1,.9),new T.MeshBasicMaterial({color:V.led,transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false}),[-X-.45,.02,z-.85],[-Math.PI/2,0,0]);
  });
  const sky=new T.ShaderMaterial({uniforms:{t:{value:0},wx:{value:V.w},a:{value:new T.Color(V.a)},b:{value:new T.Color(V.b)},c:{value:new T.Color(V.c)}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKY,toneMapped:false});
  const W=Math.max(30,o.L*2.4);add(new T.PlaneGeometry(W,W/3),sky,[0,W/6-1.6,back-1.6]);up.push(t=>sky.uniforms.t.value=t);
  const dark=new T.MeshStandardMaterial({color:'#1a0d1c',roughness:.4,metalness:.4});
  add(new T.BoxGeometry(W,.7,.3),sideM,[0,.35,back]);add(new T.BoxGeometry(W,.08,.5),brass,[0,.72,back]);
  for(let x=-W/2;x<=W/2;x+=3)add(new T.BoxGeometry(.12,9,.12),dark,[x,4.5,back],0);
  // neon sign, drawn for this bar
  const neon=canvasTex(1024,300,(x,w,h)=>{x.textAlign='center';x.font='110px Limelight, "Josefin Sans", serif';x.lineJoin='round';for(const[l,a]of[[26,.12],[12,.28]]){x.lineWidth=l;x.globalAlpha=a;x.strokeStyle=V.neon;x.strokeText('Velvet Otter',w/2,180)}x.globalAlpha=1;x.lineWidth=6;x.strokeStyle=V.neon;x.strokeText('Velvet Otter',w/2,180);x.fillStyle='#fff5ea';x.fillText('Velvet Otter',w/2,180);x.beginPath();x.moveTo(180,235);x.bezierCurveTo(400,275,600,205,850,240);x.stroke()});
  const nw=Math.min(o.L*.62,7.5),sg=add(new T.PlaneGeometry(nw,nw*.293),new T.MeshBasicMaterial({map:neon,transparent:true,depthWrite:false,toneMapped:false}),[o.L*.14,3.05,back+.35]);up.push((t,b)=>sg.material.color.setScalar(1.05+.35*Math.max(0,1-b*3)));
  // string lights
  const N=26,bulbs=new T.InstancedMesh(S(.07),new T.MeshBasicMaterial({color:'#ffcf87',toneMapped:false}),N),M=new T.Matrix4();for(let i=0;i<N;i++){const u=i/(N-1);bulbs.setMatrixAt(i,M.makeTranslation((u-.5)*W*.8,4.6-Math.abs(Math.sin(u*Math.PI*4))*.7,back+.7))}g.add(bulbs);
  // the band
  const st=new T.Group();st.position.set(-o.L*.27,0,back+1.35);g.add(st);const sa=(q,m,p,r)=>{const e=new T.Mesh(q,m);e.position.set(...p);if(r)e.rotation.set(...r);e.castShadow=true;st.add(e);return e};
  sa(new RoundedBoxGeometry(5,.24,2,2,.06),dark,[0,.12,0]);const blk=new T.MeshPhysicalMaterial({color:'#0d0a12',roughness:.15,clearcoat:1});
  sa(new RoundedBoxGeometry(1.5,1.05,.5,2,.05),blk,[-1.35,.78,.25]);sa(new T.BoxGeometry(1.35,.05,.25),new T.MeshStandardMaterial({color:'#fff6e8'}),[-1.35,.95,-.08]);
  const pn=animal('badger'),ba=animal('frog'),sx=animal('fox');pn.position.set(-1.35,.4,-.4);ba.position.set(.45,.24,-.2);sx.position.set(1.7,.24,.1);st.add(pn,ba,sx);
  const bw=new T.MeshPhysicalMaterial({color:'#9a4a1c',roughness:.3,clearcoat:1});for(const[y,r]of[[.62,.3],[1.05,.22]])sa(S(r),bw,[.75,y,.12],[0,0,0]).scale.z=.45;sa(C(.035,.035,1),dark,[.75,1.55,.12]);
  const hn=new T.Group();hn.position.set(1.7,1.05,.42);hn.rotation.x=.5;st.add(hn);for(const[q,p,r]of[[C(.03,.05,.6),[0,-.1,0],[0,0,0]],[new T.TorusGeometry(.1,.05,8,14,Math.PI),[0,-.4,.1],[0,1.57,Math.PI]],[new T.CylinderGeometry(.16,.06,.26,16,1,true),[0,-.28,.21],[.15,0,0]]]){const e=new T.Mesh(q,new T.MeshStandardMaterial({color:'#ffc95c',metalness:1,roughness:.2,side:T.DoubleSide}));e.position.set(...p);e.rotation.set(...r);hn.add(e)}
  up.push((t,b,n)=>{const k=Math.sin(b*Math.PI);[pn,ba,sx].forEach((a,i)=>{a.userData.h.rotation.x=k*.16;a.userData.h.rotation.z=Math.sin((n+b)*Math.PI/2+i)*.1;a.userData.b.scale.y=1+k*.03});pn.userData.l.rotation.x=-1.2+k*.3;pn.userData.r.rotation.x=-1.2-k*.3;ba.userData.r.rotation.x=-.9+k*.5;ba.userData.l.rotation.x=-1.9;sx.userData.l.rotation.x=-1.1;sx.userData.r.rotation.x=-1;hn.rotation.x=.5-k*.18});
  // lights
  g.add(new T.HemisphereLight('#ffe6d8','#4a2438',1.0));
  const key=new T.DirectionalLight('#ffe0b8',2.5);key.position.set(5,13,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);const r=Math.max(X+3,o.lanes*o.gap/2+4);Object.assign(key.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:36});key.shadow.bias=-.0006;key.shadow.normalBias=.03;key.shadow.radius=4;g.add(key);
  for(const[x,z,c]of[[-X,0,V.led],[X,z0,V.neon],[-o.L*.25,back+2,'#ffb060']]){const p=new T.PointLight(c,13,14,1.5);p.position.set(x,3.2,z);g.add(p)}
  return{g,zs,up,led,back,key}}
