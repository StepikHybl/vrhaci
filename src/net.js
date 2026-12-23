// Propojení dvou telefonů podle pětimístného kódu.
// 1) Základ: několik veřejných MQTT serverů najednou. Funguje na jakékoli síti, stačí, když odpovídá jeden.
// 2) Zrychlení: jakmile se telefony najdou, zkusí se přímé spojení po Wi‑Fi (WebRTC). Když nejde, nevadí.
// Posílá se jen stav hry a náhodné jméno. STUN se nepoužívá, takže se na servery nedostane IP adresa.
import mqtt from 'mqtt';
import {brokers} from 'brokers';

export const newCode=()=>String(10000+crypto.getRandomValues(new Uint32Array(1))[0]%90000);
const now=()=>performance.now(),GAP=85;

export function openRoom(code){
  const self=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const base='jahodovy-ostrov/v1/'+code+'/',people=new Map(),servers=[],sigSeen=new Set();
  let mine={},seq=0,queued=false,closed=false,cb=()=>{},lastWire=-1e9,wireT=0,sigN=0;
  const fire=()=>queueMicrotask(()=>closed||cb());
  const wire=o=>{const s=JSON.stringify(o);for(const c of servers)if(c.connected)c.publish(base+self,s,{qos:0})};
  const packet=()=>({i:self,s:seq,p:mine});
  const beat=()=>{clearTimeout(wireT);wireT=0;lastWire=now();wire(packet())};
  /* nejvýš 12 zpráv za sekundu, vždy ale odejde ten nejnovější stav */
  const soon=()=>{if(!wireT)wireT=setTimeout(beat,Math.max(0,Math.max(0,GAP-(now()-lastWire))))};

  function heard(d,direct){
    if(closed||!d||typeof d.i!=='string'||d.i===self||d.i.length>40)return;
    if(d.sig){if(d.to===self&&!sigSeen.has(d.i+d.n)){sigSeen.add(d.i+d.n);signal(d.i,d.sig)}return}
    if(typeof d.s!=='number'||!d.p||typeof d.p!=='object')return;
    let p=people.get(d.i);
    if(!p){if(people.size>12)return;people.set(d.i,p={s:-1,presence:{},pc:null,dc:null});soon();if(self<d.i)offer(d.i,p)}
    p.seen=now();if(d.s<=p.s)return;p.s=d.s;p.presence=d.p;fire()
  }
  /* ---- přímé spojení ---- */
  const live=p=>p.dc?.readyState==='open';
  function link(p,dc){p.dc=dc;dc.onmessage=e=>{try{heard(JSON.parse(e.data),true)}catch{}};dc.onopen=()=>{try{dc.send(JSON.stringify(packet()))}catch{}fire()};dc.onclose=()=>{soon();fire()}}
  const peer=()=>new RTCPeerConnection({iceServers:[]});
  const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();pc.addEventListener('icegatheringstatechange',()=>pc.iceGatheringState==='complete'&&r());setTimeout(r,1500)});
  const say=(to,desc)=>wire({i:self,to,n:++sigN,sig:{type:desc.type,sdp:desc.sdp}});
  async function offer(id,p){try{const pc=p.pc=peer();link(p,pc.createDataChannel('hra'));await pc.setLocalDescription();await gathered(pc);if(!closed)say(id,pc.localDescription)}catch{}}
  async function signal(id,s){
    if(typeof s.sdp!=='string')return;
    try{
      let p=people.get(id);if(!p)people.set(id,p={s:-1,presence:{},pc:null,dc:null,seen:now()});
      if(s.type==='offer'){p.pc?.close();const pc=p.pc=peer();pc.ondatachannel=e=>link(p,e.channel);await pc.setRemoteDescription(s);await pc.setLocalDescription();await gathered(pc);if(!closed)say(id,pc.localDescription)}
      else if(s.type==='answer'&&p.pc?.signalingState==='have-local-offer')await p.pc.setRemoteDescription(s)
    }catch{}
  }
  /* ---- servery ---- */
  for(const url of brokers)try{
    const c=mqtt.connect(url,{clientId:'jo-'+self+Math.random().toString(36).slice(2,6),clean:true,keepalive:20,reconnectPeriod:2000,connectTimeout:7000});
    c.on('connect',()=>{c.subscribe(base+'+',{qos:0},()=>{if(!closed){beat();fire()}})});
    c.on('message',(t,m)=>{try{heard(JSON.parse(m.toString()))}catch{}});c.on('error',()=>{});c.on('close',fire);servers.push(c)
  }catch(e){console.warn('Server',url,e)}
  const timer=setInterval(()=>{
    if(now()-lastWire>1200)beat();
    for(const[id,p]of people)if(now()-p.seen>6000){p.pc?.close();people.delete(id);fire()}
  },400);
  const close=()=>{if(closed)return;closed=true;clearInterval(timer);clearTimeout(wireT);removeEventListener('pagehide',close);for(const p of people.values())p.pc?.close();for(const c of servers)c.end(true)};
  addEventListener('pagehide',close);
  return{
    me:self,code,close,
    on:f=>{cb=f},
    peers:()=>[...people].filter(([,p])=>p.s>=0).map(([peer,p])=>({peer,presence:p.presence})),
    online:()=>servers.some(c=>c.connected),
    direct:id=>{const p=people.get(id);return!!p&&live(p)},
    presence(patch){
      mine={...mine};for(const k in patch)if(patch[k]===null)delete mine[k];else mine[k]=patch[k];
      if(queued||closed)return;queued=true;
      queueMicrotask(()=>{queued=false;if(closed)return;seq++;const s=JSON.stringify(packet());let all=people.size>0;
        for(const p of people.values())if(live(p)){try{p.dc.send(s)}catch{all=false}}else all=false;
        if(!all)soon()})
    }
  }
}
