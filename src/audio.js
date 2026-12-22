let ac=null,mute=false;
export const setMute=m=>{mute=m};
export function wake(){if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)}catch{}ac?.resume?.().catch?.(()=>{})}
const on=()=>ac&&!mute&&ac.state==='running';
function tone(f,f2,d,type='triangle',v=.2,at=0){if(!on())return;const t=ac.currentTime+at,o=ac.createOscillator(),q=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(ac.destination);o.start(t);o.stop(t+d)}
function hiss(d,f,v){if(!on())return;const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),w=ac.createBiquadFilter(),q=ac.createGain();s.buffer=b;w.type='bandpass';w.frequency.value=f;q.gain.value=v;s.connect(w).connect(q).connect(ac.destination);s.start()}
const seq=(a,d,type,v,g)=>a.forEach((f,i)=>tone(f,f*.98,d,type,v,i*g));
export function snd(k,p=1){
  if(k==='whoosh')hiss(.08,2600,.16);
  if(k==='hit'){hiss(.06,1400,.5);tone(150+p*26,70+p*20,.1,'triangle',.45)}
  if(k==='mate'){hiss(.05,1000,.22);tone(120+p*22,60,.09,'triangle',.22)}
  if(k==='miss'){tone(1500,500,.2,'square',.13);tone(2100,900,.14,'square',.08,.02)}
  if(k==='plate'){tone(2400,1900,.35,'triangle',.22);tone(3300,2900,.25,'sine',.12)}
  if(k==='bomb'){hiss(.5,220,1.2);tone(120,30,.45,'sawtooth',.3)}
  if(k==='apple'){hiss(.1,3500,.3);tone(520,1050,.14,'sine',.25)}
  if(k==='gold')seq([660,880,1320],.16,'sine',.2,.06);
  if(k==='life')seq([523,659,784,1047],.2,'sine',.24,.09);
  if(k==='clear')seq([392,523,659,784],.16,'triangle',.25,.07);
  if(k==='break'){hiss(.35,500,.8);tone(110,40,.3,'sawtooth',.2)}
  if(k==='boss')seq([196,185,175],.28,'sawtooth',.14,.22);
  if(k==='over')seq([392,330,262,196],.26,'triangle',.25,.16);
  if(k==='tick')tone(880,860,.08,'square',.1);
  if(k==='join')seq([523,784],.14,'triangle',.25,.1)
}
export function buzz(p){try{navigator.vibrate?.(p)}catch{}}
