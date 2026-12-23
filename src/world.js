// Svět: moře, ostrovy, farma, zvířata, budovy, ozdoby a pohyb po mapě.
import {ISLANDS,CROPS,ITEMS,PENS,MAKERS,GOALS,DECO,TAU,rng,NOTES,PRAISE,GUESTS,PETS as JMENA,holiday} from './data.js';
import {put,sprite,withCtx,INK,SE,CREAM} from './art.js';
import {S,N,P,T,online,mp,mateAn,mateCol,mateName,isHost,live} from './link.js';
import {V,x,clamp,lerp,ease,back,screen,text,FX,flyTo,bubble,confetti} from './view.js';
import {snd,buzz} from './audio.js';
import {grain} from './obzor.js';
export const cam={x:0,y:.4,z:1,vx:0,vy:0,to:null,min:.3};
export const fx=new FX();
export const st={seed:'mrkev',edit:false,sel:null,ghost:null,dark:0,darkTo:0,combo:0,comboT:0,rise:{},av:{x:.6,y:.8,tx:.6,ty:.8,em:0,emT:0,f:1,w:0},mv:{x:.9,y:1,w:0,f:1},hint:null,lastHarv:0,mateHarv:0,heartT:0,locked:false,shake:0,anim:{},night:false};
export const hooks={ui:()=>{},open:()=>{},sfx:()=>{}};
const DK=Object.fromEntries(DECO.map(d=>[d.k,d]));
export const goalN=()=>S.get('g:goal',0)||0,goal=()=>GOALS[goalN()]||null,has=id=>!!S.get('u:'+id);
export const owned=id=>id==='home'||has(id);
export const cleared=id=>id==='home'||!GOALS.find(g=>g.id===id&&g.t==='isle')||!!S.get('u:clr-'+id);
export const crops=()=>CROPS.filter(c=>c==='mrkev'||(c==='psenice'&&has('louka'))||(c==='jahody'&&has('haj'))||(c==='dyne'&&has('dyne'))||(c==='kakao'&&has('sopka')));
export const isles=()=>Object.keys(ISLANDS).filter(owned);
const seedOf=id=>[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;

/* ---------- tvar ostrova ---------- */
const edge=(id,a)=>{const I=ISLANDS[id],s=seedOf(id)%100,c=Math.cos(a),q=Math.sin(a),n=2.7,r=1/((Math.abs(c)**n+Math.abs(q)**n)**(1/n)),w=1+.035*Math.sin(3*a+s)+.03*Math.sin(5*a+s*1.7)+.015*Math.sin(9*a+s);return[c*r*w*I.w/2,q*r*w*I.h/2]};
export const inside=(id,tx,ty,m=0)=>{const I=ISLANDS[id],dx=tx-I.x,dy=ty-I.y,a=Math.atan2(dy/I.h,dx/I.w),e=edge(id,Math.atan2(Math.sin(a),Math.cos(a)));const L=Math.hypot(e[0]/I.w,e[1]/I.h);return Math.hypot(dx/I.w,dy/I.h)<L-m/Math.max(I.w,I.h)};
export const isleAt=(tx,ty,m=0)=>isles().find(id=>inside(id,tx,ty,m));
const blob=(id,k,oy=0)=>{const p=new Path2D,n=44,pt=[];for(let i=0;i<n;i++){const e=edge(id,i/n*TAU);pt.push([e[0]*100*k,e[1]*100*k+oy])}for(let i=0;i<n;i++){const a=pt[i],b=pt[(i+1)%n];if(!i)p.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);else p.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}p.quadraticCurveTo(pt[0][0],pt[0][1],(pt[0][0]+pt[1][0])/2,(pt[0][1]+pt[1][1])/2);p.closePath();return p};
const G={winter:['#a8dba6','#8fcd95','#c2ebbd'],spring:['#9be07e','#86d169','#b4ec97'],summer:['#8edb7a','#79cb66','#a4e88d'],autumn:['#c9d06a','#b5bd58','#dadf86']}[SE.s];
const TH={grass:G,meadow:SE.s==='winter'?['#b4e3a4','#9bd592','#cdf0be']:['#a4e27f','#8fd46b','#bdf09b'],sand:['#ffe3a3','#f7d389','#ffedc0'],forest:SE.s==='winter'?['#8ccb94','#78bb84','#a4dba6']:['#77c86b','#64b65a','#8ed982'],ice:['#e8f7ff','#cfeaf8','#fff'],hill:G,autumn:SE.s==='winter'?['#e6cf8f','#d9bd78','#f2dfa8']:['#e6c86a','#d9b553','#f2da8d'],volcano:['#8a6f86','#775d74','#a288a0'],magic:['#cdb6f2','#b99fe6','#e0d0fb']};
const cache=new Map();
function islandPic(id,lo){
  const k=id+(lo?':lo':'')+(cleared(id)?'':':w');let c=cache.get(k);if(c){cache.delete(k);cache.set(k,c);return c}
  const I=ISLANDS[id],W=(I.w+3)*100,H=(I.h+3.6)*100,sc=(lo?.32:1)*V.D*V.ts/100;c=document.createElement('canvas');c.width=W*sc;c.height=H*sc;const q=c.getContext('2d');q.scale(sc,sc);q.translate(W/2,H/2-10);
  const r=rng(seedOf(id)),[a,b,hi]=TH[I.th]||G,sand=I.th==='ice'?'#d8eefa':I.th==='volcano'?'#5f4a66':'#ffe9b8',cl=I.th==='ice'?'#9fcbe6':I.th==='volcano'?'#43324d':'#d9a86c';
  q.fillStyle='#ffffff30';q.fill(blob(id,1.2,16));q.fillStyle='#ffffff38';q.fill(blob(id,1.11,16));
  const bot=blob(id,1,34),top=blob(id,1);q.lineJoin='round';q.strokeStyle=INK;q.lineWidth=10;q.stroke(bot);q.stroke(top);q.fillStyle=cl;q.fill(bot);q.save();q.clip(bot);q.globalAlpha=.25;q.fillStyle=INK;for(let i=0;i<26;i++){const e=edge(id,i/26*Math.PI);q.beginPath();q.ellipse(e[0]*100,e[1]*100+26,9+r()*9,5,0,0,TAU);q.fill()}q.restore();
  q.fillStyle=sand;q.fill(top);
  const gr=blob(id,I.th==='sand'?.0001:.915,-5);
  if(I.th!=='sand'){q.save();q.clip(top);q.fillStyle='#0000001a';q.fill(blob(id,.935,4));q.restore();q.fillStyle=a;q.fill(gr);q.save();q.clip(gr);q.fillStyle=hi;q.globalAlpha=.65;const h=new Path2D;h.rect(-2000,-2000,4000,4000);h.addPath(blob(id,.915,5));q.fill(h,'evenodd');q.globalAlpha=1}else{q.save();q.clip(top);q.fillStyle=hi;q.globalAlpha=.8;const h=new Path2D;h.rect(-2000,-2000,4000,4000);h.addPath(blob(id,.98,4));q.fill(h,'evenodd');q.globalAlpha=1}
  const spot=()=>{const t=r()*TAU,m=Math.sqrt(r())*.86;const e=edge(id,t);return[e[0]*100*m,e[1]*100*m]};
  for(let i=0;i<24;i++){const[X,Y]=spot();q.fillStyle=i%2?b:hi;q.globalAlpha=.5;q.beginPath();q.ellipse(X,Y,26+r()*50,12+r()*22,0,0,TAU);q.fill()}q.globalAlpha=1;
  if(I.th!=='sand'){q.save();q.clip(gr);const L0=q.createRadialGradient(-I.w*14,-I.h*20,0,0,0,Math.max(I.w,I.h)*52);L0.addColorStop(0,'#fffbd838');L0.addColorStop(.6,'#fffbd800');L0.addColorStop(1,'#2a3a6a30');q.fillStyle=L0;q.fillRect(-2000,-2000,4000,4000);q.strokeStyle='#2a3a6a1c';q.lineWidth=26;q.stroke(blob(id,.905,-14));q.restore()}
  if(I.th==='hill')for(const k of[.7,.48]){q.strokeStyle=b;q.lineWidth=7;q.stroke(blob(id,k,-26))}
  if(I.th==='volcano')for(let i=0;i<7;i++){const[X,Y]=spot();q.strokeStyle='#ff8f3c';q.lineWidth=5;q.lineCap='round';q.beginPath();q.moveTo(X,Y);q.lineTo(X+20+r()*24,Y+r()*16-8);q.lineTo(X+50+r()*20,Y+r()*22-6);q.stroke()}
  const tuft=(X,Y,c)=>{q.strokeStyle=c;q.lineWidth=4;q.lineCap='round';q.beginPath();q.moveTo(X-7,Y-9);q.lineTo(X-2,Y);q.lineTo(X,Y-13);q.moveTo(X+2,Y);q.lineTo(X+8,Y-9);q.stroke()};
  for(let i=0;i<(I.th==='sand'?10:34);i++){const[X,Y]=spot();tuft(X,Y,I.th==='sand'?'#e0b96a':I.th==='ice'?'#b5dcf0':b)}
  const fl=I.th==='meadow'?46:I.th==='magic'?34:SE.s==='winter'||I.th==='ice'||I.th==='volcano'?0:I.th==='sand'?0:14;for(let i=0;i<fl;i++){const[X,Y]=spot(),c=['#fff','#ffd166','#ff8fc7','#ff8f6b'][i%4];q.fillStyle=c;for(let j=0;j<5;j++){q.beginPath();q.arc(X+Math.cos(j*1.257)*4,Y+Math.sin(j*1.257)*4,3.2,0,TAU);q.fill()}q.fillStyle='#ffb03b';q.beginPath();q.arc(X,Y,2.6,0,TAU);q.fill()}
  if(I.th==='sand')for(let i=0;i<12;i++){const[X,Y]=spot();q.fillStyle=['#ff8fa3','#fff','#ffb347'][i%3];q.beginPath();q.ellipse(X,Y,6,4.500,r()*3,0,TAU);q.fill()}
  if(id!=='home'){/* drobnosti podle prostředí, ať ostrov není prázdný */
    const near=(X,Y)=>I.plots.some(p=>Math.abs(p[0]*100-X)<75&&Math.abs(p[1]*100-Y)<75);
    const kv={grass:3,hill:6,forest:3,autumn:3,meadow:2,magic:7}[I.th]||0;for(let i=0;i<kv;i++){const[X,Y]=spot();if(near(X,Y))continue;for(let j=0;j<6;j++){const a=X+(r()-.5)*90,b2=Y+(r()-.5)*46,c=I.th==='autumn'?['#ff9f43','#f0525f','#ffd166'][j%3]:I.th==='magic'?['#fff','#ff8fc7','#b388ff'][j%3]:['#fff','#ffd166','#ff8fc7'][(i+j)%3];q.strokeStyle='#4f9e58';q.lineWidth=3;q.beginPath();q.moveTo(a,b2);q.lineTo(a,b2-12);q.stroke();q.fillStyle=INK;q.beginPath();q.arc(a,b2-15,7.500,0,TAU);q.fill();q.fillStyle=c;q.beginPath();q.arc(a,b2-15,5.200,0,TAU);q.fill();q.fillStyle='#ffffffb0';q.beginPath();q.arc(a-1.500,b2-17,1.800,0,TAU);q.fill()}}
    if(I.th==='hill'||I.th==='grass'||I.th==='forest'||I.th==='autumn'){q.fillStyle=I.th==='autumn'?'#e8d08e':'#e6d6a0';q.globalAlpha=.75;let[X,Y]=[-I.w*30,I.h*26];for(let i=0;i<13;i++){X+=44+r()*8;Y+=(r()-.62)*46;if(!near(X,Y)){q.beginPath();q.ellipse(X,Y,17,10,r()-.5,0,TAU);q.fill()}}q.globalAlpha=1}
    if(I.th==='volcano')for(let i=0;i<9;i++){const[X,Y]=spot();if(near(X,Y))continue;q.fillStyle=INK;q.beginPath();q.moveTo(X-13,Y+4);q.lineTo(X-3,Y-25);q.lineTo(X+13,Y+4);q.fill();q.fillStyle=['#ff8f3c','#b388ff','#ff6b6b'][i%3];q.beginPath();q.moveTo(X-8,Y+1);q.lineTo(X-2,Y-18);q.lineTo(X+8,Y+1);q.fill()}
    if(I.th==='ice')for(let i=0;i<8;i++){const[X,Y]=spot();q.fillStyle='#7fb8d8';q.beginPath();q.moveTo(X-12,Y+4);q.lineTo(X-2,Y-26);q.lineTo(X+12,Y+4);q.fill();q.fillStyle='#e8f8ff';q.beginPath();q.moveTo(X-7,Y+1);q.lineTo(X-2,Y-18);q.lineTo(X+3,Y+1);q.fill()}
    if(I.th==='sand')for(let i=0;i<5;i++){const[X,Y]=spot();q.fillStyle=INK;q.save();q.translate(X,Y);q.rotate(r()*3);const s=new Path2D;for(let j=0;j<10;j++){const R=j%2?6:14,a=j/10*TAU;s.lineTo(Math.cos(a)*R,Math.sin(a)*R)}s.closePath();q.lineJoin='round';q.strokeStyle=INK;q.lineWidth=5;q.stroke(s);q.fillStyle=i%2?'#ffb347':'#ff8fa3';q.fill(s);q.restore()}
  }
  {/* malé keříky, kamínky a houby u okraje: jen na okrasu, ničemu nepřekáží */
    const K={grass:['nat:ker','nat:kamen','nat:ker'],meadow:['nat:ker','de:vlcimak','nat:kamen'],forest:['de:houby','nat:ker','nat:parez','nat:kamen'],hill:['nat:kamen','nat:ker','nat:kamen'],autumn:['de:houby','nat:kamen','nat:ker'],sand:['nat:kamen','nat:trs'],ice:['nat:kra','nat:kamen'],volcano:['nat:kamen','nat:kamen'],magic:['nat:ker','de:kvet1','nat:kamen']}[I.th]||['nat:kamen'],n=id==='home'?7:15,o=[];
    for(let i=0;i<n;i++){const a=(i+r()*.7)/n*TAU,e=edge(id,a),m=.74+r()*.12,X=e[0]*100*m,Y=e[1]*100*m;if(I.plots.some(p=>Math.hypot(p[0]*100-X,p[1]*100-Y)<105)||I.trees.some(p=>Math.hypot(p[1]*100-X,p[2]*100-Y)<75)||Object.values(I.spots).some(p=>Math.hypot(p[0]*100-X,p[1]*100-Y)<120))continue;o.push([Y,X,K[Math.floor(r()*K.length)],.34+r()*.2,r()<.5?-1:1])}
    o.sort((a,b)=>a[0]-b[0]);for(const[Y,X,k,s,f]of o)put(q,k,X,Y+12,s,f)}
  if(SE.s==='winter'&&I.th!=='sand'&&I.th!=='volcano')for(let i=0;i<(I.th==='ice'||id==='home'?15:9);i++){const[X,Y]=spot(),w=30+r()*46;q.fillStyle='#5f9fb0';q.globalAlpha=.25;for(const d of[4,0]){if(!d){q.fillStyle='#fff';q.globalAlpha=.96}q.beginPath();q.ellipse(X,Y+d,w,w*.36,0,0,TAU);q.ellipse(X+w*.55,Y+d+4,w*.55,w*.24,0,0,TAU);q.ellipse(X-w*.5,Y+d-3,w*.5,w*.22,0,0,TAU);q.fill()}}q.globalAlpha=1;
  for(const[px,py]of I.plots){const X=px*100,Y=py*100;q.fillStyle='#00000022';q.beginPath();q.roundRect(X-47,Y-42,94,94,17);q.fill();q.fillStyle=INK;q.beginPath();q.roundRect(X-48,Y-48,96,96,18);q.fill();q.fillStyle=I.th==='volcano'?'#6b4650':'#b07a52';q.beginPath();q.roundRect(X-44,Y-44,88,88,15);q.fill();q.fillStyle=I.th==='volcano'?'#573842':'#96623f';for(let j=0;j<4;j++){q.beginPath();q.roundRect(X-38,Y-36+j*20,76,9,4.500);q.fill()}q.fillStyle='#ffffff26';q.beginPath();q.roundRect(X-40,Y-42,80,6,3);q.fill()}
  q.restore();c.ox=W/2;c.oy=H/2-10;c.uw=W;c.uh=H;cache.set(k,c);let big=0;for(const[kk]of cache)if(!kk.includes(':lo'))big++;if(big>5)for(const kk of cache.keys())if(!kk.includes(':lo')){cache.delete(kk);break}return c
}
export const clearPics=()=>cache.clear();

/* ---------- co na ostrově stojí ---------- */
const FP={stodola:[1,.6],garaz:[.9,.6],kurnik:[.6,.6],pekarna:[.9,.6],chlev:[1.1,.6],zmrz:[.8,.6],vcelin:[.8,.5],ovcin:[1,.6],pletarna:[.8,.6],kuchyne:[.9,.6],cokoladovna:[.9,.6],majak:[.7,.6],nastenka:[.6,.5],kolotoc:[1.1,.7],truhlice:[.8,.5],molo:[.9,1.1]};
const AUTO={majak:1,kolotoc:1,truhlice:1};export const built=(isl)=>Object.entries(ISLANDS[isl].spots).filter(([k])=>k==='stodola'||k==='nastenka'||has(k)||AUTO[k]);
export const spotPos=k=>{for(const id in ISLANDS){const s=ISLANDS[id].spots[k];if(s)return[ISLANDS[id].x+s[0],ISLANDS[id].y+s[1],id]}return null};
export const wild=id=>{const r=rng(seedOf(id)*3+5),I=ISLANDS[id],o=[],kinds=['ker','kamen','parez','ker','bedna','trs','kamen','ker','parez','balvan','trs','truhla','ker','balvan'];for(let i=0;i<kinds.length;i++){for(let t=0;t<60;t++){const X=I.x+(r()-.5)*I.w*.78,Y=I.y+(r()-.5)*I.h*.74;if(!inside(id,X,Y,1.500))continue;if(o.some(b=>Math.hypot(b.x-X,b.y-Y)<1.05))continue;if(I.trees.some(t=>Math.hypot(I.x+t[1]-X,I.y+t[2]-Y)<.9))continue;o.push({k:kinds[i],x:X,y:Y,i,hp:{ker:3,kamen:4,parez:3,bedna:2,trs:1,truhla:2,balvan:4}[kinds[i]]});break}}return o};
let dc=null;export const decos=()=>dc||=S.keys('d:').map(k=>[k,S.get(k)]).filter(([,v])=>Array.isArray(v)&&DK[v[0]]&&ISLANDS[v[1]]);
export const dirtyDeco=()=>{dc=null;for(const k in mk)delete mk[k]};const mk={};
export const beauty=()=>decos().reduce((s,[,v])=>s+DK[v[0]].b,0);
export function canPlace(isl,tx,ty,skip){const I=ISLANDS[isl];if(!inside(isl,I.x+tx,I.y+ty,I.th==='sand'?.9:1.3))return false;if(isl==='home'&&SE.xmas&&tx===0&&(ty===3||ty===2))return false;if(isl==='home'&&hooks.petHome?.().some(c=>c[0]===tx&&c[1]===ty))return false;if(I.plots.some(p=>p[0]===tx&&p[1]===ty))return false;
  for(const[k,s]of Object.entries(I.spots)){const f=FP[k]||[.7,.6];if(Math.abs(s[0]-tx)<f[0]+.35&&ty>s[1]-f[1]-.35&&ty<s[1]+.75+(k==='molo'?1:0))return false}
  if(I.trees.some(t=>Math.abs(t[1]-tx)<(t[0]==='sopka'?1.7:.6)&&Math.abs(t[2]-ty)<.6))return false;return!decos().some(([k,v])=>k!==skip&&v[1]===isl&&v[2]===tx&&v[3]===ty)}

/* ---------- pole, zvířata, výroba ---------- */
const now=()=>Date.now();
export const plotKey=(isl,i)=>`p:${isl}:${i}`;
export function plot(isl,i){const v=S.get(plotKey(isl,i));if(!Array.isArray(v)||!CROPS.includes(v[0]))return{c:null};const g=ITEMS[v[0]].c*1000*(v[2]?.7:1),u=(now()-v[1])/g;return{c:v[0],u:clamp(u,0,1),r:u>=1,w:!!v[2],left:Math.max(0,g-(now()-v[1]))/1000}}
export function pen(b,i){const v=S.get(`a:${b}:${i}`,0),q=PENS[b];if(!v)return q.eat?{h:1}:{u:1,r:1,left:0};const u=(now()-v)/(q.s*1000);return{u:clamp(u,0,1),r:u>=1,left:Math.max(0,q.s-(now()-v)/1000)}}
export const SLOTS=3;
export function slot(b,i){const v=S.get(`b:${b}:${i}`);if(!Array.isArray(v))return null;const r=MAKERS[b].find(r=>r.out===v[0]);if(!r)return null;const u=(now()-v[1])/(r.s*1000);return{r,u:clamp(u,0,1),done:u>=1,left:Math.max(0,r.s-(now()-v[1])/1000)}}
export const recipes=b=>MAKERS[b].filter(r=>!r.need||has(r.need));
export const goodsNow=()=>{const g=[...crops()];for(const b in PENS)if(has(b))g.push(PENS[b].give);if(has('molo'))g.push('ryba');for(const b in MAKERS)if(has(b))for(const r of recipes(b))g.push(r.out);return g};
const animalAt=(b,i)=>{const[sx,sy,id]=spotPos(b),t=T()/5200+i*.37,s=Math.floor(t),h=n=>{const r=rng((seedOf(b)+i*977+n*131)>>>0);return b==='vcelin'?[sx+(r()-.5)*3.4,sy+(r()-.5)*2+.2]:[sx+(i-(PENS[b].n-1)/2)*1.05+(r()-.5)*.7,sy+.95+(r()-.5)*.6]},a=h(s),c=h(s+1),u=clamp((t-s)*2.1,0,1),e=ease(u);return{x:lerp(a[0],c[0],e),y:lerp(a[1],c[1],e),f:c[0]>=a[0]?1:-1,m:u<1,u,id}};
const petAt=(id,i)=>{const I=ISLANDS[id],t=T()/6500+i*.41,s=Math.floor(t),h=n=>{const r=rng((seedOf(id)*3+i*577+n*177)>>>0);const a=.2+r()*2.700,e=edge(id,a),m=I.pets[0]==='kacena'?1.16:.62;return[I.x+e[0]*m*(.9+r()*.1),I.y+e[1]*m+.2]},a=h(s),c=h(s+1),u=clamp((t-s)*1.6,0,1),e=ease(u);return{x:lerp(a[0],c[0],e),y:lerp(a[1],c[1],e),f:c[0]>=a[0]?1:-1,m:u<1}};

/* ---------- akce ---------- */
export const toS=(tx,ty)=>[V.W/2+(tx-cam.x)*V.ts*cam.z,V.H/2+(ty-cam.y)*V.ts*cam.z];
export const toW=(sx,sy)=>[cam.x+(sx-V.W/2)/(V.ts*cam.z),cam.y+(sy-V.H/2)/(V.ts*cam.z)];
const gain=(it,tx,ty,n=1,d=0)=>{S.add(it,n);const[a,b]=toS(tx,ty);for(let i=0;i<Math.min(n,4);i++)flyTo(it,a,b-20,document.getElementById(it==='mince'?'coins':'bbarn'),it==='mince'?()=>snd('coin'):null,d+i*.07)};
hooks.fly=(it,tx,ty,n)=>{const[a,b]=toS(tx,ty);if(a<-20||a>V.W+20||b<0||b>V.H)return;for(let i=0;i<Math.min(n,3);i++)flyTo(it,a,b-20,document.getElementById(it==='mince'?'coins':'bbarn'),null,i*.08)};
export function hearts(tx,ty){const t=performance.now();if(t-st.heartT<900)return;st.heartT=t;S.add('heart',1);fx.icon(tx*100,ty*100-60,'srdce',3,{s:.36});snd('heart')}
function harvest(isl,i){const I=ISLANDS[isl],p=plot(isl,i),[px,py]=I.plots[i],X=I.x+px,Y=I.y+py;if(!p.r)return false;S.set(plotKey(isl,i),0);const t=performance.now();st.combo=t-st.comboT<700?st.combo+1:0;st.comboT=t;st.lastHarv=t;gain(p.c,X,Y,p.c==='dyne'?1:2);S.add('harv',1);snd('pop',st.combo);buzz(9);fx.burst(X*100,Y*100,9,['#7ed968','#4ba04a','#a9744f'],{up:1,v:260,k:'leaf',s:14});st.anim[isl+i]=t;
  if(online()&&t-st.mateHarv<1600)hearts(X,Y);if(st.combo===5)fx.text(X*100,Y*100-90,'Paráda!','#ffe27a',34);if(st.combo===8)fx.text(X*100,Y*100-90,'Mistr sklizně!','#ffb3c4',36);return true}
function sow(isl,i){const c=crops().includes(st.seed)?st.seed:'mrkev',I=ISLANDS[isl],[px,py]=I.plots[i];S.set(plotKey(isl,i),[c,now(),0]);S.add('sow',1);snd('sow');buzz(5);fx.burst((I.x+px)*100,(I.y+py)*100+8,6,['#8a5a3c','#b07a52'],{up:1,v:150,s:9});st.anim[isl+i]=performance.now()}
function water(isl,i){const v=S.get(plotKey(isl,i)),I=ISLANDS[isl],[px,py]=I.plots[i];S.set(plotKey(isl,i),[v[0],v[1],1]);snd('water');fx.burst((I.x+px)*100,(I.y+py)*100-60,8,['#7fd8f0','#4cc9f0','#d9f6ff'],{v:70,g:600,k:'ci',s:10,r:60});st.anim[isl+i]=performance.now()}
function doPlot(isl,i,first){const p=plot(isl,i),key=isl+i;if(st.swipe.has(key))return;if(!p.c){if(st.act&&st.act!=='sow')return;st.act='sow';sow(isl,i)}else if(p.r){if(st.act&&st.act!=='harv')return;st.act='harv';harvest(isl,i)}else if(!p.w){if(st.act&&st.act!=='water')return;st.act='water';water(isl,i)}else{if(first){const I=ISLANDS[isl],[px,py]=I.plots[i];fx.text((I.x+px)*100,(I.y+py)*100-50,Math.ceil(p.left)+' s',CREAM,28)}return}st.swipe.add(key)}
function tapAnimal(b,i,a){const q=PENS[b],p=pen(b,i);if(p.r){S.set(`a:${b}:${i}`,q.eat?0:now());gain(q.give,a.x,a.y);S.add('harv',1);snd('pop',i*2);buzz(9);fx.burst(a.x*100,a.y*100-30,7,['#fff','#ffe27a'],{up:1,v:200})}
  else if(p.h){if(S.count(q.eat)<1){fx.text(a.x*100,a.y*100-90,'Chybí '+ITEMS[q.eat].n.toLowerCase(),'#ffb3a0',26);snd('no');return}S.add(q.eat,-1);S.set(`a:${b}:${i}`,now());snd('feed');fx.icon(a.x*100,a.y*100-50,'srdce',2,{s:.3})}
  else{fx.icon(a.x*100,a.y*100-60,'srdce',1,{s:.34});fx.text(a.x*100,a.y*100-105,JMENA[b][i%JMENA[b].length],CREAM,26);S.add('hlad',1);snd({slepice:'cluck',krava:'moo',ovce:'baa',vcela:'buzz'}[q.a]);st.anim[b+i]=performance.now()}}
function collect(b,X,Y){let n=0;for(let i=0;i<SLOTS;i++){const s=slot(b,i);if(s?.done){S.set(`b:${b}:${i}`,0);gain(s.r.out,X,Y-.6,1,n*.1);S.add('baked',1);n++}}if(n){snd('ding');buzz(12);fx.burst(X*100,Y*100-80,12,['#ffe27a','#fff','#ff8fa3'],{up:1,v:260})}return n}
export function startBake(b,r){for(let i=0;i<SLOTS;i++)if(!slot(b,i)){for(const k in r.in)if(S.count(k)<r.in[k])return'chybi';for(const k in r.in)S.add(k,-r.in[k]);S.set(`b:${b}:${i}`,[r.out,now()]);return'ok'}return'plno'}

/* klizení nového ostrova; u: rozbitý kus má klíč x:ostrov:číslo, balvan potřebuje oba */
const wildCache={};const wl=id=>wildCache[id]||=wild(id);
export const wildLeft=id=>wl(id).filter(o=>!S.get(`x:${id}:${o.i}`));
const dmg={};
function tapWild(id,o){const k=id+o.i;st.anim['w'+k]=performance.now();
  if(o.k==='balvan'&&online()){const a=`x:${id}:${o.i}.${S.dev}`,n=(S.get(a,0)||0)+1;S.set(a,n);snd('rock');buzz(18);fx.burst(o.x*100,o.y*100-20,7,['#b9b4c7','#8d87a3'],{v:200});const by=S.keys(`x:${id}:${o.i}.`).filter(q=>(S.get(q)||0)>=3);if(by.length>=2){breakWild(id,o);return}{if(n===3)fx.text(o.x*100,o.y*100-90,'Teď '+mateName()+'!','#ffe27a',26);return}}
  else{dmg[k]=(dmg[k]||0)+1;const rock=o.k==='kamen'||o.k==='balvan';snd(rock?'rock':'chop',dmg[k]);buzz(14);fx.burst(o.x*100,o.y*100-20,7,rock?['#b9b4c7','#8d87a3']:o.k==='ker'||o.k==='trs'?['#7ed968','#4ba04a']:['#d9a066','#a9744f'],{v:200,k:rock?'sq':'leaf',s:12});if(dmg[k]<o.hp)return}
  breakWild(id,o)}
function breakWild(id,o){if(S.get(`x:${id}:${o.i}`))return;
  S.set(`x:${id}:${o.i}`,1);snd('poof');shake(5);const n=o.k==='truhla'?20+goalN()*4:o.k==='bedna'?5:2;gain('mince',o.x,o.y,n);fx.text(o.x*100,o.y*100-60,'+'+n,'#ffe27a',30);fx.ring(o.x*100,o.y*100-10,'#fff',90);
  if(!wildLeft(id).length&&!S.get('u:clr-'+id)){S.set('u:clr-'+id,1)}}
export const shake=n=>{if(!V.calm)st.shake=Math.max(st.shake,n)};

/* ---------- láhev s dopisem ---------- */
const bottle=()=>{if(goalN()<2)return null;const b=Math.floor(T()/480000),k='l:'+(b%6);if(S.get(k)===b)return null;const r=rng(b),list=isles(),id=list[Math.floor(r()*list.length)],a=.4+r()*2.200,e=edge(id,a);return{k,b,x:ISLANDS[id].x+e[0]*1.17,y:ISLANDS[id].y+e[1]*1.1+.35,note:NOTES[b%NOTES.length]}};

const GIFT=[1.300,1.500],today=()=>{const d=new Date;return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const STROM=[.3,3.100],MAIL=[-.75,-.35];export const mailOn=()=>S.count('race')>0;
export const giftOn=()=>online()&&N.sync&&S.count('race')>0&&S.get('g:dar',0)!==today();
const gm=()=>{const d=today();return[S.get('y:'+S.dev)===d,S.keys('y:').some(k=>k!=='y:'+S.dev&&S.get(k)===d)]};
function tapGift(){st.anim.gift=performance.now();S.set('y:'+S.dev,today());snd('pop',3);buzz(20);fx.burst(GIFT[0]*100,GIFT[1]*100-40,8,['#ff8fc7','#ffd166'],{v:180});giftCheck();if(giftOn())fx.text(GIFT[0]*100,GIFT[1]*100-120,'Teď '+mateName()+'!','#ffe27a',26)}
export function giftCheck(){if(giftOn()&&gm().every(Boolean)&&isHost()){S.set('g:dar',today());S.add('mince',(25+goalN()*5)*(holiday()?3:1));const g=goodsNow();for(let i=0;i<3;i++)S.add(g[g.length-1-i]||'mrkev',2)}}
/* ---------- skřítek: vidí ho jen jeden z vás, chytit ho může jen ten druhý ---------- */
export const elf=()=>{if(!online()||goalN()<2||st.night)return null;const b=Math.floor(T()/200000),u=T()%200000;if(u<25000||S.get('s:'+(b%6))===b)return null;const r=rng(b*17+5),L=isles().filter(cleared),id=r()<.55?'home':L[Math.floor(r()*L.length)],I=ISLANDS[id];let X=I.x,Y=I.y;for(let i=0;i<20;i++){const a=r()*TAU,m=.3+r()*.5,e=edge(id,a);X=I.x+e[0]*m;Y=I.y+e[1]*m;if(!I.plots.some(p=>Math.hypot(I.x+p[0]-X,I.y+p[1]-Y)<.9)&&!Object.values(I.spots).some(p=>Math.hypot(I.x+p[0]-X,I.y+p[1]-Y)<1.2))break}return{b,x:X,y:Y,id,see:(b%2===0)===isHost()}};
function tapElf(e,tx,ty){const d=Math.hypot(e.x-tx,e.y-.3-ty);if(e.see){if(d>.55)return false;live({sk:e.b});st.anim.elf=performance.now();fx.text(e.x*100,e.y*100-105,'Mě chytí jen '+mateName()+'!','#ffe27a',25);snd('emote');hooks.say?.('Vidíš ho jen ty. Řekni parťákovi, kde je!');return true}
  if(d>.75)return false;S.set('s:'+(e.b%6),e.b);S.add('skritek',1);const n=14+goalN()*3;gain('mince',e.x,e.y,n);snd('fan');buzz([20,30,40]);fx.icon(e.x*100,e.y*100-40,'srdce',5,{s:.45,r:80});fx.text(e.x*100,e.y*100-90,'Mám tě! +'+n,'#ffe27a',32);st.heartT=0;hearts(e.x,e.y);return true}
/* ---------- návštěvníci: chodí tím víc, čím hezčí ostrovy máte ---------- */
export const guests=()=>goalN()<3?0:Math.min(5,1+Math.floor(beauty()/45));
const guestAt=i=>{const t=T()/7000+i*.53,s=Math.floor(t),b=Math.floor(s/14),L=isles().filter(cleared),r0=rng((b*31+i*977)>>>0),id=L[Math.floor(r0()*L.length)],I=ISLANDS[id],h=n=>{const r=rng((n*131+i*577+b)>>>0),a=r()*TAU,e=edge(id,a),m=.25+r()*.42;return[I.x+e[0]*m,I.y+e[1]*m]},a=h(s),c=h(s+1),u=clamp((t-s)*1.6,0,1),e=ease(u);return{x:lerp(a[0],c[0],e),y:lerp(a[1],c[1],e),f:c[0]>=a[0]?1:-1,m:u<1&&u>0,b,k:GUESTS[Math.floor(r0()*GUESTS.length)],tip:S.get('v:'+i)!==b}};
function tapGuest(i,q){st.anim['g'+i]=performance.now();if(q.tip){S.set('v:'+i,q.b);const n=3+Math.floor(goalN()/2);gain('mince',q.x,q.y,n);snd('coins')}else snd('emote');fx.icon(q.x*100,q.y*100-90,'srdce',2,{s:.32});fx.text(q.x*100,q.y*100-150,PRAISE[Math.floor(Math.random()*PRAISE.length)],CREAM,24)}
/* ---------- dotyk ---------- */
const PT=new Map();let pinch=0,down=null,moved=0,lastTap=0;
export function pdown(id,sx,sy){PT.set(id,[sx,sy]);cam.to=null;if(PT.size===2){const[a,b]=[...PT.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])/cam.z;down=null;st.act=null;return}if(PT.size>2)return;
  const[tx,ty]=toW(sx,sy);down={sx,sy,tx,ty,t:performance.now(),k:'pan',cx:cam.x,cy:cam.y};moved=0;cam.vx=cam.vy=0;st.swipe=new Set();st.act=null;
  if(st.edit){const d=decoAt(tx,ty);if(st.ghost){down.k='ghost';moveGhost(tx,ty)}else if(d){down.k='deco';down.d=d}return}
  if(cam.z<.5||st.locked)return;
  for(const id of isles()){if(!cleared(id))continue;const I=ISLANDS[id],i=I.plots.findIndex(p=>Math.abs(I.x+p[0]-tx)<.5&&Math.abs(I.y+p[1]-ty)<.5);if(i>=0){if(penHit(tx,ty))break;down.k='plot';doPlot(id,i,true);return}}
}
export const finger=()=>{if(!down||PT.size!==1)return null;const a=[...PT.values()][0],w=toW(a[0],a[1]);return w.map(v=>Math.round(v*100)/100)};
export function pmove(id,sx,sy){if(!PT.has(id))return;PT.set(id,[sx,sy]);if(PT.size===2){const[a,b]=[...PT.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,w=toW(mx,my);cam.z=clamp(d/pinch,cam.min,1.5);const w2=toW(mx,my);cam.x+=w[0]-w2[0];cam.y+=w[1]-w2[1];return}
  if(!down)return;const dx=sx-down.sx,dy=sy-down.sy;moved=Math.max(moved,Math.hypot(dx,dy));const[tx,ty]=toW(sx,sy);
  if(down.k==='plot'){const[px,py]=[down.lx??down.tx,down.ly??down.ty],n=Math.max(1,Math.ceil(Math.hypot(tx-px,ty-py)/.3));for(let s=1;s<=n;s++){const ax=lerp(px,tx,s/n),ay=lerp(py,ty,s/n);for(const id of isles()){const I=ISLANDS[id],i=I.plots.findIndex(p=>Math.abs(I.x+p[0]-ax)<.5&&Math.abs(I.y+p[1]-ay)<.5);if(i>=0&&cleared(id))doPlot(id,i)}}down.lx=tx;down.ly=ty;return}
  if(down.k==='ghost'){moveGhost(tx,ty);return}
  if(down.k==='deco'&&moved>14){st.ghost={k:down.d[1][0],from:down.d[0],isl:down.d[1][1],x:down.d[1][2],y:down.d[1][3],ok:true};down.k='ghost';hooks.ui();moveGhost(tx,ty);return}
  if(moved>9){const ox=cam.x,oy=cam.y;cam.x=down.cx-dx/(V.ts*cam.z);cam.y=down.cy-dy/(V.ts*cam.z);cam.vx=lerp(cam.vx,(cam.x-ox)*60,.4);cam.vy=lerp(cam.vy,(cam.y-oy)*60,.4)}
}
export function pup(id,sx,sy){const had=PT.delete(id);if(!had||!down)return;if(PT.size)return;const d=down;down=null;if(d.k==='plot'||moved>12||performance.now()-d.t>700){if(d.k==='ghost')dropGhost(true);return}cam.vx=cam.vy=0;if(d.k==='ghost'){dropGhost();return}tap(d.tx,d.ty,d)}
const penHit=(tx,ty)=>{for(const b in PENS)if(has(b))for(let i=0;i<PENS[b].n;i++){const a=animalAt(b,i),r=PENS[b].a==='krava'?.62:.45;if(Math.abs(a.x-tx)<r&&ty<a.y+.4&&ty>a.y-(PENS[b].a==='vcela'?.9:.75)-(pen(b,i).r||pen(b,i).h?.45:0))return[b,i,a]}return null};
const decoAt=(tx,ty)=>{let r=null,m=9;for(const d of decos()){const v=d[1],I=ISLANDS[v[1]],X=I.x+v[2],Y=I.y+v[3],q=Math.abs(X-tx)+Math.abs(Y-.15-ty);if(Math.abs(X-tx)<.55&&ty>Y-1&&ty<Y+.5&&q<m){m=q;r=d}}return r};
function tap(tx,ty,d){
  if(st.locked)return;
  if(cam.z<.5){const id=Object.keys(ISLANDS).find(id=>inside(id,tx,ty,-1.500)&&(owned(id)||goal()?.id===id));if(id){goTo(id);snd('tap')}return}
  const bt=bottle();if(bt&&Math.hypot(bt.x-tx,bt.y-.2-ty)<.7){S.set(bt.k,bt.b);const n=12+goalN()*4;gain('mince',bt.x,bt.y,n);snd('fan');hooks.open('note',{t:bt.note,n});return}
  if(st.edit){const q=decoAt(tx,ty);if(q){hooks.open('deco',q)}return}
  if(mailOn()&&Math.abs(MAIL[0]-tx)<.4&&ty<MAIL[1]+.5&&ty>MAIL[1]-1.1){st.anim.mail=performance.now();hooks.open('mail');walk(MAIL[0]+.75,MAIL[1]+.5);return}
  if(SE.xmas&&Math.abs(STROM[0]-tx)<.5&&ty<STROM[1]+.3&&ty>STROM[1]-1.7){st.anim.strom=performance.now();fx.burst(STROM[0]*100,STROM[1]*100-110,16,['#ffd166','#ff5a5f','#5be08a','#5bc8ff','#fff'],{v:200,s:9,r:80,k:'ci'});snd('bell');return}
  if(hooks.petTap?.(tx,ty))return;
  if(giftOn()&&Math.hypot(GIFT[0]-tx,GIFT[1]-.4-ty)<.6){tapGift();walk(GIFT[0]+.8,GIFT[1]);return}
  const ef=elf();if(ef&&tapElf(ef,tx,ty))return;
  for(let i=0;i<guests();i++){const q=guestAt(i);if(Math.abs(q.x-tx)<.42&&ty<q.y+.35&&ty>q.y-1.1){tapGuest(i,q);return}}
  const h=penHit(tx,ty);if(h){tapAnimal(...h);walk(h[2].x+.6,h[2].y+.1);return}
  for(const id of isles()){
    if(!cleared(id)){const o=wildLeft(id).find(o=>Math.abs(o.x-tx)<.55&&ty<o.y+.4&&ty>o.y-.75);if(o){tapWild(id,o);walk(o.x+.7,o.y);return}}
    for(const[k,s]of built(id)){const X=ISLANDS[id].x+s[0],Y=ISLANDS[id].y+s[1],f=FP[k]||[.7,.6];if(Math.abs(X-tx)<f[0]+.1&&ty<Y+(k==='molo'?1.1:.5)&&ty>Y-(k==='majak'?2.500:1.35)){tapBuilding(k,X,Y);return}}
    const I=ISLANDS[id];if(I.pets)for(let i=0;i<I.pets[1];i++){const p=petAt(id,i);if(Math.hypot(p.x-tx,p.y-.3-ty)<.5){fx.icon(p.x*100,p.y*100-50,'srdce',2,{s:.32});snd('quack');return}}
    const t=I.trees.find(t=>Math.abs(I.x+t[1]-tx)<.5&&ty<I.y+t[2]+.3&&ty>I.y+t[2]-1.1);if(t&&t[0].includes(':')){st.anim['t'+id+t[1]]=performance.now();fx.icon((I.x+t[1])*100,(I.y+t[2])*100-70,'hvezda',1,{s:.3});snd('tap');return}if(t&&t[0]!=='sopka'){st.anim['t'+id+t[1]]=performance.now();fx.burst((I.x+t[1])*100,(I.y+t[2])*100-70,8,SE.s==='winter'?['#fff','#e8f4ff']:['#7ed968','#ffd166','#4ba04a'],{v:90,g:180,k:SE.s==='winter'?'ci':'leaf',s:12,r:70,l:1.2});snd('chop',0);return}
  }
  if(online()&&Math.hypot(st.mv.x-tx,st.mv.y-.6-ty)<.7){hive();return}if(Math.hypot(st.av.x-tx,st.av.y-.6-ty)<.6){emote(1+Math.floor(Math.random()*4));return}
  const g=goal();if(g&&(g.t==='isle'||g.t==='tower')&&inside(g.id,tx,ty)){hooks.open('goal');return}
  if(isleAt(tx,ty,.6)){walk(tx,ty);fx.ring(tx*100,ty*100,'#ffffff',36)}else{fx.burst(tx*100,ty*100,9,['#fff','#bff0f5'],{up:1,v:200,k:'ci',s:9});fx.ring(tx*100,ty*100,'#fff',50);snd('splash')}
}
function hive(){const m=st.mv;walk(m.x-.75,m.y);live({hi:Math.round(T())});emoteAt(st.av,1);fx.text(m.x*100-40,m.y*100-150,'Plác!','#ffe27a',30);snd('ding');hearts(m.x-.35,m.y-.6)}
function tapBuilding(k,X,Y){if(MAKERS[k]){if(!collect(k,X,Y))hooks.open('maker',k)}else if(k==='stodola')hooks.open('barn');else if(k==='nastenka')hooks.open('orders');else if(k==='garaz')hooks.open('garage');else if(k==='molo')hooks.open('fish');else if(k==='majak')hooks.open('majak');else if(k==='kolotoc')hooks.open('cake');else if(k==='truhlice')hooks.open('dig');else fx.icon(X*100,Y*100-60,'srdce',2,{s:.34});st.anim['b'+k]=performance.now();snd('tap');walk(X+(X>st.av.x?-.9:.9),Y+.7)}
export const walk=(tx,ty)=>{const a=st.av;if(!isleAt(tx,ty,.5))return;a.tx=tx;a.ty=ty;if(Math.hypot(a.x-tx,a.y-ty)>9){fx.burst(a.x*100,a.y*100-40,10,['#fff'],{k:'ci'});a.x=tx+.8;a.y=ty}};
const EM=['','srdce','hvezda','mrkev','jahody'];
const emoteAt=(a,i)=>{a.em=i;a.emT=performance.now()};
export function emote(i){emoteAt(st.av,i);snd('emote');live({em:[i,Math.round(T())]})}
export function goTo(id,z=1){const I=ISLANDS[id];cam.to={x:I.x,y:I.y+.2,z}}
export function goSpot(k){const s=spotPos(k);if(s)cam.to={x:s[0],y:s[1]+.4,z:1.050}}

/* ---------- ozdoby ---------- */
export function startGhost(k){const id=isleAt(cam.x,cam.y)||'home',I=ISLANDS[id];let b=[0,0],m=1e9;for(let a=-5;a<6;a++)for(let c=-5;c<6;c++)if(canPlace(id,a,c)){const d=Math.hypot(I.x+a-cam.x,I.y+c-cam.y);if(d<m){m=d;b=[a,c]}}st.ghost={k,isl:id,x:b[0],y:b[1],ok:m<1e9};st.edit=true;hooks.ui()}
function moveGhost(tx,ty){const g=st.ghost,id=isleAt(tx,ty)||g.isl,I=ISLANDS[id],a=Math.round(tx-I.x),b=Math.round(ty-I.y);if(a!==g.x||b!==g.y||id!==g.isl){g.isl=id;g.x=a;g.y=b;snd('tap')}g.ok=canPlace(id,a,b,g.from)}
function dropGhost(drag){const g=st.ghost;if(!g)return;if(!g.ok){snd('no');return}if(g.from){S.set(g.from,[g.k,g.isl,g.x,g.y]);placed(g);st.ghost=null;hooks.ui()}else if(!drag)buyGhost()}
export function buyGhost(){const g=st.ghost,d=DK[g.k];if(!g||!g.ok){snd('no');return false}if(S.count('mince')<d.c){fx.text((ISLANDS[g.isl].x+g.x)*100,(ISLANDS[g.isl].y+g.y)*100-60,'Málo mincí','#ffb3a0',28);snd('no');return false}S.add('mince',-d.c);S.set('d:'+S.dev+Math.random().toString(36).slice(2,7),[g.k,g.isl,g.x,g.y]);placed(g);const I=ISLANDS[g.isl];let n=null;for(const[a,b]of[[1,0],[0,1],[-1,0],[0,-1]])if(canPlace(g.isl,g.x+a,g.y+b)){n=[g.x+a,g.y+b];break}if(n&&(g.k==='plot'||g.k==='cesta')){g.x=n[0];g.y=n[1]}else st.ghost=null;hooks.ui();return true}
function placed(g){const I=ISLANDS[g.isl],X=(I.x+g.x)*100,Y=(I.y+g.y)*100;st.anim['d'+g.isl+g.x+','+g.y]=performance.now();fx.burst(X,Y+20,12,['#fff','#ffe27a','#ff8fc7'],{up:1,v:240,spread:2.600});snd('build');buzz(20)}

/* kolik hotového na ostrově čeká a co je z toho nejcennější */
const readyOn=id=>{if(!cleared(id))return null;const c={};ISLANDS[id].plots.forEach((_,i)=>{const p=plot(id,i);if(p.r)c[p.c]=(c[p.c]||0)+1});for(const b in PENS)if(has(b)&&spotPos(b)[2]===id)for(let i=0;i<PENS[b].n;i++)if(pen(b,i).r)c[PENS[b].give]=(c[PENS[b].give]||0)+1;for(const b in MAKERS)if(has(b)&&spotPos(b)[2]===id)for(let i=0;i<SLOTS;i++){const s=slot(b,i);if(s?.done)c[s.r.out]=(c[s.r.out]||0)+1}const k=Object.keys(c);if(!k.length)return null;return[k.reduce((a,q)=>a+c[q],0),k.sort((a,b)=>ITEMS[b].v-ITEMS[a].v)[0]]};
/* kde se zboží bere: kamera tam přeletí a řekne, co dělat */
export function goSource(k){if(ITEMS[k].c){st.seed=k;const L=isles().filter(i=>cleared(i)&&ISLANDS[i].plots.length).sort((a,b)=>Math.hypot(ISLANDS[a].x-cam.x,ISLANDS[a].y-cam.y)-Math.hypot(ISLANDS[b].x-cam.x,ISLANDS[b].y-cam.y));goTo(L[0]);return ITEMS[k].n+': zasej na pole, semínko už je vybrané'}
  if(k==='ryba'){goSpot('molo');return'Ryby se chytají u mola, spolu na loďkách'}
  for(const b in PENS)if(PENS[b].give===k){goSpot(b);return PENS[b].eat?ITEMS[k].n+': nakrm zvířátka ('+ITEMS[PENS[b].eat].n.toLowerCase()+') a chvilku počkej':ITEMS[k].n+': včely ho nosí samy, jen ho vyber'}
  for(const b in MAKERS)if(MAKERS[b].some(r=>r.out===k)){goSpot(b);return ITEMS[k].n+': ťukni na budovu a vyrob'}return''}

/* reakce na změny stavu, i když je udělal parťák */
export function onChange(k,o,v,by){if(k[0]==='d')dirtyDeco();
  const mine=by===S.dev,p=k.split(':');
  if(!mine&&p[0]==='p'){const I=ISLANDS[p[1]],q=I?.plots[p[2]];if(!q)return;const X=(I.x+q[0])*100,Y=(I.y+q[1])*100;st.anim[p[1]+p[2]]=performance.now();if(o&&!v){st.mateHarv=performance.now();fx.burst(X,Y,7,['#7ed968','#4ba04a'],{up:1,v:220,k:'leaf',s:12});if(performance.now()-st.lastHarv<1600)hearts(X/100,Y/100)}else fx.burst(X,Y,5,['#6fd3ff','#fff'],{up:1,v:140})}
  else if(!mine&&p[0]==='d'&&Array.isArray(v)&&ISLANDS[v[1]]){st.anim['d'+v[1]+v[2]+','+v[3]]=performance.now();fx.burst((ISLANDS[v[1]].x+v[2])*100,(ISLANDS[v[1]].y+v[3])*100,10,['#fff','#ffe27a'],{up:1,v:220})}
  else if(!mine&&p[0]==='x'&&p[2].includes('.')&&v>=3){/* ťukali oba naráz: dorazí ho ten, kdo vede hru */const i=p[2].split('.')[0],o2=wl(p[1]).find(q=>q.i==i);if(o2&&isHost()&&!S.get(`x:${p[1]}:${i}`)&&S.keys(`x:${p[1]}:${i}.`).filter(q=>(S.get(q)||0)>=3).length>=2)breakWild(p[1],o2)}
  else if(!mine&&p[0]==='x'&&!p[2].includes('.')&&v){const o2=wl(p[1]).find(q=>q.i==p[2]);if(o2){fx.burst(o2.x*100,o2.y*100-20,10,['#d9a066','#7ed968','#b9b4c7'],{v:220});fx.ring(o2.x*100,o2.y*100,'#fff',80)}if(!wildLeft(p[1]).length&&!S.get('u:clr-'+p[1])&&isHost())S.set('u:clr-'+p[1],1)}
}
export function riseIsland(id){st.rise[id]=performance.now();goTo(id,.8);snd('rise');shake(12);buzz([60,40,60,40,120])}

/* ---------- kreslení ---------- */
const TINT={hidden:.0};
function sea(t){
  const{W,H}=V,g=x.createLinearGradient(0,0,0,H);const w=SE.s==='winter';g.addColorStop(0,w?'#6fc3dc':'#5fd0e6');g.addColorStop(1,w?'#4aa6c9':'#35b4d6');x.fillStyle=g;x.fillRect(0,0,W,H);
  const s=V.ts*cam.z,step=cam.z<.5?3.2:1.9,x0=Math.floor((cam.x-W/2/s)/step)-1,x1=Math.ceil((cam.x+W/2/s)/step)+1,y0=Math.floor((cam.y-H/2/s)/step)-1,y1=Math.ceil((cam.y+H/2/s)/step)+1;
  x.lineCap='round';x.strokeStyle='#ffffff';x.lineWidth=Math.max(1.2,.05*s);
  for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){const h0=Math.abs(Math.sin(i*53.3+j*97.1)*9301.7)%1,tw=Math.sin(t*1.5+h0*40);if(h0<.3&&tw>.72){const z=(tw-.72)*3.4;x.globalAlpha=z*.8;star(W/2+((i+h0*3%1)*step-cam.x)*s,H/2+((j+h0*7%1)*step-cam.y)*s,.13*s*z,'#fff')}const h=Math.abs(Math.sin(i*127.1+j*311.7)*43758.5)%1,ph=t*.5+h*6.3,al=.10+.22*Math.max(0,Math.sin(ph));if(al<.12)continue;const X=(i+h*.7-cam.x)*step*1+0,sx=W/2+((i+h*.7)*step-cam.x)*s+Math.sin(ph*.7)*.12*s,sy=H/2+((j+(h*7%1)*.7)*step-cam.y)*s,l=(.16+h*.18)*s;x.globalAlpha=al;x.beginPath();x.moveTo(sx-l,sy);x.quadraticCurveTo(sx-l*.5,sy-l*.45,sx,sy);x.quadraticCurveTo(sx+l*.5,sy-l*.45,sx+l,sy);x.stroke()}x.globalAlpha=1
}
function bridge(a,b){const A=ISLANDS[a],Bb=ISLANDS[b],t=Math.atan2(Bb.y-A.y,Bb.x-A.x),e1=edgeTo(a,t),e2=edgeTo(b,t+Math.PI),L=Math.hypot(e2[0]-e1[0],e2[1]-e1[1]),n=Math.max(3,Math.round(L/.3));
  const pts=[];for(let i=0;i<=n;i++){const u=i/n;pts.push([lerp(e1[0],e2[0],u)*100,lerp(e1[1],e2[1],u)*100-Math.sin(u*Math.PI)*22])}
  const line=(o,w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='butt';x.lineJoin='round';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]+o):x.moveTo(p[0],p[1]+o));x.stroke()};
  line(26,60,'#1b3a5a33');line(5,64,INK);line(0,54,'#d9a066');x.strokeStyle='#a9744f';x.lineWidth=4;for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],nx=-(q[1]-p[1]),ny=q[0]-p[0],m=Math.hypot(nx,ny)||1;x.beginPath();x.moveTo(p[0]+nx/m*27,p[1]+ny/m*27);x.lineTo(p[0]-nx/m*27,p[1]-ny/m*27);x.stroke()}
}
const edgeTo=(id,t)=>{const I=ISLANDS[id];let lo=0,hi=8;for(let i=0;i<18;i++){const m=(lo+hi)/2;inside(id,I.x+Math.cos(t)*m,I.y+Math.sin(t)*m)?lo=m:hi=m}lo-=.35;return[I.x+Math.cos(t)*lo,I.y+Math.sin(t)*lo+.1]};
const wob=(k,d=360)=>{const a=st.anim[k];if(!a)return 0;const u=(performance.now()-a)/d;if(u>1){delete st.anim[k];return 0}return Math.sin(u*Math.PI*3)*(1-u)};
const hash=(n)=>Math.abs(Math.sin(n*127.1)*43758.5)%1;
export function drawAvatar(px,py,an,col,o={}){const t=V.t,b=hash(Math.floor(t/3.1)+px)>.86&&t%3.1<.15,mv=o.w>0,h=mv?Math.abs(Math.sin(t*13))*13:0,s=1+(mv?0:Math.sin(t*2.4)*.018);x.save();x.translate(px,py-h);x.scale((o.f||1)*(1+(1-s)*.6),s);if(mv)x.rotate(Math.sin(t*13)*.06);put(x,`cr:${an}:${col}:${b?1:0}:${o.up?1:0}`,0,0,.74);x.restore();
  if(o.nm){x.font='500 21px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';const w=x.measureText(o.nm).width+20;x.fillStyle='#4a3558cc';x.beginPath();x.roundRect(px-w/2,py+10,w,28,14);x.fill();x.fillStyle='#fff';x.fillText(o.nm,px,py+25)}
  if(o.em&&performance.now()-o.emT<2200){const u=(performance.now()-o.emT)/2200,z=u<.12?back(u/.12):u>.85?(1-u)/.15:1;x.save();x.translate(px+4,py-150);x.scale(z,z);bubble(0,0,30);put(x,'ic:'+EM[o.em],0,0,.72);x.restore()}}
export function drawWorld(dt,opt={}){
  const{W,H,D}=V,t=V.t;st.dark=lerp(st.dark,st.darkTo,Math.min(1,dt*1.5));
  /* kamera */
  if(cam.to){const k=Math.min(1,dt*4.5);cam.x=lerp(cam.x,cam.to.x,k);cam.y=lerp(cam.y,cam.to.y,k);cam.z=lerp(cam.z,cam.to.z,k);if(Math.hypot(cam.x-cam.to.x,cam.y-cam.to.y)<.02&&Math.abs(cam.z-cam.to.z)<.01&&!cam.to.hold)cam.to=null}
  else if(!down&&PT.size===0){cam.x+=cam.vx*dt;cam.y+=cam.vy*dt;cam.vx*=Math.pow(.02,dt);cam.vy*=Math.pow(.02,dt)}
  const ys=isles().map(i=>ISLANDS[i]),g=goal(),gi=g&&ISLANDS[g.id]&&g.t!=='build'&&g.t!=='plus'?ISLANDS[g.id]:null,all=gi?[...ys,gi]:ys;cam.x=clamp(cam.x,Math.min(...all.map(i=>i.x))-4,Math.max(...all.map(i=>i.x))+4);cam.y=clamp(cam.y,Math.min(...all.map(i=>i.y))-4.500,Math.max(...all.map(i=>i.y))+4.500);
  screen();sea(t);if(st.shake>0){st.shake=Math.max(0,st.shake-dt*26);x.translate((Math.random()-.5)*st.shake,(Math.random()-.5)*st.shake)}
  const s=V.ts*cam.z/100;x.setTransform(D*s,0,0,D*s,D*(W/2-cam.x*100*s+(st.shake?(Math.random()-.5)*st.shake:0)),D*(H/2-cam.y*100*s+(st.shake?(Math.random()-.5)*st.shake:0)));
  const vw=W/s/200,vh=H/s/200,vis=I=>Math.abs(I.x-cam.x)<vw+I.w/2+1.500&&Math.abs(I.y-cam.y)<vh+I.h/2+2.500,lo=cam.z<.55;
  const L=[];
  for(const id of isles())if(ISLANDS[id].to&&(!st.rise[id]||performance.now()-st.rise[id]>1900))if(vis(ISLANDS[id])||vis(ISLANDS[ISLANDS[id].to]))bridge(ISLANDS[id].to,id);
  for(const id of isles()){const I=ISLANDS[id];if(!vis(I))continue;let oy=0,al=1;const r=st.rise[id];if(r){const u=(performance.now()-r)/1900;if(u>=1)delete st.rise[id];else{oy=(1-back(clamp(u,0,1)))*330;al=clamp(u*3,0,1);if(Math.random()<.7)fx.burst((I.x+(Math.random()-.5)*I.w)*100,(I.y+I.h*.42)*100,3,['#fff','#bff0f5'],{up:1,v:360,k:'ci',s:16})}}
    /* pěna */
    x.save();x.translate(I.x*100,I.y*100+14);x.globalAlpha=(.4+.18*Math.sin(t*1.6+I.x))*al;x.strokeStyle='#fff';x.lineWidth=9;x.stroke(foam(id,1.055+.012*Math.sin(t*1.6+I.x)));x.restore();
    if(lo&&!opt.nobub&&!opt.noav){const n=readyOn(id);if(n)L.push([9e6,()=>{const X=I.x*100,Y=(I.y-I.h*.36)*100+Math.sin(t*3+I.x)*8;bubble(X,Y,84);put(x,"ic:"+n[1],X,Y-2,1.9);x.fillStyle=INK;x.beginPath();x.arc(X+58,Y-50,34,0,TAU);x.fill();x.fillStyle='#ff6b6b';x.beginPath();x.arc(X+58,Y-50,28,0,TAU);x.fill();x.fillStyle='#fff';x.font='40px "Titan One",Rubik';x.textAlign='center';x.textBaseline='middle';x.fillText(n[0],X+58,Y-48)}])}
    const c=islandPic(id,lo);x.globalAlpha=al;x.drawImage(c,I.x*100-c.ox,I.y*100-c.oy+oy,c.uw,c.uh);x.globalAlpha=1;if(r)continue;objects(id,I,L,t)}
  /* ostrov, který je na řadě, v mlze */
  if(gi&&!owned(g.id)&&vis(gi)){const c=islandPic(g.id,true);x.globalAlpha=.4;x.drawImage(c,gi.x*100-c.ox,gi.y*100-c.oy,c.uw,c.uh);x.globalAlpha=1;for(let i=0;i<13;i++){const a=i/13*TAU+t*.07,e=edge(g.id,a);x.fillStyle='#ffffff';x.globalAlpha=.5+.12*Math.sin(t+i);x.beginPath();x.ellipse(gi.x*100+e[0]*78+Math.sin(t*.4+i)*16,gi.y*100+e[1]*78,135+20*Math.sin(i*2),82,0,0,TAU);x.fill()}x.globalAlpha=1;
    if(g.t==='tower'){L.push([gi.y*100+40,()=>towerPic(gi.x*100,gi.y*100+40,t)])}
    L.push([gi.y*100+200,()=>{const b=Math.sin(t*2.500)*7,X=gi.x*100,Y=gi.y*100+(g.t==='tower'?150:40)+b;x.fillStyle=INK;x.beginPath();x.roundRect(X-155,Y-38,310,82,28);x.fill();x.fillStyle=CREAM;x.beginPath();x.roundRect(X-149,Y-32,298,70,23);x.fill();x.font='29px "Titan One",Rubik';x.textAlign='center';x.textBaseline='middle';x.fillStyle=INK;x.fillText(g.n,X,Y-10,280);put(x,'ic:mince',X-30,Y+21,.42);x.font='24px "Titan One",Rubik';x.textAlign='left';x.fillText(g.c,X-12,Y+22)}])}
  const bt=bottle();if(bt)L.push([bt.y*100,()=>{x.save();x.translate(bt.x*100,bt.y*100+Math.sin(t*2)*6);x.rotate(.35+Math.sin(t*1.4)*.12);withCtx(x,({B,rr,F})=>{B(rr(-12,-52,24,50,9),'#a6e8c8',4);B(rr(-6,-68,12,19,3),'#a6e8c8',4);B(rr(-5,-76,10,11,3),'#c98f5c',3);F(rr(-7,-42,14,28,3),'#fff6e4')});x.restore();x.strokeStyle='#ffffff90';x.lineWidth=5;x.beginPath();x.ellipse(bt.x*100,bt.y*100+3,34+Math.sin(t*2)*4,10,0,0,TAU);x.stroke()}]);
  if(mailOn()&&!lo){const[X,Y]=MAIL,un=st.mail;L.push([Y*100+30,()=>{const w=wob('mail');x.save();x.translate(X*100,Y*100+30);x.rotate(w*.08);put(x,'de:schranka:'+(un?1:0),0,0,.86);x.restore();if(un&&!opt.nobub){const y=Y*100-88+Math.sin(t*3.2)*5;bubble(X*100,y,26);put(x,'ic:dopis',X*100,y,.62)}}])}
  if(SE.xmas&&!lo){const[X,Y]=STROM;L.push([Y*100+30,()=>{const w=wob('strom');x.save();x.translate(X*100,Y*100+30);x.transform(1,0,-w*.07,1,0,0);put(x,'de:stromek:1',0,0,1.45);for(let i=0;i<14;i++){const u=i/14,r=(1-u)*56,a=i*2.4;x.fillStyle=['#ffe04a','#ff8fc7','#5bc8ff','#fff'][(i+Math.floor(t*2.200))%4];x.beginPath();x.arc(Math.cos(a)*r,-22-u*112+Math.sin(a)*7,4.500,0,TAU);x.fill()}x.restore()}])}
  /* dárek dne: rozbalí se, až na něj ťuknou oba */
  if(giftOn()){const[X,Y]=GIFT,m=gm();L.push([Y*100+30,()=>{const w=wob('gift'),j=Math.max(0,Math.sin(t*5))*7;x.save();x.translate(X*100,Y*100+24-j);x.rotate(w*.12);withCtx(x,({ground,icon})=>{ground(30,9);x.translate(0,-36);x.scale(1.25,1.25);icon('darek')});x.restore();for(const[i,c,on]of[[-1,P.col,m[0]],[1,mateCol(),m[1]]]){x.fillStyle=INK;x.beginPath();x.arc(X*100+i*17,Y*100-86,14,0,TAU);x.fill();x.fillStyle=on?c:'#fff';x.beginPath();x.arc(X*100+i*17,Y*100-86,10,0,TAU);x.fill()}}])}
  /* postavičky */
  if(!opt.noav){const a=st.av;moveAv(a,dt);L.push([a.y*100+30,()=>drawAvatar(a.x*100,a.y*100+20,P.an,P.col,{f:a.f,w:a.w,em:a.em,emT:a.emT,up:a.em&&performance.now()-a.emT<900})]);
    if(online()){const m=st.mv,v=mp().av;if(Array.isArray(v)&&v.every(n=>typeof n==='number')){const d=Math.hypot(v[0]-m.x,v[1]-m.y),ox=m.x;if(d>9){m.x=v[0];m.y=v[1]}else{m.x=lerp(m.x,v[0],Math.min(1,dt*7));m.y=lerp(m.y,v[1],Math.min(1,dt*7))}m.w=d>.06?1:0;if(Math.abs(m.x-ox)>.004)m.f=m.x>ox?1:-1}const e=mp().em;if(Array.isArray(e)&&e[1]!==m.last){m.last=e[1];if(Math.abs(T()-e[1])<4000){m.em=clamp(e[0]|0,1,4);m.emT=performance.now();snd('emote')}}const h=mp().hi;if(h&&h!==m.hi){m.hi=h;if(Math.abs(T()-h)<4000){m.em=1;m.emT=performance.now();fx.text(m.x*100+40,m.y*100-150,'Plác!','#ffe27a',30);snd('ding')}}
      L.push([m.y*100+30,()=>drawAvatar(m.x*100,m.y*100+20,mateAn(),mateCol(),{f:m.f,w:m.w,em:m.em,emT:m.emT,nm:cam.z>.6?mateName():null})])}}
  if(!opt.noav&&!st.night)hooks.petDraw?.(L,lo);
  if(!st.night&&!opt.noav&&!lo)for(let i=0;i<guests();i++){const q=guestAt(i);if(Math.abs(q.x-cam.x)>vw+1||Math.abs(q.y-cam.y)>vh+2)continue;L.push([q.y*100+30,()=>{const h=q.m?Math.abs(Math.sin(t*9+i))*9:0,w=wob('g'+i);x.save();x.translate(q.x*100,q.y*100+22-h);x.scale(q.f*(1-w*.08),1+w*.1);put(x,`cr:${q.k}:-:${(t+i*1.3)%3.4<.14?1:0}:0`,0,0,.62);x.restore();if(q.tip){const y=q.y*100-112+Math.sin(t*3+i)*4;bubble(q.x*100,y,19);put(x,'ic:mince',q.x*100,y,.42)}}])}
  const ef=!lo&&!opt.noav&&elf();if(ef?.see)L.push([ef.y*100+20,()=>{const j=Math.abs(Math.sin(t*4))*7,w=wob('elf');x.save();x.translate(ef.x*100,ef.y*100+20-j);x.rotate(Math.sin(t*2)*.06+w*.2);put(x,'de:skritek',0,0,.9);x.restore();if(Math.random()<.06)fx.burst(ef.x*100,ef.y*100-30,1,['#ffe27a','#fff'],{v:70,g:-20,k:'ci',s:7,r:50})}]);
  L.sort((a,b)=>a[0]-b[0]);for(const o of L)o[1]();
  /* prst parťáka: vidíš, kde zrovna sklízí */
  if(online()&&!opt.noav){const f=mp().fg,F=st.fg;if(Array.isArray(f)&&f.length===2&&f.every(Number.isFinite)){if(!F)st.fg={x:f[0],y:f[1],a:0,tr:[]};else{F.x=lerp(F.x,f[0],Math.min(1,dt*11));F.y=lerp(F.y,f[1],Math.min(1,dt*11));F.a=Math.min(1,F.a+dt*6)}}else if(F){F.a-=dt*3;if(F.a<=0)st.fg=null}const Q=st.fg;if(Q){Q.tr.push([Q.x,Q.y]);if(Q.tr.length>14)Q.tr.shift();x.lineCap='round';x.strokeStyle=mateCol();for(let i=1;i<Q.tr.length;i++){x.globalAlpha=Q.a*.5*i/Q.tr.length;x.lineWidth=5+i*1.7;x.beginPath();x.moveTo(Q.tr[i-1][0]*100,Q.tr[i-1][1]*100);x.lineTo(Q.tr[i][0]*100,Q.tr[i][1]*100);x.stroke()}x.globalAlpha=Q.a*.9;x.fillStyle='#fff';x.beginPath();x.arc(Q.x*100,Q.y*100,15,0,TAU);x.fill();x.fillStyle=mateCol();x.beginPath();x.arc(Q.x*100,Q.y*100,10.500,0,TAU);x.fill();x.globalAlpha=1}}
  if(st.ghost)ghost();
  opt.over?.(s);
  if(!lo&&!opt.nobub)bubbles(t);
  if(!lo)for(const id of isles())if(cleared(id)&&vis(ISLANDS[id]))ambient(id,ISLANDS[id],t);
  fx.draw(dt);
  if(!lo)seaLife(t);
  /* stíny mraků */
  screen();if(!st.night){x.fillStyle='#2b1b52';for(let i=0;i<3;i++){const X=((t*14+i*W*.9+cam.x*-30)%(W*2.4)+W*2.4)%(W*2.4)-W*.7,Y=((i*.37*H+cam.y*-30)%(H*1.400)+H*1.400)%(H*1.400)-H*.2;x.globalAlpha=.045;x.beginPath();x.ellipse(X,Y,150,52,0,0,TAU);x.ellipse(X+80,Y+18,110,44,0,0,TAU);x.ellipse(X-80,Y+14,90,36,0,0,TAU);x.fill()}x.globalAlpha=1}
  night(s,t);weather(t);screen();if(!st.night){const g3=x.createRadialGradient(W*.12,-H*.05,0,W*.12,-H*.05,H*.95);g3.addColorStop(0,'#fff3c83a');g3.addColorStop(.5,'#fff3c80f');g3.addColorStop(1,'#2a1a5a1f');x.fillStyle=g3;x.fillRect(0,0,W,H)}grain(x,W,H);
}
/* každý ostrov žije po svém: motýli, třpyt sněhu, krabi, jiskry, okvětní lístky */
const star=(X,Y,s,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(X,Y-s);x.quadraticCurveTo(X,Y,X+s,Y);x.quadraticCurveTo(X,Y,X,Y+s);x.quadraticCurveTo(X,Y,X-s,Y);x.quadraticCurveTo(X,Y,X,Y-s);x.fill()};
function ambient(id,I,t){const sd=seedOf(id)%97,at=(i,k=.7)=>{const a=hash(sd+i*3.1)*TAU,e=edge(id,a),m=Math.sqrt(hash(sd+i*7.7))*k;return[(I.x+e[0]*m)*100,(I.y+e[1]*m)*100]},snowy=(SE.s==='winter'&&!['sand','volcano'].includes(I.th))||I.th==='ice';
  if(snowy)for(let i=0;i<9;i++){const u=(t*.42+hash(sd+i))%1,k=Math.floor(t*.42+hash(sd+i)),[X,Y]=at(i+k*11,.85),s=Math.sin(u*Math.PI);if(s>.05){x.globalAlpha=s*.95;star(X,Y,13*s,'#fff')}}
  if(I.th==='magic')for(let i=0;i<10;i++){const u=(t*.12+hash(sd+i))%1,[X,Y]=at(i,.8);x.globalAlpha=Math.sin(u*Math.PI)*.9;x.fillStyle=i%2?'#ffc2e6':'#fff';x.save();x.translate(X+Math.sin(t+i)*40+u*70,Y-90+u*150);x.rotate(t+i);x.beginPath();x.ellipse(0,0,7,4,0,0,TAU);x.fill();x.restore()}
  if(I.th==='volcano')for(let i=0;i<9;i++){const u=(t*.3+hash(sd+i))%1,[X,Y]=at(i,.7);x.globalAlpha=(1-u)*.9;x.fillStyle=i%3?'#ff9a4a':'#ffe27a';x.beginPath();x.arc(X+Math.sin(t*2+i)*14,Y-u*130,4.500*(1-u*.5),0,TAU);x.fill()}
  if(I.th==='sand')for(let i=0;i<2;i++){const p=t*.35+i*2.3+sd,X=(I.x+(i?1.7:-1.2)+Math.sin(p)*.8)*100,Y=(I.y+(i?1.9:2.5))*100,l=Math.sin(t*16)*3*(Math.abs(Math.cos(p))>.25);x.globalAlpha=1;withCtx(x,({B,L,el,F})=>{x.save();x.translate(X,Y);x.scale(.62,.62);for(const s of[-1,1]){L(`M${s*14} 0L${s*28} ${-6+l*s}M${s*13} 5L${s*27} ${7-l*s}`,INK,5);B(el(s*25,-15+l*s*.4,8,7),'#ff7a5c',3)}B(el(0,0,20,14),'#ff7a5c',4);for(const s of[-1,1]){L(`M${s*6} -10L${s*7} -20`,INK,4);F(el(s*7,-22,5),'#fff');F(el(s*7,-22,2.600),INK)}x.restore()})}
  if(!snowy&&['grass','meadow','forest','hill','magic','autumn'].includes(I.th))for(let i=0;i<4;i++){const p=t*.23+i*1.700+sd,[X0,Y0]=at(i,.6),X=X0+Math.sin(p*1.300)*130,Y=Y0+Math.cos(p)*80-40+Math.sin(t*4+i)*7,f=Math.abs(Math.sin(t*13+i));x.globalAlpha=1;x.fillStyle=['#ffd166','#ff8fc7','#8fd0ff','#fff'][i];x.strokeStyle=INK;x.lineWidth=2.500;for(const s of[-1,1]){x.beginPath();x.ellipse(X+s*7*f,Y,7*f+1,9,s*.4,0,TAU);x.stroke();x.fill()}}
  x.globalAlpha=1}
/* občas proskočí delfín nebo přeletí hejno racků */
function seaLife(t){const b=Math.floor(t/11),u=(t%11)/11,r=rng(b*7+3),k=r();if(k<.55){const id=isles()[Math.floor(r()*isles().length)],I=ISLANDS[id],a=r()*TAU,X=(I.x+Math.cos(a)*(I.w/2+1.7))*100,Y=(I.y+Math.sin(a)*(I.h/2+1.6))*100,d=r()<.5?-1:1;for(let j=0;j<2;j++){const v=clamp((u-.15-j*.05)*4.500,0,1);if(v<=0||v>=1)continue;const px=X+d*(v-.5)*210-j*d*44,py=Y-Math.sin(v*Math.PI)*88+j*16;x.save();x.translate(px,py);x.scale(d,1);x.rotate((v-.5)*2.1);withCtx(x,({B,po,F,el})=>{B(po('M-46 6Q-30 -22 6 -20Q34 -18 44 0Q50 2 58 4Q50 10 40 9Q10 18 -30 12L-52 24Q-52 12 -62 2Q-52 4 -46 6Z'),'#6f9fd8',4);F(po('M36 9Q8 18 -26 11Q8 6 36 9Z'),'#e6f1ff');B(po('M-4 -19Q-10 -36 -22 -36Q-18 -26 -20 -17Z'),'#6f9fd8',3);F(el(30,-4,3),INK)});x.restore();if(v<.12||v>.88)fx.burst(px,Y+j*16,2,['#fff','#bff0f5'],{up:1,v:190,k:'ci',s:9})}}
  else if(k<.9){const y=cam.y*100-V.H*.3+r()*120,x0=cam.x*100-560+u*1250;for(let j=0;j<4;j++){const X=x0-Math.abs(j-1.500)*36-j*20,Y=y+j*34+Math.sin(t*2+j)*6,f=Math.sin(t*8+j)*9;x.strokeStyle=INK;x.lineWidth=8;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(X-19,Y-f);x.quadraticCurveTo(X-9,Y-9,X,Y);x.quadraticCurveTo(X+9,Y-9,X+19,Y-f);x.stroke();x.strokeStyle='#fff';x.lineWidth=4;x.stroke()}}}
const foams={};const foam=(id,k)=>{const q=id+Math.round(k*200);return foams[q]||=blob(id,k)};
function moveAv(a,dt){const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);if(d>.04){const v=Math.min(d,dt*(d>3?7:4.2));a.x+=dx/d*v;a.y+=dy/d*v;a.w=1;if(Math.abs(dx)>.05)a.f=dx>0?1:-1}else a.w=0}
function towerPic(X,Y,t){withCtx(x,({B,rr,F,po,poly,ground,L})=>{x.save();x.translate(X,Y);ground(95,26);B(po('M-72 0L-58 -260L58 -260L72 0Q0 12 -72 0Z'),'#b9b4c7',6,.17,10);for(const[a,b]of[[-40,-40],[10,-74],[-24,-120],[26,-158],[-34,-206],[14,-30],[30,-110]])F(rr(a,b,32,15,5),'#9d97b0');B(po('M-74 -252L-74 -300L-46 -300L-46 -280L-16 -280L-16 -300L16 -300L16 -280L46 -280L46 -300L74 -300L74 -252Z'),'#cfcadd',6);for(const[a,b]of[[-24,-218],[24,-166],[-22,-110]])B(po(`M${a-15} ${b+20}L${a-15} ${b-8}Q${a} ${b-26} ${a+15} ${b-8}L${a+15} ${b+20}Z`),'#4a3558',4);const k=Math.floor(t*.7)%3,[ex,ey]=[[-24,-218],[24,-166],[-22,-110]][k];if(t*.7%1<.6){F(new Path2D(`M${ex-9} ${ey}h6v5h-6zM${ex+4} ${ey}h6v5h-6z`),'#ffe27a')}B(po('M-24 2L-24 -40Q0 -66 24 -40L24 2Z'),'#8a5a3c',5);L('M0 -300L0 -352',INK,7);B(poly(3,-352,50,-336+Math.sin(t*4)*5,3,-318),'#f0525f',4);x.restore()})}
function objects(id,I,L,t){
  const near=Math.abs(I.x-cam.x)<14;const ox=I.x*100,oy=I.y*100;
  for(const v of decos())if(v[1][1]===id&&DK[v[1][0]].flat){const[k,,a,b]=v[1],X=ox+a*100,Y=oy+b*100;if(st.ghost?.from===v[0])continue;L.push([-1e6+Y,()=>{if(k==='cesta')put(x,'path:'+mask(id,'cesta',a,b),X,Y+50);else put(x,'de:'+k,X,Y+8)}])}
  if(!cleared(id)){for(const o of wildLeft(id))L.push([o.y*100+30,()=>{const w=wob('w'+id+o.i);x.save();x.translate(o.x*100,o.y*100+30);x.rotate(w*.13);put(x,'nat:'+o.k,0,0,1+Math.abs(w)*.08);x.restore();if(o.k==='balvan'&&online()){const n=S.keys(`x:${id}:${o.i}.`).filter(q=>(S.get(q)||0)>=3).length,me=(S.get(`x:${id}:${o.i}.${S.dev}`)||0)>=3;for(const[i,c]of[[0,P.col],[1,mateCol()]]){x.fillStyle=INK;x.beginPath();x.arc(o.x*100-16+i*32,o.y*100-62,13,0,TAU);x.fill();x.fillStyle=(i?(n>(me?1:0)):me)?c:'#fff';x.beginPath();x.arc(o.x*100-16+i*32,o.y*100-62,9,0,TAU);x.fill()}}}])}
  else I.plots.forEach((p,i)=>{const q=plot(id,i);if(!q.c)return;const X=ox+p[0]*100,Y=oy+p[1]*100;L.push([Y+20,()=>{const f=q.r?3:q.u<.25?0:q.u<.6?1:2,w=wob(id+i,300),sw=Math.sin(t*1.9+X*.01+Y*.013)*.05,z=1+w*.12+(q.r?Math.max(0,Math.sin(t*3+i))*.05:0);x.save();x.translate(X,Y+14);x.transform(1,0,-sw,1,0,0);x.scale(2-z,z);put(x,'crop:'+q.c+':'+f,0,0);x.restore();if(q.w&&!q.r){x.fillStyle='#5fc8f0';x.globalAlpha=.9;x.beginPath();x.arc(X+34,Y-32,6,0,TAU);x.fill();x.globalAlpha=1}}])});
  for(const[k,s]of built(id)){if(!cleared(id)&&id!=='home')continue;const X=ox+s[0]*100,Y=oy+s[1]*100+40;L.push([k==='molo'?-1e5+Y:Y,()=>{const w=wob('b'+k,420),busy=MAKERS[k]&&[0,1,2].some(i=>{const q=slot(k,i);return q&&!q.done}),z=1+w*.05+(busy?Math.sin(t*7)*.012:0),lit=st.dark>.25||busy;put(x,`bl:${k}:${lit?1:0}`,X,Y,z,(2-z)/z);
      if(busy&&Math.random()<.1)fx.burst(X+(k==='kuchyne'?-46:46),Y-150,1,['#ffffff'],{up:1,v:60,g:-30,k:'ci',s:26,l:1.4,spread:.6});
      if(SE.xmas&&k!=='molo'&&k!=='nastenka'&&k!=='vcelin'&&k!=='majak'){const hw={stodola:80,chlev:88,ovcin:78,garaz:68}[k]||(k==='kurnik'?52:62),hy={stodola:88,chlev:80,kurnik:66}[k]||74;for(let i=0;i<9;i++){const u=i/8*2-1;x.fillStyle=['#ff5a5f','#ffe04a','#5be08a','#5bc8ff'][(i+Math.floor(t*2.200))%4];x.beginPath();x.arc(X+u*hw,Y-hy+10-Math.abs(u)*2+(1-u*u)*7,5,0,TAU);x.fill()}}
      if(k==='kolotoc')carousel(X,Y,t);
      if(k==='majak'&&has('slavnost')){x.save();x.globalAlpha=.22+.1*Math.sin(t*3);x.fillStyle='#fff3a0';for(const o of[0,Math.PI]){const a=t*.6+o;x.beginPath();x.moveTo(X,Y-224);x.lineTo(X+Math.cos(a-.12)*900,Y-224+Math.sin(a-.12)*420);x.lineTo(X+Math.cos(a+.12)*900,Y-224+Math.sin(a+.12)*420);x.fill()}x.restore();const n=Math.min(12,S.get('g:star',0)||0);for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.27,r=150+(i%2)*26;put(x,'ic:hvezda',X+Math.sin(a)*r,Y-190-Math.cos(a)*r+Math.sin(t*2+i)*4,.6+.05*Math.sin(t*4+i*2))}}
    }])}
  if(st.dark<.3){x.fillStyle='#2b1b52';for(const[k,s]of built(id))if(k!=='molo'){const w=(FP[k]||[.7])[0]*78;x.globalAlpha=.1;x.beginPath();x.ellipse(ox+s[0]*100+w*.42,oy+s[1]*100+34,w,w*.3,-.1,0,TAU);x.fill()}for(const q of I.trees)if(q[0]!=='sopka'&&q[0]!=='kra'){x.globalAlpha=.09;x.beginPath();x.ellipse(ox+q[1]*100+24,oy+q[2]*100+32,44,13,-.12,0,TAU);x.fill()}x.globalAlpha=1}
  /* základ příští budovy */
  const g=goal();if(g&&(g.t==='build')&&g.at===id&&cleared(id)){const s=I.spots[g.id],X=ox+s[0]*100,Y=oy+s[1]*100+40;L.push([Y,()=>{x.setLineDash([16,12]);x.strokeStyle='#ffffff';x.lineWidth=6;x.globalAlpha=.75+.2*Math.sin(t*4);x.beginPath();x.roundRect(X-72,Y-62,144,74,18);x.stroke();x.setLineDash([]);x.globalAlpha=.4;put(x,'bl:'+g.id+':0',X,Y,.8);x.globalAlpha=1}])}
  for(const tr of I.trees){if(id===g?.id)continue;const X=ox+tr[1]*100,Y=oy+tr[2]*100+30;L.push([Y,()=>{const w=wob('t'+id+tr[1]),sw=tr[0]==='sopka'||tr[0]==='kra'||tr[0].includes(':')?0:Math.sin(t*1.2+X)*.014+w*.05;x.save();x.translate(X,Y);x.transform(1,0,-sw,1,0,0);put(x,tr[0].includes(':')?tr[0]:'nat:'+tr[0]+(tr[0]==='strom'?':'+(Math.abs(tr[1])>1?1:0):''),0,0);x.restore();if(tr[0]==='sopka'&&Math.random()<.14)fx.burst(X,Y-150,1,['#8a7a9b','#ffb347'],{up:1,v:110,g:-20,k:'ci',s:24,l:1.8,spread:.7})}])}
  for(const v of decos())if(v[1][1]===id&&!DK[v[1][0]].flat){const[k,,a,b]=v[1],X=ox+a*100,Y=oy+b*100+30;if(st.ghost?.from===v[0])continue;L.push([Y,()=>drawDeco(k,X,Y,id,a,b,t)])}
  for(const b in PENS)if(has(b)&&spotPos(b)[2]===id)for(let i=0;i<PENS[b].n;i++){const a=animalAt(b,i);L.push([a.y*100+20,()=>{const h=a.m?Math.abs(Math.sin(a.u*Math.PI*(PENS[b].a==='krava'?4:7)))*(PENS[b].a==='krava'?6:12):0,w=wob(b+i),bl=(t+i*1.7)%3.7<.14,br=1+Math.sin(t*2.600+i)*.015+w*.09,fly=PENS[b].a==='vcela'?18+Math.sin(t*3+i*2)*12:0;put(x,`fa:${PENS[b].a}:${bl?1:0}`+(fly?':'+(Math.floor(t*18)%2):''),a.x*100,a.y*100+20-h-fly,br*(PENS[b].a==='krava'?.98:.86),a.f*(PENS[b].a==='vcela'?-1:1)*(2-br)/br)}])}
  if(I.pets)for(let i=0;i<I.pets[1];i++){const p=petAt(id,i);L.push([p.y*100,()=>{const w=I.pets[0]==='kacena';put(x,`fa:${I.pets[0]}:${(t+i)%4<.14?1:0}`,p.x*100,p.y*100+(w?Math.sin(t*2+i)*3:-(p.m?Math.abs(Math.sin(t*9))*7:0)),.76,p.f);if(w&&p.m){x.strokeStyle='#ffffff80';x.lineWidth=4;x.beginPath();x.ellipse(p.x*100,p.y*100+4,34,9,0,0,TAU);x.stroke()}}])}
}
/* kolotoč: figurky obíhají, vzadu menší a schované za sloupem */
function carousel(X,Y,t){const A=['slepice','kacena','tucnak','ovce','slepice','kacena'],o=A.map((a,i)=>({a,r:t*.7+i/A.length*TAU})).sort((a,b)=>Math.sin(a.r)-Math.sin(b.r));for(const q of o){const c=Math.cos(q.r),s=Math.sin(q.r),px=X+c*64,py=Y-16+s*13,h=16+Math.sin(t*3+q.r*2)*9,z=.62+s*.1;x.strokeStyle=INK;x.lineWidth=6;x.beginPath();x.moveTo(px,py);x.lineTo(px,Y-118+s*6);x.stroke();x.strokeStyle='#ffe9b0';x.lineWidth=2.5;x.stroke();put(x,'fa:'+q.a+':0',px,py-h,z,s>0?-1:1)}
  withCtx(x,({B,po,el,F})=>{x.save();x.translate(X,Y);const p=po('M-98 -108Q-50 -140 0 -168Q50 -140 98 -108Q86 -94 73 -106Q61 -92 49 -106Q37 -92 24 -106Q12 -92 0 -106Q-12 -92 -24 -106Q-37 -92 -49 -106Q-61 -92 -73 -106Q-86 -94 -98 -108Z');B(p,'#f0525f',5);x.save();x.clip(p);for(let i=-2;i<3;i+=1)if(i%2===0)F(po(`M0 -170L${i*40-20} -90L${i*40+20} -90Z`),'#fff');x.restore();B(el(0,-172,8),'#ffd23f',4);for(let i=0;i<8;i++){x.fillStyle=(i+Math.floor(t*3))%2?'#ffe27a':'#fff';x.beginPath();x.arc(-84+i*24,-108+Math.abs(i-3.5)*1.500,4.500,0,TAU);x.fill()}x.restore()})}
const mask=(isl,k,a,b)=>mk[isl+k+a+','+b]??=(()=>{const h=(c,d)=>decos().some(([,v])=>v[0]===k&&v[1]===isl&&v[2]===c&&v[3]===d);return(h(a,b-1)?1:0)|(h(a+1,b)?2:0)|(h(a,b+1)?4:0)|(h(a-1,b)?8:0)})();
function drawDeco(k,X,Y,id,a,b,t){const w=wob('d'+id+a+','+b,500),z=1+w*.14,l=st.dark>.25||k==='ohniste'?1:0;if(k==='plot'){put(x,'fence:'+mask(id,'plot',a,b),X,Y-2);return}
  const fl=k==='ohniste'?1+Math.sin(t*13)*.04:1,bal=k==='balon'?Math.sin(t*1.1)*7-6:0;put(x,`de:${k}:${l}`,X,Y+bal,z*fl,(2-z)/z);
  if(k==='mlyn'){x.save();x.translate(X,Y-82);x.rotate(t*1.3);withCtx(x,({B,rr})=>{for(let i=0;i<4;i++){x.rotate(TAU/4);B(rr(-8,-50,16,42,3),'#fff6e4',3)}B(new Path2D('M7 0A7 7 0 1 1 -7 0A7 7 0 1 1 7 0'),'#ffd166',3)});x.restore()}
  if(k==='kasna'&&Math.random()<.2)fx.burst(X,Y-84,1,['#d9f6ff','#7fd8f0'],{up:1,v:110,k:'ci',s:8,spread:1.6});if(k==='cokofont'&&Math.random()<.08)fx.burst(X,Y-60,1,['#7a4a34'],{up:1,v:80,k:'ci',s:8});if(k==='ohniste'&&Math.random()<.16)fx.burst(X,Y-40,1,['#ffb347','#ff7a3c'],{up:1,v:90,g:-60,k:'ci',s:7,l:1})}
function ghost(){const g=st.ghost,I=ISLANDS[g.isl],X=(I.x+g.x)*100,Y=(I.y+g.y)*100;x.globalAlpha=.55;x.fillStyle=g.ok?'#7bf09a':'#ff6b6b';x.beginPath();x.roundRect(X-48,Y-48,96,96,18);x.fill();x.globalAlpha=.88;if(g.k==='cesta')put(x,'path:'+mask(g.isl,'cesta',g.x,g.y),X,Y+50);else if(g.k==='plot')put(x,'fence:'+mask(g.isl,'plot',g.x,g.y),X,Y+28);else put(x,'de:'+g.k,X,Y+(DK[g.k].flat?8:30)+Math.sin(V.t*5)*3-4);x.globalAlpha=1}
function bubbles(t){
  const bob=i=>Math.sin(t*3.2+i)*5;
  for(const b in PENS)if(has(b))for(let i=0;i<PENS[b].n;i++){const p=pen(b,i);if(!p.r&&!p.h)continue;const a=animalAt(b,i),Y=a.y*100-(PENS[b].a==='krava'?92:78)+bob(i);x.globalAlpha=p.h?.92:1;bubble(a.x*100,Y,p.r?25:20,p.r?'#fff':'#fff6e4');put(x,'ic:'+(p.r?PENS[b].give:PENS[b].eat),a.x*100,Y,p.r?.6:.46);x.globalAlpha=1}
  for(const b in MAKERS)if(has(b)){const[X,Y]=spotPos(b);let n=0;for(let i=0;i<SLOTS;i++){const q=slot(b,i);if(q?.done){const u=bob(i)+(-n*5);bubble(X*100-26+n*30,Y*100-138+u,26);put(x,'ic:'+q.r.out,X*100-26+n*30,Y*100-138+u,.62);n++}}if(!n)for(let i=0,k=0;i<SLOTS;i++){const q=slot(b,i);if(q){const c=X*100-34+k*34;x.lineWidth=8;x.strokeStyle=INK;x.beginPath();x.arc(c,Y*100+66,11,0,TAU);x.stroke();x.lineWidth=5;x.strokeStyle='#7bd389';x.beginPath();x.arc(c,Y*100+66,11,-1.57,-1.57+TAU*q.u);x.stroke();k++}}}
  const h=st.hint;if(h){const u=t%1.6/1.6,X=lerp(h.x,h.x2??h.x,ease(clamp(u*1.4-.2,0,1)))*100,Y=lerp(h.y,h.y2??h.y,ease(clamp(u*1.4-.2,0,1)))*100;x.globalAlpha=u<.1?u*10:u>.88?(1-u)*8:1;hand(X,Y+(h.x2==null?-Math.abs(Math.sin(t*4))*14:0));x.globalAlpha=1}
}
export function hand(X,Y,s=1){withCtx(x,({B,po,rr})=>{x.save();x.translate(X,Y);x.scale(s,s);x.rotate(-.25);B(po('M-9 2Q-9 -9 0 -9Q9 -9 9 2L9 34Q28 34 32 48Q34 74 18 88L-14 88Q-30 74 -34 56Q-34 46 -22 48L-9 58Z'),'#fff',5);B(rr(-16,84,38,18,6),'#ff8fa3',4.500);x.restore()})}
let nc=null;
function night(s,t){if(st.dark<.02)return;const{W,H,D}=V;if(!nc)nc=document.createElement('canvas');const k=.5,w=Math.ceil(W*k),h=Math.ceil(H*k);if(nc.width!==w||nc.height!==h){nc.width=w;nc.height=h}const q=nc.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);q.fillStyle=`rgba(34,28,92,${st.dark})`;q.fillRect(0,0,w,h);q.globalCompositeOperation='destination-out';
  const lamp=(tx,ty,r)=>{const[a,b]=toS(tx,ty),R=r*V.ts*cam.z*k*(1+.03*Math.sin(t*5+tx*9)),X=a*k,Y=b*k;if(X<-R||X>w+R||Y<-R||Y>h+R)return;const g=q.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.45,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(X-R,Y-R,R*2,R*2)};const Ls=[];
  for(const id of isles()){const I=ISLANDS[id];for(const[k2,p]of built(id))if(k2!=='nastenka')Ls.push([I.x+p[0],I.y+p[1]-(k2==='majak'?1.800:.1),k2==='majak'?2.6:1.700])}for(const[,v]of decos())if(DK[v[0]].light)Ls.push([ISLANDS[v[1]].x+v[2],ISLANDS[v[1]].y+v[3]-.5,1.8]);Ls.push([st.av.x,st.av.y-.3,1.3]);if(online())Ls.push([st.mv.x,st.mv.y-.3,1.3]);if(has('sopka'))Ls.push([ISLANDS.sopka.x-.6,ISLANDS.sopka.y-2.3,2.800]);
  if(st.lights)for(const l of st.lights)Ls.push(l);
  for(const l of Ls)lamp(...l);screen();x.imageSmoothingEnabled=true;x.drawImage(nc,0,0,W,H);
  x.globalCompositeOperation='lighter';for(const[tx,ty,r]of Ls){const[a,b]=toS(tx,ty),R=r*.8*V.ts*cam.z;if(a<-R||a>W+R||b<-R||b>H+R)continue;const g=x.createRadialGradient(a,b,0,a,b,R);g.addColorStop(0,`rgba(255,190,90,${.3*st.dark})`);g.addColorStop(1,'rgba(255,170,60,0)');x.fillStyle=g;x.fillRect(a-R,b-R,R*2,R*2)}x.globalCompositeOperation='source-over';
  if(SE.s!=='winter')for(let i=0;i<14;i++){const X=(i*97.3+Math.sin(t*.5+i)*50)%W,Y=(i*173.7+Math.cos(t*.4+i*2)*40)%H;x.globalAlpha=st.dark*(.4+.6*Math.abs(Math.sin(t*1.700+i)));x.fillStyle='#f7ff9a';x.beginPath();x.arc(X,Y,2.4,0,TAU);x.fill()}x.globalAlpha=1}
function weather(t){const{W,H}=V;if(V.calm)return;const n=SE.s==='winter'?34:SE.s==='autumn'?12:SE.s==='spring'?12:0;for(let i=0;i<n;i++){const a=i*61.803%1*1,h=(i*.618)%1,z=.5+(i%5)/5;const px=((h*W*1.300+Math.sin(t*.8+i)*26-cam.x*20*z)%(W*1.1)+W*1.1)%(W*1.1)-W*.05,py=(((i*.377)%1*H+t*(SE.s==='winter'?46:34)*z-cam.y*20*z)%(H*1.05)+H*1.05)%(H*1.05)-10;
  if(SE.s==='winter'){x.globalAlpha=.85;x.fillStyle='#fff';x.beginPath();x.arc(px,py,1.5+z*2.2,0,TAU);x.fill()}else{x.globalAlpha=.9;x.fillStyle=SE.s==='autumn'?['#ff9d42','#e0702c','#ffd166'][i%3]:['#ffc2d8','#fff'][i%2];x.save();x.translate(px,py);x.rotate(t+i);x.beginPath();x.ellipse(0,0,6,3,0,0,TAU);x.fill();x.restore()}}x.globalAlpha=1}
