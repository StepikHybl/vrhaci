// Spojení dvou hráčů: místnost podle kódu, přenos stavu farmy, společné hodiny, návrhy a společné akce.
import {openRoom,newCode} from './net.js';
import {Store,ls} from './store.js';
import {NAMES,CRITTERS,COLORS} from './data.js';
export const now=()=>performance.timeOrigin+performance.now();
const pick=a=>a[Math.floor(Math.random()*a.length)],rid=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>(b%36).toString(36)).join('');
export const P=ls.get('profil')||{nm:pick(NAMES),an:pick(CRITTERS),col:pick(COLORS.slice(0,8)),car:{b:0,c:pick(COLORS.slice(0,8)),s:0}};
export const saveP=()=>{ls.set('profil',P);N.dirty=1};if(!ls.get('profil'))ls.set('profil',P);
let dev=ls.get('dev');if(!dev){dev=rid(6);ls.set('dev',dev)}
export const S=new Store(dev);
export const N={room:null,code:null,mate:null,gone:0,full:false,since:0,off:0,offT:0,rtt:999,live:{},prop:null,yes:null,ses:null,no:null,dirty:0,fid:ls.get('fid'),on:{},sync:false,lastSes:null};
const num=v=>typeof v==='number'&&isFinite(v);
let ack=0,peerKey='',pingId=0,pingAt=0,pingSent=0,lastPo=0,po=null,pings=[],last='',lastPubAt=0;
export const mp=()=>N.mate?.presence||{};
export const online=()=>!!N.mate&&!N.gone;
export const isHost=()=>!N.mate||(S.dev+N.room.me)<((mp().dev||'')+N.mate.peer);
/* během závodu nebo minihry se posun hodin nemění, ani když spojení na chvíli vypadne */
export const T=()=>now()+(N.hold??(N.mate&&!isHost()?N.off:0));
export const holdClock=on=>{N.hold=null;if(on)N.hold=T()-now()};
export const mateName=()=>typeof mp().nm==='string'?mp().nm.slice(0,20):'Parťák';
export const mateAn=()=>CRITTERS.includes(mp().an)?mp().an:'zajic';
export const mateCol=()=>COLORS.includes(mp().col)?mp().col:'#4cc9f0';
export const mateCar=()=>{const c=mp().car||{};return{b:c.b===1?1:0,c:COLORS.includes(c.c)?c.c:'#4cc9f0',s:num(c.s)?Math.max(0,Math.min(7,c.s|0)):0,a:mateAn()}};
export const score=()=>(S.get('g:goal',0)||0)*1000+Math.min(999,S.count('race')*5+S.count('harv')/10|0);

/* ---- ukládání ---- */
export function save(){if(!N.fid)return;ls.set('farma',S.dump());ls.set('fid',N.fid);S.dirty=false}
export function loadFarm(){const a=ls.get('farma');if(a&&N.fid)S.load(a)}
export function newFarm(){N.fid=rid(10);S.load([]);S.set('m:farm',{seed:1+Math.floor(Math.random()*1e6),at:Date.now()});save()}
setInterval(()=>{if(S.dirty)save()},1500);addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());

/* ---- odesílání ---- */
export function pub(){
  const r=N.room;if(!r)return;const m=N.mate,p={nm:P.nm,an:P.an,col:P.col,car:P.car,dev:S.dev,fid:N.fid,sc:score(),w:m?.peer||null,pi:pingId||null,po,ea:ack,prop:N.prop,yes:N.yes,no:N.no,ses:isHost()?N.ses:null,ok:pings.length>=3?1:null,
    e:null,et:null,...N.live};
  if(m&&mp().fid===N.fid&&N.fid){const o=S.out(num(mp().ea)?mp().ea:0);if(o){p.e=o.e;p.et=o.to}}
  const j=JSON.stringify(p);if(j===last)return;last=j;for(const k of N.keys||[])if(!(k in p))p[k]=null;N.keys=Object.keys(p);r.presence(p)
}
export function live(o){for(const k in o)if(o[k]==null)delete N.live[k];else N.live[k]=o[k]}

/* ---- příjem ---- */
function sync(){
  const r=N.room;if(!r)return;const me=r.me,all=r.peers().filter(p=>!p.presence.by&&p.presence.nm);
  if(N.mate){const m=all.find(p=>p.peer===N.mate.peer);if(m&&!(m.presence.w&&m.presence.w!==me)){N.mate=m;if(N.gone){N.gone=0;N.on.back?.()}}
    else{const again=all.find(p=>p.presence.dev===mp().dev&&(!p.presence.w||p.presence.w===me));if(again)setMate(again);else if(!N.gone)N.gone=now()-(r.peers().some(p=>p.peer===N.mate.peer)?4500:0)}}
  if(!N.mate){const ok=all.find(p=>!p.presence.w||p.presence.w===me);N.full=!ok&&all.length>0;if(ok){setMate(ok);N.on.join?.()}}
  /* dva stejní na jednom ostrově by se pletli: ten, kdo si nevybíral, dostane jiné zvířátko a barvu */
  if(N.mate&&!isHost()){let ch=0;const o=(L,v)=>L[(L.indexOf(v)+1+Math.floor(Math.random()*(L.length-1)))%L.length];if(P.an===mp().an&&(!P.own||mp().own)){P.an=o(CRITTERS,P.an);ch=1}if(P.car.c===mp().car?.c&&!P.carOwn){P.car.c=o(COLORS.slice(0,8),P.car.c);ch=1}if(P.nm===mp().nm){P.nm=o(NAMES,P.nm);ch=1}if(P.col===mp().col){P.col=o(COLORS.slice(0,8),P.col);ch=1}if(ch){saveP();N.on.look?.()}}
  if(N.mate){const p=mp();
    if(num(p.pi)&&(!po||po[0]!==p.pi))po=[p.pi,Math.round(now())];
    if(Array.isArray(p.po)&&p.po.every(num)&&p.po[0]===pingId&&lastPo!==pingId){lastPo=pingId;const t=now(),rt=t-pingSent;pings.push([rt,p.po[1]+rt/2-t]);if(pings.length>10)pings.shift();const b=pings.reduce((a,c)=>c[0]<a[0]?c:a);N.rtt=b[0];N.offT=b[1];if(pings.length<4||Math.abs(N.offT-N.off)>300)N.off=N.offT}
    farm(p);
    if(p.prop&&typeof p.prop==='object'&&p.prop.id!==N.seenProp&&p.prop.id!==N.dup){N.seenProp=p.prop.id;N.on.prop?.(p.prop)}
    if(!p.prop&&N.seenProp){N.seenProp=null;N.on.prop?.(null)}
    if(N.prop&&p.no===N.prop.id){const q=N.prop;N.prop=null;N.on.refused?.(q)}
    /* oba chtějí totéž ve stejnou chvíli: není na co čekat */
    if(isHost()&&N.prop&&p.prop&&same(N.prop,p.prop)&&N.lastSes!==p.prop.id){const q=N.prop;N.prop=null;N.yes=null;N.dup=p.prop.id;begin(q)}
    if(isHost()){if(N.prop&&p.yes===N.prop.id){const q=N.prop;N.prop=null;begin(q)}
      else if(p.prop&&N.yes===p.prop.id&&N.lastSes!==p.prop.id)begin(p.prop)}
    else if(p.ses&&typeof p.ses==='object'&&p.ses.id!==N.lastSes&&num(p.ses.start)){N.lastSes=p.ses.id;N.prop=null;N.on.ses?.(p.ses)}
  }
  pub();N.on.any?.()
}
function setMate(m){N.mate=m;N.gone=0;pings=[];N.off=N.offT=0;lastPo=pingId;po=null;if(peerKey!==m.peer){peerKey=m.peer;ack=0}N.sync=false;if(mpDev()===S.dev){/* dvě karty stejného prohlížeče: každá potřebuje vlastní počítadla */if(N.room.me>m.peer)S.dev=S.dev.slice(0,5)+'b'}}
const mpDev=()=>N.mate?.presence?.dev;
function farm(p){
  if(typeof p.fid!=='string'||!N.fid){if(typeof p.fid==='string'&&!N.fid){N.fid=p.fid;S.load([]);ack=0}return}
  if(p.fid!==N.fid){const mine=score(),his=num(p.sc)?p.sc:0;if(his>mine||(his===mine&&p.fid<N.fid)){if(mine>0)ls.set('zaloha',{fid:N.fid,d:S.dump()});N.fid=p.fid;S.load([]);ack=0;N.sync=false;N.on.adopt?.()}return}
  if(Array.isArray(p.e)&&num(p.et)&&p.et>ack){S.apply(p.e);ack=p.et}
  if(!N.sync&&S.has('m:farm')&&(!p.e||p.et<=ack)){N.sync=true;ls.set('par',N.code);N.on.synced?.()}
}
function begin(q){N.lastSes=q.id;const s={id:q.id,type:q.type,arg:q.arg??null,start:Math.round(T()+(q.type==='buy'?150:900)),seed:1+Math.floor(Math.random()*1e6)};N.ses=s;pub();N.on.ses?.(s)}
/* návrh společné akce: spustí se, až ho druhý potvrdí */
export function propose(type,arg=null){if(!online())return false;N.prop={id:rid(5),type,arg};pub();return true}
export function cancelProp(){N.prop=null;pub()}
export const same=(a,b)=>a&&b&&a.type===b.type&&(a.type!=='buy'||JSON.stringify(a.arg)===JSON.stringify(b.arg));
export function accept(id){N.prop=null;N.yes=id;pub();if(isHost())sync()}
export function refuse(id){N.no=id;pub()}

export function tickLink(dt){
  if(!N.room)return;
  if(online())N.off+=(N.offT-N.off)*Math.min(1,dt*2);
  if(N.mate&&N.gone&&now()-N.gone>5000){N.mate=null;N.gone=0;N.prop=N.yes=N.ses=null;N.sync=false;peerKey='';ack=0;N.on.left?.();sync()}
  if(N.mate&&now()-pingAt>(lastPo===pingId?(pings.length<6?90:1500):1600)){pingAt=now();pingId++;pingSent=now();pub()}
  if(now()-lastPubAt>90){lastPubAt=now();pub()}
}
export function openCode(code){leave();N.code=code;N.since=now();N.room=openRoom(code);N.room.on(sync);last='';pub()}
export const makeCode=newCode;
export function leave(){if(N.room){const r=N.room;r.on(()=>{});r.presence({by:1});setTimeout(r.close,300)}N.room=null;N.mate=null;N.gone=0;N.full=false;N.prop=N.yes=N.ses=null;N.live={};N.keys=[];N.sync=false;peerKey='';ack=0;pings=[];po=null;last=''}
/* je parťák ve stejné společné akci? */
export const together2=()=>online()&&!!N.live.sid&&mp().sid===N.live.sid;
export const direct=()=>!!N.mate&&N.room.direct(N.mate.peer);
