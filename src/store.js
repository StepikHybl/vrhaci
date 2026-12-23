// Stav farmy jako mapa klíč → [hodnota, čas, kdo]. Novější zápis vyhrává, takže se dva telefony
// vždy dopočítají ke stejnému výsledku, i když hráli chvíli každý zvlášť.
// Počítadla (mince, zboží) má každý telefon vlastní a sčítají se, takže se nic nepřepíše.
const KEY=/^[a-z]:[\w.:-]{1,48}$/i;
export class Store{
  constructor(dev){this.dev=dev;this.m=new Map();this.seq=0;this.q=new Map();this.tot={};this.clock=0;this.on=()=>{};this.dirty=false}
  get(k,d=null){const e=this.m.get(k);return e?e[0]:d}
  has(k){return this.m.has(k)}
  set(k,v){const o=this.m.get(k);this.clock=Math.max(Date.now(),this.clock+1,(o?o[1]:0)+1);this.put(k,[v,this.clock,this.dev]);this.q.set(k,++this.seq)}
  put(k,e){const o=this.m.get(k);this.m.set(k,e);if(k[0]==='c'){const it=k.slice(k.lastIndexOf(':')+1);this.tot[it]=(this.tot[it]||0)+(+e[0]||0)-(o?+o[0]||0:0)}this.dirty=true;this.on(k,o?o[0]:null,e[0],e[2])}
  add(item,n){const k='c:'+this.dev+':'+item;this.set(k,(this.get(k,0)||0)+n)}
  count(item){return Math.max(0,Math.round(this.tot[item]||0))}
  keys(p){const r=[];for(const k of this.m.keys())if(k.startsWith(p))r.push(k);return r}
  /* co ještě druhý telefon nepotvrdil */
  out(ack,max=60){const r=[];for(const[k,s]of this.q)if(s>ack)r.push([s,k]);r.sort((a,b)=>a[0]-b[0]);const c=r.slice(0,max);return c.length?{to:c[c.length-1][0],e:c.map(([,k])=>[k,...this.m.get(k)])}:null}
  apply(es){let n=0;const lim=Date.now()+6e5;for(const e of es){if(!Array.isArray(e)||e.length!==4)continue;const[k,v,t,b]=e;if(typeof k!=='string'||!KEY.test(k)||typeof t!=='number'||t>lim||typeof b!=='string'||b.length>12||JSON.stringify(v)?.length>(k[0]==='n'?1900:400))continue;
    const o=this.m.get(k);if(o&&(o[1]>t||(o[1]===t&&o[2]>=b)))continue;if(k[0]==='c'&&!Number.isFinite(v))continue;this.put(k,[v,t,b]);n++}return n}
  /* obnova ze zálohy: všechno se zapíše jako nové, takže to převezme i druhý telefon */
  restore(a){const o=[...this.m.keys()],B=new Map(a.map(e=>[e[0],e[1]]));for(const[k,v]of B)if(KEY.test(k))this.set(k,v);for(const k of o)if(!B.has(k))this.set(k,k[0]==='c'?0:null)}
  dump(){return[...this.m].map(([k,e])=>[k,...e])}
  load(a){this.m.clear();this.q.clear();this.tot={};const f=this.on;this.on=()=>{};this.apply(a);for(const k of this.m.keys())this.q.set(k,++this.seq);this.on=f;this.dirty=false}
}
/* zkušební stránka pouští dvě hry vedle sebe, každá má vlastní úložiště podle jména okna */
const PRE=/^ostrov-zk\w-$/.test(globalThis.name||'')?globalThis.name:'ostrov-';
export const ls={get(k,d=null){try{const v=localStorage.getItem(PRE+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(PRE+k,JSON.stringify(v));return true}catch{return false}}};
