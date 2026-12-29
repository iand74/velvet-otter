// Music and effects. Both tunes are arranged from recordings of real instruments (see CREDITS.md).
// length in seconds and beat in seconds; the game scores against the beat
const TUNES={curtaincall:{len:48,beat:60/160},uptown:{len:192*60/126,beat:60/126},afterhours:{len:128*60/112,beat:60/112},lanterns:{len:128*60/120,beat:60/120},snowfall:{len:144*60/138,beat:60/138},driftwood:{len:128*60/144,beat:60/144},dusty:{len:128*60/116,beat:60/116},mirrorball:{len:128*60/118,beat:60/118},quayside:{len:128*60/112,beat:60/112}};
const PAD=.25,FX=['clink','till','smash','slide','hop','win','lose','encore'];
export class Sound{
  constructor(){this.buf={};this.on=true;this.t0=0;this.beat=.5;this.off=0}
  // Phones only allow sound after a tap, and can suspend it again later, so every tap calls this.
  start(){
    if(this.ctx){if(this.ctx.state!=='running'&&!this.asleep)this.ctx.resume().catch(()=>{});return}
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    const c=this.ctx=new A();c.resume().catch(()=>{});
    {const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,c.sampleRate);s.connect(c.destination);s.start()}
    // a looping silent clip makes iPhones treat this as media, so the ring/silent switch does not mute it
    try{const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>[...s].forEach((q,i)=>b[o+i]=q.charCodeAt(0));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);
      const e=this.quiet=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));e.loop=true;e.setAttribute('playsinline','');e.play().catch(()=>{})}catch{}
    this.master=c.createGain();this.master.gain.value=this.on?1:0;this.master.connect(c.destination);
    this.mg=c.createGain();this.mg.gain.value=.62;this.mg.connect(this.master);
    FX.forEach(n=>this.load(n));
  }
  load(n){return this.buf[n]??=import(`../audio/${n}.js`).then(m=>Uint8Array.from(atob(m.default),c=>c.charCodeAt(0)).buffer).then(b=>new Promise((y,x)=>this.ctx.decodeAudioData(b,y,x))).catch(e=>{console.error('sound',n,e);delete this.buf[n];return null})}
  async music(n){
    if(!this.ctx||this.cur===n)return;this.cur=n;const b=await this.load(n);if(!b){if(this.cur===n)this.cur=null;return}if(this.cur!==n)return;
    const c=this.ctx,t=c.currentTime,T=TUNES[n],g=c.createGain(),s=c.createBufferSource();
    for(const k in TUNES)if(k!==n)delete this.buf[k]; // keep only the tune in use, decoded audio is large
    if(this.src){this.srcG.gain.setTargetAtTime(0,t,.25);this.src.stop(t+1.5)}
    s.buffer=b;s.loop=true;s.loopStart=PAD;s.loopEnd=PAD+T.len;s.connect(g);g.connect(this.mg);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.5);s.start(t,PAD);
    this.src=s;this.srcG=g;this.t0=t;this.beat=T.beat;
  }
  phase(){ // position inside the beat, 0..1
    const t=this.src?this.ctx.currentTime-this.t0-(this.ctx.outputLatency||0):performance.now()/1000;return((t/this.beat)%1+1)%1}
  offBeat(){const p=this.phase();return Math.min(p,1-p)*this.beat}
  duck(v){this.mg&&this.mg.gain.setTargetAtTime(v,this.ctx.currentTime,.15)}
  async fx(n,v=1,r=1){if(!this.ctx||!this.on)return;const b=await this.load(n);if(!b)return;const s=this.ctx.createBufferSource(),g=this.ctx.createGain();s.buffer=b;s.playbackRate.value=r;g.gain.value=v;s.connect(g);g.connect(this.master);s.start()}
  toggle(){this.on=!this.on;if(this.master)this.master.gain.value=this.on?1:0;return this.on}
  sleep(b){this.asleep=b;if(!this.ctx)return;if(b){this.ctx.suspend();this.quiet?.pause()}else{this.ctx.resume().catch(()=>{});this.quiet?.play().catch(()=>{})}}
}
