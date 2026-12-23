// Pravidla hospodářství: objednávky, odměny, nákupy a zápis výsledků.
import {ITEMS,GOALS,GUESTS,UPG,TRACKS,ISLANDS,PENS,MAKERS,rng,pl,starCost} from './data.js';
import {S,N,online,isHost} from './link.js';
import {adopt} from './mazlik.js';
import {goalN,goal,has,goodsNow,beauty,cleared,plotKey,recipes} from './world.js';
export const lead=()=>!online()||(isHost()&&N.sync);
export const order=i=>{const o=S.get('o:'+i);return o&&Array.isArray(o.g)&&o.g.every(q=>ITEMS[q[0]]&&q[1]>0)?o:null};
export function genOrder(i,n){
  const L=goalN(),r=rng((S.get('m:farm')?.seed||1)*7+i*1013+n*7919),pool=goodsNow();
  const w=pool.map((k,j)=>1+(j>pool.length-4?1.2:0)),pick=()=>{let t=r()*w.reduce((a,b)=>a+b,0);for(let j=0;j<pool.length;j++){t-=w[j];if(t<=0){w[j]=0;return pool[j]}}return pool[0]};
  const kinds=L<1?1:Math.min(pool.length,1+Math.floor(r()*(L<4?2:L<10?2.5:3))),g=[];
  for(let j=0;j<kinds;j++){const k=pick(),v=ITEMS[k].v;let q=v<=2?3+Math.floor(r()*4):v<=4?2+Math.floor(r()*3):v<=7?1+Math.floor(r()*3):1+(r()<.35+L*.012?1:0);if(kinds>1&&q>3)q--;g.push([k,q])}
  const val=g.reduce((s,[k,q])=>s+ITEMS[k].v*q,0);
  return{n,g,r:Math.round(val*1.45+3+L*1.3),w:GUESTS[Math.floor(r()*GUESTS.length)],l:0}
}
export function ensureOrders(){if(!lead()||!S.has('m:farm'))return;for(let i=0;i<3;i++)if(!order(i))S.set('o:'+i,genOrder(i,(S.get('o:'+i)?.n||0)+1))}
export const canLoad=o=>o&&!o.l&&o.g.every(([k,q])=>S.count(k)>=q);
export function loadOrder(i){const o=order(i);if(!canLoad(o))return false;for(const[k,q]of o.g)S.add(k,-q);S.set('o:'+i,{...o,l:1,b:S.dev});return true}
export function swapOrder(i){const o=order(i);if(!o||o.l)return;S.set('o:'+i,genOrder(i,o.n+1+Math.floor(Math.random()*50)))}
export const cargo=()=>[0,1,2].map(order).filter(o=>o?.l).reduce((s,o)=>s+o.r,0);
export const loaded=()=>[0,1,2].filter(i=>order(i)?.l).length;
export const bonus=()=>Math.min(.5,beauty()/800);
export const upg=k=>S.get('u:up-'+k,0)||0;
export const ups=()=>({motor:upg('motor'),turbo:upg('turbo'),korba:upg('korba')});
export const tracks=()=>[0,...Object.keys(ISLANDS).filter(i=>ISLANDS[i].track&&has(i)&&cleared(i)).map(i=>ISLANDS[i].track)];
export const day=()=>S.get('g:day',0)||0;
/* výsledek zapisuje jen jeden telefon, druhý ho dostane se stavem farmy */
export const dayTrack=()=>{const t=tracks(),d=new Date;return t.length<2?-1:t[(d.getFullYear()*372+d.getMonth()*31+d.getDate())%t.length]};
/* počasí příštího závodu: oba telefony ho spočítají stejně, první dva závody je vždy hezky */
export const forecast=(plus=0)=>{const n=S.count('race')+plus;if(n<2)return 0;const v=rng(((S.get('m:farm')?.seed||1)*31+n*7919)>>>0)();return v<.27?1:v<.54?2:0};
/* pohár: tři tratě za sebou, plán je daný pořadím poháru, zapisují se jen umístění */
export const cupOpen=()=>tracks().length>1;
export const cupPlaces=()=>{const v=S.get('g:cup');return Array.isArray(v)?v.filter(n=>n>0&&n<4).slice(0,2):[]};
export const cupPlan=()=>{const t=tracks(),n=S.count('poharu'),o=n%t.length;return[0,1,2].map(i=>({k:t[(o+i*Math.max(1,Math.floor(t.length/3)))%t.length],w:[0,1,2][(n+i)%3]}))};
export const CPT=[5,3,1];
export function commitRace(id,r){
  const c=cargo(),n=loaded(),all=n===3?1.15:1,mult=[1.5,1.25,1][r.place-1]*(1+.12*upg('korba'))*(1+bonus())*all*(r.k===dayTrack()?1.25:1)*(r.w?1.1:1),pay=Math.round(c*mult),fr=Math.floor((r.fruits+(r.mate||0))/6),h=r.hearts*4;
  for(let i=0;i<3;i++){const o=order(i);if(o?.l)S.set('o:'+i,genOrder(i,o.n+1))}
  S.add('mince',pay+fr+h);S.add('race',1);if(S.get('g:pet'))S.add('laska',2);if(r.place===1)S.add('win',1);if(n)S.add('order',n);if(r.hearts)S.add('heart',r.hearts);
  const d=S.get('g:diff',0)||0;S.set('g:diff',Math.max(-.05,Math.min(.09,r.place===1?d-.008:d+.025)));S.set('g:day',Math.min(2,day()+1));
  const tk='q:t'+r.k,o=S.get(tk,0)||0,tm=Math.round(r.tm*10)/10,rec=tm>20&&(!o||tm<o)?(o?2:1):0;if(rec)S.set(tk,tm);
  if(r.one)S.add('jedno',1);
  let cup=null;if(r.cup){const p=[...cupPlaces(),r.place];if(p.length<3)S.set('g:cup',p);else{const s=p.reduce((a,b)=>a+CPT[b-1],0),tr=s>=13?1:s>=9?2:3,m=Math.round((45+goalN()*13)*[1,.6,.35][tr-1]);S.set('g:cup',0);S.add('poharu',1);S.add('pohar'+tr,1);S.add('mince',m);cup={s,tr,m}}cup={...cup,p}}
  S.set('q:res',{id,t:'race',w:r.w|0,one:r.one?1:0,cup,p:r.place,c,pay,fr,h,all:n===3?1:0,n,tm,rec})
}
export function commitNight(id,r){const q=r.ok/r.n,c=Math.round((14+goalN()*7)*(q>=.9?1.3:q)+4);S.add('mince',c);S.set('g:day',0);S.add('night',1);S.set('q:res',{id,t:'night',ok:r.ok,n:r.n,pay:c})}
export function commitFish(id,r){const n=Math.ceil(r.n/2);S.add('ryba',n);S.add('fish',r.n);S.set('q:res',{id,t:'fish',n:r.n,got:n})}
export function commitCake(id,r){const c=Math.round((r.n*1.6+r.perf*2+(r.full?25:0))*(1+goalN()*.05)),b=S.get('g:cake',0)||0,rec=r.n>b?1:0;if(rec)S.set('g:cake',r.n);S.add('mince',c);S.add('cake',1);S.set('q:res',{id,t:'cake',n:r.n,pf:r.perf,pay:c,rec,full:r.full})}
export function commitFog(id,r){const c=Math.round(r.n*2.6*(1+goalN()*.05)),b=S.get('g:fog',0)||0,rec=r.n>b?1:0;if(rec)S.set('g:fog',r.n);S.add('mince',c);S.add('perly',r.n);S.set('q:res',{id,t:'fog',n:r.n,pay:c,rec:rec&&b?1:0})}
export function commitDig(id,r){const c=Math.round(r.n*4*(1+goalN()*.05));S.add('mince',c);S.set('q:res',{id,t:'dig',n:r.n,pay:c})}
const payOnce=(what,c)=>S.set('c:za-'+what+':mince',-c);
export function commitTower(id,r){const g=goal();if(r.ok&&g&&g.id===r.arg?.g){payOnce(g.id,g.c);S.add('tower',1);S.set('g:goal',goalN()+1);S.set('u:'+g.id,1)}S.set('q:res',{id,t:'tower',ok:r.ok?1:0})}
export function buyBlock(){const g=goal();if(!g)return null;if(g.at&&!cleared(g.at))return'Nejdřív spolu vykliďte '+ISLANDS[g.at].ak;if(S.count('mince')<g.c)return'Chybí ještě '+pl(g.c-S.count('mince'),'mince','mince','mincí');return''}
export function commitBuy(a){
  if(a?.pet){adopt(a.pet);return}
  if(a?.up){const u=UPG.find(u=>u.k===a.up),l=upg(a.up);if(u&&l<3&&S.count('mince')>=u.c[l]){payOnce('up-'+a.up+l,u.c[l]);S.set('u:up-'+a.up,l+1)}return}
  if(a?.star){const n=S.get('g:star',0)||0;if(goal()||a.star!==n+1||S.count('mince')<starCost(n))return;payOnce('hv'+(n+1),starCost(n));S.set('g:star',n+1);return}
  const g=goal();if(!g||g.id!==a?.g||g.t==='tower'||buyBlock())return;payOnce(g.id,g.c);S.set('g:goal',goalN()+1);S.set('u:'+g.id,1)
}
export function starterFarm(){for(let i=0;i<9;i++)S.set(plotKey('home',i),i<6?['mrkev',1,0]:0);S.add('mince',10);[['cesta',-1,0],['cesta',0,0],['cesta',1,0],['cesta',2,0],['cesta',0,-1],['lampa',1,-1],['kvet1',-1,-2],['plot',-3,4],['plot',-2,4],['plot',-1,4],['kvet2',3,1],['lavicka',1,-2]].forEach((d,i)=>S.set('d:start'+i,[d[0],'home',d[1],d[2]]));ensureOrders()}
export {ITEMS,GOALS,recipes};
