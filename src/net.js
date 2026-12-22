// Propojení dvou telefonů přes WebRTC podle pětimístného kódu. Veřejná relé slouží jen
// k prvnímu nalezení, hra pak běží přímo mezi telefony. Stačí, když projde jedna z cest.
import {strategies} from 'strategies';

const VERSION='v2';
export const newCode=()=>String(10000+crypto.getRandomValues(new Uint32Array(1))[0]%90000);

export function openRoom(code){
  const self=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const people=new Map(),chans=[];let mine={},seq=0,queued=false,closed=false,cb=()=>{};
  const fire=()=>queueMicrotask(()=>closed||cb());
  const packet=()=>({i:self,s:seq,p:mine});
  strategies.forEach(({join,config},n)=>{
    try{
      const room=join({appId:'stepikhybl-vrhaci-nozu',identity:'none',...config},VERSION+'-'+code),act=room.makeAction('stav'),live=new Set();
      room.onPeerJoin(({peerId})=>{live.add(peerId);act.send(packet(),{target:peerId}).catch(()=>{})});
      room.onPeerLeave(({peerId})=>{live.delete(peerId);for(const[id,p]of people)if(p.links.delete(n+peerId)&&!p.links.size)people.delete(id);fire()});
      act.onMessage((d,c)=>{
        if(!d||typeof d.i!=='string'||d.i===self||typeof d.s!=='number'||!d.p||typeof d.p!=='object')return;
        let p=people.get(d.i);if(!p){if(people.size>12)return;people.set(d.i,p={links:new Set(),s:-1,presence:{}})}
        p.links.add(n+c.peerId);if(d.s<p.s)return;p.s=d.s;p.presence=d.p;fire()
      });
      chans.push({room,act,live})
    }catch(e){console.warn('Cesta',n,'selhala',e)}
  });
  const close=()=>{if(closed)return;closed=true;removeEventListener('pagehide',close);for(const c of chans)c.room.leave().catch(()=>{})};
  addEventListener('pagehide',close);
  return{
    me:self,code,close,
    on:f=>{cb=f},
    peers:()=>[...people].map(([peer,p])=>({peer,presence:p.presence})),
    online:()=>people.size>0||strategies.some(s=>Object.values(s.sockets()).some(w=>w?.readyState===1)),
    presence(patch){
      mine={...mine};for(const k in patch)if(patch[k]===null)delete mine[k];else mine[k]=patch[k];
      if(queued||closed)return;queued=true;
      queueMicrotask(()=>{queued=false;if(closed)return;seq++;for(const c of chans)if(c.live.size)c.act.send(packet()).catch(()=>{})})
    }
  }
}
