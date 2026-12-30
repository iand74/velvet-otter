import * as T from 'three';
import {RoomEnvironment} from '../lib/environments/RoomEnvironment.js';
import {animal,drink,coin,bubble,room,icon,DRINKS,GUESTS,VENUES,venue} from './art.js';
import {Sound} from './audio.js';
import {check,apply,VERSION} from './update.js';
const $=i=>document.getElementById(i),R=Math.random,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const snd=new Sound();
const NIGHTS=[
 {lanes:3,kinds:1,quota:12,speed:.05,every:3.1,twice:0},
 {lanes:4,kinds:2,quota:18,speed:.052,every:2.7,twice:0},
 {lanes:4,kinds:3,quota:24,speed:.056,every:2.1,twice:.15},
 {lanes:5,kinds:3,quota:30,speed:.056,every:2.0,twice:.25}];
const night=n=>{const b=NIGHTS[Math.min(n,3)],x=Math.min(12,Math.max(0,n-3)),venue=n%VENUES.length;return{...b,quota:b.quota+Math.min(x,5)*2,speed:b.speed*(1+x*.022),every:b.every/(1+x*.025),tune:VENUES[venue].tune,venue}};
let save={best:0,top:0};try{save={...save,...JSON.parse(localStorage.getItem('velvet-otter')||'{}')}}catch{}
const keep=()=>{try{localStorage.setItem('velvet-otter',JSON.stringify(save))}catch{}};

// ---- renderer
const rn=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
rn.toneMapping=T.ACESFilmicToneMapping;rn.toneMappingExposure=1.05;rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.5,120);
function light(){const g=new T.PMREMGenerator(rn);sc.environment=g.fromScene(new RoomEnvironment(),.04).texture;g.dispose()}light();sc.environmentIntensity=.5;
// quality steps trim resolution slightly, then drop shadows
const STEPS=[2.25,2,1.8,1.6];let q=0;
let W,H,L,gap,camP=new T.Vector3(),shake=0,rm,otter;
function layout(){ // counters are shorter and further apart on a tall phone
  const lanes=S.cfg.lanes,port=W<H;L=port?6.6:clamp(7.4*W/H,11,16);const hh=H-(port?235:120);gap=port?clamp((hh/W*(L+2.4)-2.6)/(lanes*.8),2.5,3.5):2.7}
// Hand the old room's graphics memory back once the new one is on screen (so shaders are reused).
// Geometry and materials marked keep belong to the characters, which every room shares.
const old=[];
function release(){while(old.length){const r=old.pop();r.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose();const m=o.material;if(m&&!m.userData.keep){m.map?.dispose();m.dispose()}if(o.isLight)o.dispose?.()})}}
function build(){
  if(rm){sc.remove(rm.g);old.push(rm)}
  layout();rm=room({lanes:S.cfg.lanes,kinds:S.cfg.kinds,L,gap,venue:S.cfg.venue});sc.add(rm.g);const V=venue(S.cfg.venue);sc.background=new T.Color(V.a).multiplyScalar(.4);
  if(!otter){otter=animal('otter');otter.scale.setScalar(1.4);sc.add(otter)}
}
function frame(){ // fit the whole bar between the score and the buttons
  const port=W<H,pitch=port?.86:.72,d=new T.Vector3(0,Math.sin(pitch),Math.cos(pitch)),tgt=new T.Vector3(),v=new T.Vector3();let dist=30;
  const pts=[];for(const x of[-L/2-.75,L/2+1.65])for(const z of[rm.zs[0]-1,rm.zs.at(-1)+.9])for(const y of[0,2.4])pts.push([x,y,z]);
  const yt=1-2*(port?92:58)/H,yb=-1+2*(port?168:26)/H,xl=-.985,xr=.985,padX=port?0:Math.min(.3,190/W);
  for(let i=0;i<30;i++){cam.position.copy(tgt).addScaledVector(d,dist);cam.lookAt(tgt);cam.updateMatrixWorld();let a=9,b=-9,c=9,e=-9;for(const p of pts){v.set(...p).project(cam);a=Math.min(a,v.x);b=Math.max(b,v.x);c=Math.min(c,v.y);e=Math.max(e,v.y)}
    const L0=xl+padX,R0=xr-padX,k=Math.tan(cam.fov*Math.PI/360)*dist,ex=(a+b)/2-(L0+R0)/2,ey=(c+e)/2-(yt+yb)/2;tgt.x+=ex*k*cam.aspect;tgt.y+=ey*k*Math.cos(pitch);tgt.z-=ey*k*Math.sin(pitch);
    dist*=1+(Math.max((b-a)/(R0-L0),(e-c)/(yt-yb))-1)*.7}
  if(!isFinite(cam.position.x+cam.position.y+cam.position.z))cam.position.set(0,20,24),cam.lookAt(0,0,0);
  camP.copy(cam.position)}
function size(){W=Math.max(innerWidth,200);H=Math.max(innerHeight,200);cam.aspect=W/H;cam.updateProjectionMatrix();const pr=Math.min(devicePixelRatio||1,STEPS[q]);rn.shadowMap.enabled=q<2;sc.traverse(o=>{if(o.material)o.material.needsUpdate=true});rn.setPixelRatio(pr);rn.setSize(W,H);}
const gs=()=>W<H?1.42:1.3;
const X=t=>-L/2+t*L;

// ---- sparks
const PN=1000,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),pv=Array.from({length:PN},()=>({l:0,x:0,y:0,z:0,g:9})),pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('color',new T.BufferAttribute(pc,3));let pi=0;
const dot=document.createElement('canvas');dot.width=dot.height=32;{const x=dot.getContext('2d'),r=x.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(.4,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,32,32)}
const pts=new T.Points(pg,new T.PointsMaterial({size:.17,map:new T.CanvasTexture(dot),vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));pts.frustumCulled=false;sc.add(pts);
function burst(x,y,z,c,n=16,s=3){const k=new T.Color(c);for(let i=0;i<n;i++){const j=pi=(pi+1)%PN,a=R()*6.28;pp.set([x,y,z],j*3);pc.set([k.r*1.6,k.g*1.6,k.b*1.6],j*3);pv[j]={l:.5+R()*.4,x:Math.cos(a)*s*R(),y:1.5+R()*s,z:Math.sin(a)*s*R(),g:9}}}
function rocket(x,y,z,c){const k=new T.Color(c),w=new T.Color('#fff4d0');for(let i=0;i<64;i++){const j=pi=(pi+1)%PN,u=R()*2-1,a=R()*6.28,h=Math.sqrt(1-u*u),s=3+R()*.8,q=i%9?k:w;pp.set([x,y,z],j*3);pc.set([q.r*1.1,q.g*1.1,q.b*1.1],j*3);pv[j]={l:1+R()*.7,x:Math.cos(a)*h*s,y:u*s+.7,z:Math.sin(a)*h*s*.25,g:1.9}}}
function sparks(dt){for(let i=0;i<PN;i++){const v=pv[i];if(v.l<=0){pp[i*3+1]=-50;continue}v.l-=dt;v.y-=v.g*dt;pp[i*3]+=v.x*dt;pp[i*3+1]+=v.y*dt;pp[i*3+2]+=v.z*dt;for(let k=0;k<3;k++)pc[i*3+k]*=v.g<9?.985:.965}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true}
const v3=new T.Vector3();
function pop(txt,x,y,z,cls=''){v3.set(x,y,z).project(cam);const e=document.createElement('b');e.className=cls;e.textContent=txt;e.style.left=clamp((v3.x+1)*W/2,95,W-95)+'px';e.style.top=(1-v3.y)*H/2+'px';$('pops').append(e);setTimeout(()=>e.remove(),950)}
let hintT;function hint(t,ms=3600){$('hint').textContent=t;$('hint').classList.add('on');clearTimeout(hintT);hintT=setTimeout(()=>$('hint').classList.remove('on'),ms)}

// ---- game
const S={mode:'title',n:0,cfg:night(0),score:0,hearts:4,combo:1,meter:0,encore:0,lane:1,at:1,goal:1,guests:[],glasses:[],tips:[],made:0,done:0,next:0,time:0,told:{}};
const tell=(k,t)=>{if(S.n===0&&!S.told[k]){S.told[k]=1;hint(t)}};
function clear(){for(const a of['guests','glasses','tips']){S[a].forEach(o=>sc.remove(o.m));S[a]=[]}if(show){show.all.forEach(o=>sc.remove(o));show.cf.geometry.dispose();show.cf.material.dispose();show.cf.dispose();show=null;pts.material.size=.17}$('fin').className=''}
let show=null;
function begin(n,fresh){
  clear();if(fresh){S.score=0;S.hearts=4}else S.hearts=Math.min(4,S.hearts+1);
  Object.assign(S,{mode:'play',n,cfg:night(n),combo:1,meter:0,encore:0,lane:1,at:1,goal:1,made:0,done:0,next:.4,time:0,queue:null,cool:0});
  build();frame();snd.music(S.cfg.tune);snd.duck(.62);document.body.dataset.mode='play';for(let k=0;k<3;k++)$('d'+k).hidden=k>=S.cfg.kinds;
  hint(`${VENUES[S.cfg.venue].n}: ${VENUES[S.cfg.venue].m}`,2300);if(n===0){S.told={};setTimeout(()=>S.mode==='play'&&tell('a','Hop to a guest’s counter, then tap the glass to slide a drink'),2500)}hud()}
function hud(){$('score').textContent=S.score.toLocaleString('en-GB');$('hearts').textContent='♥'.repeat(S.hearts)+'♡'.repeat(4-S.hearts);$('hearts').setAttribute('aria-label',S.hearts+' lives left');$('prog').style.width=100*S.done/S.cfg.quota+'%';$('left').textContent=`Night ${S.n+1} · ${S.done}/${S.cfg.quota} served`;$('combo').textContent=S.combo>1?'×'+S.combo:'';$('encore').style.setProperty('--m',S.encore>0?100:S.meter/12*100+'%');$('encore').disabled=S.meter<12||S.encore>0;$('encore').textContent=S.encore>0?'Band solo!':S.meter>=12?'Encore!':'Encore'}
const pts4=(p,x,z,l='')=>{const v=p*S.combo*(S.encore>0?2:1);S.score+=v;pop((l&&l+' ')+'+'+v,x,2.1,z,l?'gold':'')};
function hurt(x,z,why){S.hearts--;S.combo=1;snd.fx('smash',.9);burst(x,1.1,z,'#cfeaff',30,4);shake=calm?0:.35;pop(why,x,1.9,z,'bad');navigator.vibrate?.(60);hud();if(S.hearts<=0)over()}
function spawn(){const c=S.cfg,n=Array(c.lanes).fill(0);S.guests.forEach(g=>{if(g.st!=='bye')n[g.lane]+=g.t<.16?5:1});const mn=Math.min(...n),o=n.map((v,i)=>v<=mn+(R()<.3?1:0)?i:-1).filter(i=>i>=0),lane=o[R()*o.length|0];
  let k;do k=GUESTS[R()*GUESTS.length|0];while(k===S.lastK);S.lastK=k;const m=animal(k);m.scale.setScalar(gs());sc.add(m);const g={lane,t:-.06,k,m,st:'walk',need:R()<c.twice?2:1,w:0,sp:c.speed*(.88+R()*.24),o:R()*6};order(g);S.guests.push(g);S.made++}
function order(g){g.want=R()*S.cfg.kinds|0;if(g.b)g.m.remove(g.b);g.b=bubble(g.want);g.b.scale.setScalar(.85);g.b.position.set(.62,1.75,.3);g.m.add(g.b)}
function glass(k,full,lane,t,v){const m=drink(k,full);m.scale.setScalar(W<H?1.45:1.25);sc.add(m);const o={k,full,lane,t,v,m};S.glasses.push(o);return o}
function serve(k){if(S.mode!=='play'||k>=S.cfg.kinds)return;if(S.at<.97){S.goal=1;S.queue=k;return}if(S.cool>0)return;S.cool=.17;S.queue=null;S.pour=.25;
  const on=snd.offBeat()<.115;glass(k,true,S.lane,.985,-1.05).beat=on;snd.fx('slide',.55,.95+R()*.1);snd.fx('clink',.3,.9);if(on){burst(X(1),1.3,rm.zs[S.lane],DRINKS[k].c,12,2.5);tell('b','On the beat! Those serves build your multiplier')}
  const e=$('d'+k);e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')}
function move(d){if(S.mode!=='play')return;go(clamp(S.lane+d,0,S.cfg.lanes-1),1)}
function go(l,t=1){if(S.lane!==l){S.lane=l;S.hop=.18;if(t<1&&S.at<.97)S.at=Math.max(S.at,.0);else S.at=1;snd.fx('hop',.4)}S.goal=t}
function encore(){if(S.mode!=='play'||S.meter<12||S.encore>0)return;S.meter=0;S.encore=7;snd.fx('encore',.9);hint('The band takes a solo. Guests stop and points double!',2600);hud()}
const gone=(a,o)=>{sc.remove(o.m);a.splice(a.indexOf(o),1)};
function step(dt){
  S.time+=dt;S.cool-=dt;if(S.encore>0){S.encore-=dt;if(S.encore<=0)hud()}
  // otter
  const dv=S.goal-S.at;S.at+=clamp(dv,-1.25*dt,1.9*dt);if(S.queue!=null&&S.at>.97)serve(S.queue);
  S.next-=dt*(S.guests.length?1:2.5);if(S.next<=0&&S.made<S.cfg.quota&&S.encore<=0){spawn();S.next=S.cfg.every*(.75+R()*.5)*(S.made<3?1.3:1)}
  const z=i=>rm.zs[i];
  for(const g of[...S.guests]){
    if(g.st==='walk'&&S.encore<=0){g.t+=g.sp*dt;if(g.t>.95){hurt(X(1),z(g.lane),'Too slow!');gone(S.guests,g);S.done++;S.guests.filter(o=>o.lane===g.lane&&o.st==='walk').forEach(o=>o.t=Math.max(-.05,o.t-.35));hud();continue}}
    if(g.st==='drink'){g.t=Math.max(.02,g.t-dt*(g.w>1?.3:0));g.w-=dt;if(g.w<=0){gone(S.glasses,g.cup);glass(g.k2,false,g.lane,g.t+.03,.27+S.n*.012);tell('c','Catch the empty: be on that counter when it reaches you');if(--g.need>0){g.st='walk';order(g)}else{g.st='bye';g.w=1;S.done++;hud();if(R()<.45){const m=coin();sc.add(m);S.tips.push({m,lane:g.lane,t:clamp(g.t+.06,.12,.8),l:8});tell('d','A tip! Tap along the counter to run out and grab it')}}}}
    if(g.st==='bye'){g.w-=dt;if(g.w<=0)gone(S.guests,g)}}
  if(S.mode!=='play')return;
  for(const o of[...S.glasses]){if(o.held)continue;o.t+=o.v*dt;
    if(o.v<0){const g=S.guests.filter(g=>g.lane===o.lane&&g.st==='walk'&&g.t>=o.t-.015&&g.t<=o.t+.1).sort((a,b)=>b.t-a.t)[0];
      if(g){if(g.want===o.k){o.held=1;g.cup=o;g.k2=o.k;g.st='drink';g.w=1.75;g.m.remove(g.b);if(o.beat){S.combo=Math.min(8,S.combo+1);S.meter=Math.min(12,S.meter+2)}else S.meter=Math.min(12,S.meter+1);pts4(50,X(g.t),z(g.lane),o.beat?'On beat':'');burst(X(g.t),1.4,z(g.lane),DRINKS[o.k].c,14);snd.fx('clink',.6,1.1);if(S.meter===12)tell('e','Encore is ready. Save it for a crowd');hud()}
        else{o.v=.42;g.no=.6;S.combo=1;pop('Wrong drink',X(g.t),2.3,z(g.lane),'bad');hud()}}
      else if(o.t<-.05){gone(S.glasses,o);hurt(X(0),z(o.lane),'No one there!');if(S.mode!=='play')return}}
    else if(o.lane===S.lane&&S.hop<=.08&&o.t>=S.at-.05&&o.t<=S.at+.13&&(S.at>=.97?o.t>.93:1)){gone(S.glasses,o);pts4(o.full?5:20,X(o.t),z(o.lane));snd.fx('clink',.55,o.full?.8:1.25);burst(X(o.t),1.3,z(o.lane),'#fff0cc',8,2);hud()}
    else if(o.t>1.05){gone(S.glasses,o);hurt(X(1.04),z(o.lane),'Smash!');if(S.mode!=='play')return}}
  for(const o of[...S.tips]){o.l-=dt;if(o.lane===S.lane&&Math.abs(o.t-S.at)<.05){gone(S.tips,o);snd.fx('till',.6);pts4(100,X(o.t),z(o.lane),'Tip');burst(X(o.t),1.4,z(o.lane),'#ffd24a',20);hud()}else if(o.l<0)gone(S.tips,o)}
  if(S.done>=S.cfg.quota&&!S.guests.length&&!S.glasses.length)win()}
function panel(t,p,b,cb){$('pt').textContent=t;$('pp').textContent=p;$('pb').textContent=b;$('pb').onclick=cb;document.body.dataset.mode='panel'}
const record=()=>{const n=S.score>save.best;save.best=Math.max(save.best,S.score);keep();return n};
function win(){S.mode='won';save.top=Math.max(save.top,S.n+1);const b=record();snd.duck(.25);snd.fx('win',1);for(let i=0;i<5;i++)setTimeout(()=>burst((R()-.5)*L,2.5,(R()-.5)*6,DRINKS[i%3].c,30,5),i*160);
  const last=(S.n+1)%VENUES.length===0,nx=night(S.n+1),n=S.n+1,line=`${S.score.toLocaleString('en-GB')} points${b?', a new best':''}`;snd.load(last?'curtaincall':nx.tune);
  if(last){save.fin=1;keep()}
  setTimeout(()=>{if(S.mode!=='won')return;last?travel(['The tour is over','One last party',line],()=>finale(n),900):go2(n,false,line)},850)}
// ---- curtain: the next room is built while it is shut, so there is never an empty screen
let curT,curOpen=null;
function travel([h,p,l],swap,hold,done){
  $('ch').textContent=h;$('cp').textContent=p;$('cl').textContent=l;$('stops').replaceChildren(...VENUES.map((_,i)=>{const e=document.createElement('i');if(i<=travel.at)e.className=i===travel.at?'now':'on';return e}));
  $('cur').classList.add('shut');clearTimeout(curT);curOpen=null;
  curT=setTimeout(()=>{swap();requestAnimationFrame(()=>requestAnimationFrame(()=>{curOpen=()=>{curOpen=null;clearTimeout(curT);$('cur').classList.remove('shut');done?.()};curT=setTimeout(()=>curOpen?.(),hold)}))},calm?30:360)}
function go2(n,fresh,line=''){const v=VENUES[n%8];travel.at=n%8;travel([v.n,v.m,line||`Night ${n+1}`],()=>{begin(n,fresh);S.mode='wait'},fresh?800:1150,()=>{S.mode='play';if(document.hidden)pause(true)})}

// ---- the grand finale
function finale(next){
  clear();S.mode='finale';S.cfg={...night(0),lanes:1,kinds:3,venue:8,tune:'curtaincall'};S.lane=0;S.at=S.goal=1;build();frame();document.body.dataset.mode='finale';snd.music('curtaincall');snd.duck(.72);
  const all=[],cast=[];for(let i=0;i<12;i++){const m=animal(GUESTS[(i*5+(i>5?1:0))%6]),r=i>>1,s=i%2?1:-1;m.scale.setScalar(1.12);sc.add(m);all.push(m);cast.push({m,s,x:s*(1.2+(r%3)*.86+(r>2?.42:0)),z:r>2?2.75:1.35,d:.25+i*.17})}
  const cups=[0,1,2].map(k=>{const m=drink(k);m.scale.setScalar(1.2);m.visible=false;sc.add(m);all.push(m);return m});
  const N=170,cf=new T.InstancedMesh(new T.PlaneGeometry(.13,.2),new T.MeshBasicMaterial({side:T.DoubleSide}),N),cc=['#ffab2e','#ff4f86','#3df0b0','#5db8ff','#fff4e4'],dat=[];for(let i=0;i<N;i++){cf.setColorAt(i,col3.set(cc[i%5]));dat.push([(R()-.5)*11,R()*9,(R()-.5)*7,1+R(),R()*6])}cf.frustumCulled=false;cf.visible=false;sc.add(cf);all.push(cf);
  show={t:0,all,cast,cups,cf,dat,fw:3.3,land:0};otter.position.set(6,0,1.4);pts.material.size=.42;
  $('fs').textContent=next?`${S.score.toLocaleString('en-GB')} points`:'';$('fb').textContent=next?'Tour again, a little harder':'Start a new tour';$('fb').onclick=()=>next?go2(next,false):go2(0,true)}
const col3=new T.Color(),qm=new T.Matrix4(),qq=new T.Quaternion(),qe=new T.Euler(),one=new T.Vector3(1,1,1),ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function party(t,dt,b,k){
  const s=show,T0=s.t+=dt,port=W<H,u=otter.userData,spin=beatN%8===7?ease(b)*6.283:0;
  // guests hop in from both sides, then dance: sways, a wave along the line, and a spin every eighth beat
  for(const[i,c]of s.cast.entries()){const p=ease((T0-c.d)/1.5),run=p<1,d=c.m.userData,wave=Math.floor(beatN/8)%2,f=wave?Math.max(0,Math.sin((beatN+b)*Math.PI/2-c.x*.9)):k;
    c.m.position.set(lerp(c.s*(port?7:11),c.x,p)+(run?0:Math.sin((beatN+b)*Math.PI/2)*.1),run?Math.abs(Math.sin(T0*9+i))*.45:f*.34,c.z);
    c.m.rotation.y=run?-c.s*1.2:-c.s*.22+Math.sin((beatN+b)*Math.PI/2+i)*.25+spin*c.s;c.m.rotation.z=run?0:Math.sin((beatN+b)*Math.PI/2)*.09;
    const up=run?-1:-2.75;d.l.rotation.x=up+(beatN%2&&!wave?1.7*k:0);d.r.rotation.x=up+(!(beatN%2)&&!wave?1.7*k:0);d.h.rotation.z=Math.sin((beatN+b)*Math.PI+i)*.12}
  // the otter leaps onto the bar and juggles one of each drink
  const j=clamp((T0-2.5)/1,0,1),pre=ease((T0-1.2)/1.2);otter.position.set(lerp(lerp(6,2,pre),0,ease(j)),j<1?Math.sin(j*Math.PI)*2.3+j*1.06+(j===0?Math.abs(Math.sin(T0*9))*.3:0):1.06+k*.16,lerp(1.4,0,j));
  otter.rotation.y=j<1?-1.2+j*(6.283+1.2):Math.sin((beatN+b)*Math.PI/2)*.25+spin;u.l.rotation.x=u.r.rotation.x=j<1?-2.4:-2.35+Math.sin(t*7)*.3;u.h.rotation.z=Math.sin((beatN+b)*Math.PI)*.1;
  if(j===1&&!s.land){s.land=1;s.cf.visible=true;s.cups.forEach(c=>c.visible=true);snd.fx('win',.9);shake=calm?0:.3;for(let i=0;i<4;i++)burst(0,1.2,.3,DRINKS[i%3].c,30,5)}
  s.cups.forEach((m,i)=>{const a=(beatN+b)*Math.PI/2+i*2.094;m.position.set(Math.cos(a)*.95,3.15+Math.sin(a)*.55,.25);m.rotation.z=Math.sin(a)*.35});
  if(T0>s.fw){s.fw=T0+(calm?1.4:.42+R()*.35);rocket((R()-.5)*(port?8:17),5.2+R()*3.2,rm.back+.6,['#ff5d8f','#ffd24a','#3df0b0','#5db8ff','#c04bff'][R()*5|0]);snd.fx('hop',.35,.35+R()*.15)}
  if(s.cf.visible){s.dat.forEach((c,i)=>{c[1]-=c[3]*dt*.9;if(c[1]<0)c[1]=9;qe.set(t*c[3]*2+c[4],t*c[3]+c[4],0);qm.compose(v3.set(c[0]+Math.sin(t+c[4])*.4,c[1],c[2]),qq.setFromEuler(qe),one);s.cf.setMatrixAt(i,qm)});s.cf.instanceMatrix.needsUpdate=true}
  if(T0>3.5)$('fin').classList.add('a');if(T0>5.2)$('fin').classList.add('b');
  // camera: low and close for the entrance, then a crane shot up and out over the crowd
  const z=calm?1:ease((T0-2.3)/3.2),D=lerp(port?15:9,port?28:15.5,z),an=calm?0:Math.sin(Math.max(0,T0-2.3)*.32)*.3;cam.position.set(Math.sin(an)*D,lerp(1.7,port?6.2:4.2,z),Math.cos(an)*D);cam.lookAt(0,lerp(1.5,port?2.2:1.5,z),0);
  if(shake>0){shake-=dt;cam.position.x+=(R()-.5)*shake;cam.position.y+=(R()-.5)*shake}}
function over(){S.mode='over';const b=record();snd.duck(.15);snd.fx('lose',.9);setTimeout(()=>panel('Closing early',`You reached night ${S.n+1} with ${S.score.toLocaleString('en-GB')} points${b?', a new best':`. Best so far: ${save.best.toLocaleString('en-GB')}`}.`,'Try this night again',()=>go2(S.n,true)),900)}
// refresh only at the front door, never in the middle of a night
const fresh=async()=>{if(!await check())return;if(S.mode==='title')apply();else if(S.mode==='play'&&!S.told.u){S.told.u=1;hint('New version ready. It loads when you go back to the front door')}};
function title(){if(apply())return;S.mode='title';clear();S.n=0;S.cfg=night(0);build();S.lane=1;S.at=S.goal=1;frame();document.body.dataset.mode='title';$('best').textContent=save.best?`Best score ${save.best.toLocaleString('en-GB')}`:'';
  $('nights').replaceChildren(...VENUES.map((v,i)=>{const e=document.createElement('button'),open=i<=save.top,a=document.createElement('b'),m=document.createElement('span');a.textContent=v.n;m.textContent=open?v.m:'Locked';e.append(a,m);e.disabled=!open;e.style.background=`linear-gradient(#0000 35%,#12061fdd),linear-gradient(${v.a},${v.b})`;e.onclick=()=>{snd.start();go2(i,true)};return e}));
  {const e=document.createElement('button'),a=document.createElement('b'),m=document.createElement('span'),open=save.fin||location.hash==='#finale';a.textContent='Grand finale';m.textContent=open?'Watch the party':'Finish the tour';e.append(a,m);e.disabled=!open;e.style.background='linear-gradient(#0000 35%,#12061fdd),linear-gradient(120deg,#c2255c,#ffab2e)';e.onclick=()=>{snd.start();travel.at=8;travel(['Grand finale','Big band',''],()=>finale(0),700)};location.hash==='#finale'?$('nights').prepend(e):$('nights').append(e)}
  for(let i=0;i<5;i++){spawn();const g=S.guests.at(-1);g.lane=i%3;g.t=.12+R()*.2+(i>2?.35:0)}S.made=0}
let paused=false;function pause(v){if(S.mode!=='play'&&v)return;paused=v;$('pause').hidden=!v;snd.sleep(v)}

// ---- draw
let beatN=0,lastB=0,slow=0,fr=0;
function draw(t,dt){
  const b=snd.phase();if(b<lastB)beatN++;lastB=b;const k=Math.sin(b*Math.PI);rm.up.forEach(f=>f(t,b,beatN));document.documentElement.style.setProperty('--b',Math.max(0,1-Math.min(b,1-b)*4).toFixed(2));
  if(show){party(t,dt,b,k);sparks(dt);rn.render(sc,cam);return}
  const u=otter.userData,out=S.at<.97;if(S.hop>0)S.hop-=dt;S.pour=(S.pour||0)-dt;const tx=out?X(S.at):L/2+.78,tz=rm.zs[Math.min(S.lane,rm.zs.length-1)]+(out?.95:.05),e=1-Math.exp(-dt*(out?22:26));
  otter.position.x=lerp(otter.position.x,tx,e);otter.position.z=lerp(otter.position.z,tz,e);const run=Math.abs(S.goal-S.at)>.01;otter.position.y=run?Math.abs(Math.sin(t*17))*.13:Math.max(0,S.hop||0)*1.6+k*.03;
  const ry=run?(S.goal<S.at?-1.35:1.35):out?-.2:-.95;otter.rotation.y=lerp(otter.rotation.y,ry,.25);u.h.rotation.z=Math.sin((beatN+b)*Math.PI)*.07;const po=S.pour>0?1:0;u.r.rotation.x=lerp(u.r.rotation.x,po?-1.9:run?Math.sin(t*17)*.9:-.7,.4);u.l.rotation.x=lerp(u.l.rotation.x,run?-Math.sin(t*17)*.9:-.7,.4);
  const danger=[];if(S.mode==='won')otter.position.y+=k*.45,u.l.rotation.x=u.r.rotation.x=-2.7;
  for(const g of S.guests){const m=g.m,d=g.m.userData,w=g.st==='walk',hop=S.encore>0||g.st==='bye';m.position.set(X(g.t),(w||hop)?k*(hop?.32:.1):0,rm.zs[g.lane]-.95);m.rotation.y=g.st==='bye'?t*7:.42+Math.sin((beatN+b)*Math.PI+g.o)*.08+(g.no>0?Math.sin(t*28)*.35:0);if(g.no>0)g.no-=dt;
    if(g.st==='bye')m.scale.setScalar(gs()*Math.min(1,g.w*2));d.h.rotation.x=g.st==='drink'?-.35:0;d.r.rotation.x=g.st==='drink'?-2.1:hop?-2.8:-.3;d.l.rotation.x=hop?-2.8:-.3-k*.2;
    if(g.cup&&g.st==='drink'){g.cup.m.position.set(X(g.t)+.42,1.12+.12*k,rm.zs[g.lane]-.32);g.cup.m.rotation.x=-.5}
    if(w){const hot=g.t>.7;if(hot)danger[g.lane]=1;g.b.scale.setScalar(.85+(hot?.16*k:0));g.b.visible=S.mode!=='title'||true}}
  rm.led.forEach((m,i)=>{m.color.copy(m.userData.base);if(danger[i])m.color.set('#ff2030').multiplyScalar(1+k*1.5);else if(i===S.lane&&S.mode==='play')m.color.multiplyScalar(2.6)});
  for(const o of S.glasses)if(!o.held){o.m.position.set(X(o.t),1.06,rm.zs[o.lane]);o.m.rotation.z=o.v<0?.06:-.03}
  for(const o of S.tips){o.m.position.set(X(o.t),1.42+Math.sin(t*4)*.06,rm.zs[o.lane]);o.m.rotation.y=t*3;o.m.visible=o.l>2||Math.sin(t*22)>0}
  sparks(dt);if(shake>0){shake-=dt;cam.position.copy(camP).add(v3.set((R()-.5)*shake,(R()-.5)*shake,0))}else cam.position.copy(camP);
  rn.render(sc,cam)}
// ---- if the phone takes the picture away, freeze the game and bring it back
let lost=false,idle=0,lostT;
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;hint('Bringing the picture back…',6000);clearTimeout(lostT);lostT=setTimeout(rescue,2500)});
$('c').addEventListener('webglcontextrestored',()=>{clearTimeout(lostT);lost=false;light();size();if(show){const n=S.n;finale(n%8===7?n+1:0)}else{build();frame()}last=performance.now()});
function rescue(){ // the phone would not give it back: reload, and carry on from the same night and score
  if(!lost)return;if(document.hidden){lostT=setTimeout(rescue,1500);return}
  try{if(['play','wait','won'].includes(S.mode))sessionStorage.setItem('otter-resume',JSON.stringify({n:S.mode==='won'?S.n+1:S.n,score:S.score,hearts:S.hearts}))}catch{}
  location.reload()}
function resume(){let r;try{r=JSON.parse(sessionStorage.getItem('otter-resume'));sessionStorage.removeItem('otter-resume')}catch{}
  if(r)panel('Welcome back',`Your phone cleared the picture, but your ${r.score.toLocaleString('en-GB')} points are safe. This night starts again.`,`Back to night ${r.n+1}`,()=>{snd.start();S.score=r.score;S.hearts=Math.max(0,r.hearts-1);go2(r.n,false)})}
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000;last=now;if(document.hidden||lost)return;if(paused){if(++idle%30===0)rn.render(sc,cam);return}const dt=Math.min(raw,.05);
  if(S.mode==='play'){step(dt)}else if(S.mode==='title')for(const g of S.guests)if((g.t+=.02*dt)>.85)g.t=-.05;
  if(old.length&&fr++>1)release();
  if(raw<.2){slow=lerp(slow,raw,.04);if(++fr>90&&slow>.0225){if(q<STEPS.length-1){q++;size();frame()}fr=0}}
  draw(now/1000,dt)}

// ---- controls
for(let k=0;k<3;k++){const c=$('d'+k).querySelector('canvas');icon(c.getContext('2d'),k,k?64:58,68,1.12);$('d'+k).addEventListener('pointerdown',e=>{e.preventDefault();serve(k)});$('d'+k).addEventListener('click',e=>{if(e.detail===0)serve(k)})}
const tap=(i,f)=>{$(i).addEventListener('pointerdown',e=>{e.preventDefault();f()});$(i).addEventListener('click',e=>{if(e.detail===0)f()})};tap('up',()=>move(-1));tap('dn',()=>move(1));tap('encore',encore);
let pd=null;const ray=new T.Raycaster(),pl=new T.Plane(new T.Vector3(0,1,0),-1);
$('c').addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY,s:0}});
addEventListener('pointermove',e=>{if(!pd||S.mode!=='play')return;const d=e.clientY-pd.y;if(Math.abs(d)>38&&Math.abs(d)>Math.abs(e.clientX-pd.x)){move(Math.sign(d));pd.y=e.clientY;pd.x=e.clientX;pd.s=1}});
addEventListener('pointercancel',()=>pd=null);
addEventListener('pointerup',e=>{if(pd&&!pd.s&&S.mode==='play'&&e.target===$('c')){ray.setFromCamera(new T.Vector2(e.clientX/W*2-1,1-e.clientY/H*2),cam);if(ray.ray.intersectPlane(pl,v3)){const zz=v3.z,t=(v3.x+L/2)/L;let l=0;rm.zs.forEach((z,i)=>{if(Math.abs(z-zz)<Math.abs(rm.zs[l]-zz))l=i});go(l,t>.86?1:clamp(t,.06,.9))}}pd=null});
const held={};addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey)return;const k=e.key;if(S.mode==='play'&&/^(Arrow|\s)/.test(k))e.preventDefault();if(e.repeat)return;if(k==='ArrowUp'||k==='w')move(-1);if(k==='ArrowDown'||k==='s')move(1);if(k==='ArrowLeft'||k==='a')S.mode==='play'&&(S.goal=.06);if(k==='ArrowRight'||k==='d')S.goal=1;if('123'.includes(k))serve(k-1);if(k===' '&&S.mode==='play'&&!paused)serve(0);if(k==='e'||k==='Enter'&&S.mode==='play')encore();if(k==='p'||k==='Escape')pause(!paused)});
addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')S.goal=1});
for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,()=>{if(!paused)snd.start()},{capture:true,passive:true});
$('cur').addEventListener('pointerdown',()=>curOpen?.());$('fh').onclick=()=>{snd.duck(.62);title()};
$('play').onclick=()=>{snd.start();go2(0,true)};$('home').onclick=()=>{snd.duck(.62);title()};$('pz').onclick=()=>pause(true);$('res').onclick=()=>pause(false);$('quit').onclick=()=>{pause(false);title()};
$('snd').onclick=()=>{snd.start();const o=snd.toggle();$('snd').setAttribute('aria-pressed',o);$('snd').setAttribute('aria-label',o?'Sound on':'Sound off')};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S.mode==='play')pause(true);else snd.sleep(true)}else if(!paused)snd.sleep(false)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)fresh()});$('ver').textContent='Version '+VERSION;fresh();
// phones fire resize whenever a toolbar slides, so only rebuild when the shape really changes
addEventListener('resize',()=>{if(innerWidth<50||innerHeight<50||innerWidth===W&&innerHeight===H)return;size();if(rm){const l=L,g=gap;layout();const l2=L,g2=gap;if(Math.abs(l2-l)>.3||Math.abs(g2-g)>.12)build();else{L=l;gap=g}frame()}});document.addEventListener('contextmenu',e=>e.target.closest('button,canvas')&&e.preventDefault());
Promise.race([document.fonts?.load('40px Limelight').catch(()=>{}),new Promise(r=>setTimeout(r,1500))]).then(()=>{size();title();resume();requestAnimationFrame(loop)}).catch(e=>{$('err').hidden=false;console.error(e)});
window.velvetOtter={finale,win,go2,show:()=>show,save,title,snd,q:v=>{q=v;size();frame()},S,serve,go,move,encore,step,begin,rn}; // for testing in the console
