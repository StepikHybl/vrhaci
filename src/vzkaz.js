// Vzkazy ve schránce. Jdou přes veřejné servery, proto se šifrují klíčem, který znají jen tyhle dva telefony.
import {ls} from './store.js';
import {S} from './link.js';
const sub=globalThis.crypto?.subtle,b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),CV={name:'ECDH',namedCurve:'P-256'};
let mine=null;const keys=new Map();
export async function initMail(){if(!sub||mine)return;try{let j=ls.get('klic');if(!j){const k=await sub.generateKey(CV,true,['deriveKey']);j={d:await sub.exportKey('jwk',k.privateKey),p:b64(await sub.exportKey('raw',k.publicKey))};ls.set('klic',j)}mine={k:await sub.importKey('jwk',j.d,CV,false,['deriveKey']),p:j.p}}catch{}}
/* veřejná půlka klíče se uloží do ostrova, soukromá telefon nikdy neopustí */
export function shareKey(){if(mine&&S.get('e:'+S.dev)!==mine.p)S.set('e:'+S.dev,mine.p)}
const others=p=>S.keys(p).map(k=>k.slice(2)).filter(d=>d!==S.dev);
export const mateKey=()=>{let b=null,t=-1;for(const d of others('e:')){const e=S.m.get('e:'+d);if(e[1]>t){t=e[1];b=d}}return b};
async function shared(d){const p=S.get('e:'+d);if(!mine||typeof p!=='string')return null;if(!keys.has(p))keys.set(p,sub.importKey('raw',un(p),CV,false,[]).then(q=>sub.deriveKey({name:'ECDH',public:q},mine.k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])));return keys.get(p)}
export async function send(text){const to=mateKey(),k=to&&await shared(to);if(!k)return false;const iv=crypto.getRandomValues(new Uint8Array(12)),c=await sub.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(text));S.set('n:'+S.dev,[b64(c),b64(iv),Date.now(),to]);S.add('vzkaz',1);return true}
export async function open(from){const v=S.get('n:'+from);if(!Array.isArray(v))return null;try{const k=await shared(from===S.dev?v[3]:from);return new TextDecoder().decode(await sub.decrypt({name:'AES-GCM',iv:un(v[1])},k,un(v[0])))}catch{return null}}
export const unread=()=>others('n:').find(d=>{const v=S.get('n:'+d);return Array.isArray(v)&&v[2]>(S.get('z:'+S.dev,0)||0)})||null;
export const markRead=d=>S.set('z:'+S.dev,S.get('n:'+d)[2]);
export const sentState=()=>{const v=S.get('n:'+S.dev);if(!Array.isArray(v))return null;return{t:v[2],read:others('z:').some(d=>S.get('z:'+d)>=v[2])}};
