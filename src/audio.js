let ac=null,dst=null,eng=null,sfx=true,mus=true,mg=null,song=null,step=0,nextT=0;
export const setAudio=(s,m)=>{sfx=s;mus=m;if(mg)mg.gain.value=m?.85:0};
export function wake(){if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext);mg=ac.createGain();mg.gain.value=mus?.85:0;dst=ac.createDynamicsCompressor();dst.threshold.value=-14;dst.ratio.value=5;dst.connect(ac.destination);mg.connect(dst)}catch{}if(ac&&ac.state!=='running')ac.resume?.().catch?.(()=>{})}
const on=()=>ac&&ac.state==='running';
function tone(f,f2,d,type='triangle',v=.2,at=0,out=null){if(!on()||(!out&&!sfx))return;const t=(out?at:ac.currentTime+at),o=ac.createOscillator(),q=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2!==f)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(v,t+.008);q.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(q).connect(out||dst);o.start(t);o.stop(t+d+.02)}
let nb=null;function hiss(d,f,v,at=0,out=null,Q=1){if(!on()||(!out&&!sfx))return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const t=out?at:ac.currentTime+at,s=ac.createBufferSource(),w=ac.createBiquadFilter(),q=ac.createGain();s.buffer=nb;w.type='bandpass';w.Q.value=Q;w.frequency.value=f;q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(w).connect(q).connect(out||dst);s.start(t,Math.random()*.5);s.stop(t+d)}
const PENTA=[0,2,4,7,9,12,14,16,19,21,24],hz=n=>261.63*2**(n/12);
const seq=(a,d,ty,v,g)=>a.forEach((n,i)=>tone(hz(n),hz(n),d,ty,v,i*g));
export function snd(k,p=0){
  switch(k){
    case'pop':tone(hz(PENTA[p%11])*1.5,hz(PENTA[p%11])*2.2,.1,'sine',.24);hiss(.04,2500,.1);break;
    case'sow':tone(300,200,.07,'triangle',.2);hiss(.06,900,.14);break;
    case'water':for(let i=0;i<3;i++)tone(900+Math.random()*700,500,.08,'sine',.09,i*.04);break;
    case'tap':tone(520,640,.05,'triangle',.14);break;case'no':tone(220,180,.12,'triangle',.18);break;
    case'coin':tone(988,988,.07,'square',.05);tone(1319,1319,.16,'square',.05,.06);break;
    case'coins':for(let i=0;i<7;i++)tone(988+i*70,988+i*70,.08,'square',.035,i*.055);break;
    case'feed':hiss(.06,1500,.2);hiss(.06,1200,.2,.1);tone(400,500,.08,'triangle',.14,.16);break;
    case'haf':for(const d of[0,.17]){tone(420,240,.09,'square',.09,d);hiss(.07,700,.16,d)}break;case'mnau':tone(520,820,.14,'triangle',.16);tone(820,480,.26,'triangle',.15,.13);break;case'pff':hiss(.3,1400,.2);tone(300,520,.2,'sine',.13);break;case'throw':hiss(.12,1900,.14);tone(500,900,.1,'sine',.12);break;case'hit':tone(260,90,.16,'square',.13);hiss(.12,900,.24);break;case'swap':seq([7,12,7,12,19],.12,'square',.09,.07);break;case'bell':seq([24,28,31,36],.35,'sine',.1,.08);break;case'ding':seq([12,19],.25,'sine',.2,.09);break;case'heart':seq([7,12,16],.18,'sine',.16,.07);break;
    case'build':for(let i=0;i<4;i++){hiss(.07,700,.4,i*.16);tone(180,120,.07,'square',.08,i*.16)}seq([0,4,7,12].map(n=>n+12),.2,'triangle',.18,.09);break;
    case'rise':tone(90,320,1.3,'sine',.3);hiss(1.4,500,.4);break;case'fan':[[0,0],[0,.12],[0,.24],[4,.36],[7,.5],[12,.68]].forEach(([n,t])=>{tone(hz(n),hz(n),.28,'triangle',.2,t);tone(hz(n+7),hz(n+7),.28,'triangle',.1,t)});break;
    case'chop':hiss(.07,600+p*200,.4);tone(170+p*40,90,.09,'triangle',.3);break;case'rock':hiss(.08,300,.5);tone(120,70,.1,'square',.1);break;
    case'poof':hiss(.2,900,.35);tone(700,200,.2,'sine',.18);break;case'squeak':tone(900,1500,.09,'triangle',.18);tone(1300,700,.12,'triangle',.14,.09);break;
    case'count':tone(523,523,.16,'square',.1);break;case'go':tone(1047,1047,.4,'square',.12);break;
    case'fruit':tone(hz(PENTA[p%11]+12),hz(PENTA[p%11]+12),.1,'triangle',.18);break;case'turbo':tone(140,700,.6,'sawtooth',.12);hiss(.7,1200,.3);break;
    case'bump':tone(140,60,.16,'triangle',.4);hiss(.1,400,.35);break;case'splash':hiss(.25,1100,.4);break;case'jump':tone(300,800,.25,'sine',.2);break;case'land':tone(120,60,.12,'triangle',.35);break;
    case'honk':for(const d of[0,.13]){tone(440,440,.1,'square',.07,d);tone(554,554,.1,'square',.05,d)}break;case'honk2':for(const d of[0,.13]){tone(349,349,.1,'square',.07,d);tone(440,440,.1,'square',.05,d)}break;case'hen':for(let i=0;i<3;i++)tone(700,1100,.06,'square',.05,i*.07);break;case'win':seq([0,4,7,12,7,12,16],.22,'triangle',.2,.11);break;case'lose':seq([7,4,2,0],.28,'triangle',.18,.16);break;
    case'fw':hiss(.5,700,.4);tone(200,60,.3,'sine',.25);for(let i=0;i<5;i++)tone(1200+Math.random()*1500,900,.12,'sine',.04,.1+i*.05);break;
    case'moo':tone(170,130,.5,'sawtooth',.07);break;case'baa':for(let i=0;i<5;i++)tone(380,340,.06,'sawtooth',.05,i*.06);break;case'quack':tone(500,300,.1,'square',.06);tone(480,280,.12,'square',.06,.14);break;case'cluck':tone(600,900,.05,'square',.05);tone(700,500,.07,'square',.05,.07);break;case'buzz':tone(210,240,.3,'sawtooth',.05);break;
    case'join':seq([7,12],.16,'triangle',.22,.1);break;case'night':seq([12,10,7,3],.4,'sine',.16,.22);break;case'whoosh':hiss(.09,2400,.2);break;case'emote':tone(660,990,.1,'sine',.2);break
  }
}
/* jednoduchá hudba: akord, basa a melodie podle nálady */
const SONGS={
  farm:{b:96,ch:[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],m:[12,-1,16,-1,19,-1,16,14,12,-1,-1,-1,7,-1,9,-1,12,-1,14,-1,16,-1,14,12,9,-1,-1,-1,7,-1,-1,-1,17,-1,16,-1,14,-1,12,-1,9,-1,12,-1,14,-1,-1,-1,14,-1,16,-1,14,-1,11,-1,7,-1,-1,-1,-1,-1,-1,-1],w:'triangle',v:.07},
  winter:{b:84,ch:[[0,4,7],[5,9,12],[9,12,16],[7,11,14]],m:[19,-1,-1,16,-1,-1,12,-1,14,-1,16,-1,-1,-1,-1,-1,21,-1,-1,17,-1,-1,12,-1,14,-1,-1,-1,-1,-1,-1,-1,16,-1,-1,21,-1,-1,24,-1,23,-1,21,-1,19,-1,-1,-1,19,-1,17,-1,14,-1,11,-1,12,-1,-1,-1,-1,-1,-1,-1],w:'sine',v:.09},
  race:{b:150,ch:[[0,4,7],[7,11,14],[9,12,16],[5,9,12]],m:[12,-1,12,16,-1,19,-1,16,14,-1,14,12,-1,14,-1,-1,11,-1,11,14,-1,19,-1,14,16,-1,14,12,-1,11,-1,-1,12,-1,12,16,-1,21,-1,19,16,-1,14,16,-1,12,-1,-1,17,-1,16,14,-1,12,-1,14,16,-1,19,-1,14,-1,-1,-1],w:'square',v:.035,drum:1},
  night:{b:112,ch:[[0,3,7],[8,12,15],[5,8,12],[7,11,14]],m:[12,-1,-1,15,-1,-1,19,-1,18,-1,19,-1,-1,-1,-1,-1,20,-1,-1,19,-1,-1,15,-1,12,-1,-1,-1,-1,-1,-1,-1,17,-1,-1,20,-1,-1,24,-1,23,-1,24,-1,-1,-1,-1,-1,19,-1,17,-1,14,-1,11,-1,12,-1,-1,-1,-1,-1,-1,-1],w:'triangle',v:.08,pz:1}
};
export function music(k){if(song===k)return;song=k;step=0;nextT=0}
setInterval(()=>{if(!on()||!song||!mus||document.hidden)return;const s=SONGS[song],d=60/s.b/2;if(nextT<ac.currentTime-.2)nextT=ac.currentTime+.06;
  while(nextT<ac.currentTime+.25){const c=s.ch[Math.floor(step/16)%4],i=step%16,ps=(step>>6)%4,m=s.m[step%64];/* čtyři průchody: melodie, znovu, jen rozložené akordy, melodie ve dvojhlase */if(ps!==2){if(m>=0){tone(hz(m),hz(m),d*(s.pz?1.4:2.4),s.w,s.v,nextT,mg);if(ps===3)tone(hz(m-12),hz(m-12),d*2,'triangle',s.v*.7,nextT,mg)}}else{const n=c[[0,1,2,1][i%4]]+12;tone(hz(n),hz(n),d*1.8,'sine',s.v*.7,nextT,mg)}if(i%8===0)tone(hz(c[0]-24),hz(c[0]-24),d*3,'triangle',.13,nextT,mg);if(s.drum&&i%8===4)tone(hz(c[0]-12),hz(c[0]-12),d*1.5,'triangle',.1,nextT,mg);if(i%4===2)for(const n of c)tone(hz(n),hz(n),d*1.6,'sine',.026,nextT,mg);if(s.drum){if(i%4===0)tone(110,45,.12,'sine',.22,nextT,mg);if(i%4===2)hiss(.05,6000,.05,nextT,mg);if(i%8===4)hiss(.09,1800,.12,nextT,mg)}step++;nextT+=d}},80);
let vib=true;export const setVib=v=>{vib=v};export function buzz(p){if(vib)try{navigator.vibrate?.(p)}catch{}}

/* tichý motor podle rychlosti */
export function engine(v,t){if(!on())return;if(!eng){const a=ac.createOscillator(),b=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();a.type='sawtooth';b.type='triangle';f.type='lowpass';f.frequency.value=420;g.gain.value=0;a.connect(f);b.connect(f);f.connect(g).connect(dst);a.start();b.start();eng={a,b,g,f}}const n=ac.currentTime,h=52+v*2.1+(t?26:0);eng.a.frequency.setTargetAtTime(h,n,.09);eng.b.frequency.setTargetAtTime(h*1.505,n,.09);eng.f.frequency.setTargetAtTime(t?900:420,n,.1);eng.g.gain.setTargetAtTime(sfx&&v>0?.035+.0006*v:0,n,.08)}
export function engineOff(){if(eng&&ac)eng.g.gain.setTargetAtTime(0,ac.currentTime,.06)}
