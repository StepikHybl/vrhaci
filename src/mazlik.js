// Společný mazlíček: chodí s hráči, roste láskou a od druhé úrovně pomáhá na farmě.
// Rozhoduje za něj jen jeden telefon (ten, co vede hru), druhému posílá, kam zrovna běží.
import {ISLANDS,ITEMS,PENS,CROPS,PKIND,PLV,PFOOD} from './data.js';
import {put,SE} from './art.js';
import {S,N,T,online,mp,isHost,live} from './link.js';
import {x,V,clamp,lerp,bubble} from './view.js';
import {st,fx,cam,isles,cleared,has,plot,plotKey,pen,spotPos,decos,inside,goalN,hooks,crops} from './world.js';
import {snd,buzz} from './audio.js';
export const mz={x:1.2,y:1.3,tx:1.2,ty:1.3,f:1,w:0,act:'',job:null,next:0,idle:0,trick:0,ball:null,carry:null};
export const pet=()=>{const v=S.get('g:pet');return Array.isArray(v)&&PKIND[v[0]]?{k:v[0],c:clamp(v[1]|0,0,3),n:String(v[2]||'Mazlíček').slice(0,12)}:null};
export const love=()=>S.count('laska'),energy=()=>Math.min(100,S.count('sytost'));
export const level=()=>{const l=love();let n=0;for(const v of PLV)if(l>=v)n++;return n};
export const works=()=>S.get('g:petw',1)!==0;
export const key=(pose=0,b=0)=>{const p=pet();return p?`pe:${p.k}:${p.c}:${level()}:${pose}:${b}`:''};
export const rideKey=()=>{const p=pet();return p?p.k+'.'+p.c:null};
const lead=()=>!online()||(isHost()&&N.sync);
/* bedýnka, později bouda: první volné políčko doma */
const CAND=[[3,2],[2,1],[0,-2],[-2,-3],[3,-2],[2,-3],[0,4],[1,4]];let sp=null,spk='';
export const home=()=>{const d=decos(),k=d.length+'|';if(spk===k&&sp)return sp;spk=k;return sp=CAND.find(c=>!d.some(([,v])=>v[1]==='home'&&v[2]===c[0]&&v[3]===c[1]))||CAND[0]};
export const crate=()=>!pet()&&has('louka')&&cleared('louka')&&S.count('race')>1;
export const shows=()=>pet()||crate();
export function adopt(a){if(S.get('g:pet')||!Array.isArray(a)||!PKIND[a[0]])return;S.set('g:pet',[a[0],clamp(a[1]|0,0,3),String(a[2]||PKIND[a[0]].nm[0]).slice(0,12)]);S.set('g:petw',1);S.set('c:start:sytost',50)}
export const foodE=k=>Math.round(ITEMS[k].v*5)+5;
export const foods=()=>PFOOD.filter(k=>S.count(k)>0);
export function feed(k){const p=pet();if(!p||S.count(k)<1)return'nic';if(energy()>=95)return'plny';S.add(k,-1);const fav=PKIND[p.k].fav===k;S.add('sytost',Math.min(foodE(k),100-energy()));S.add('laska',fav?3:2);snd('feed');buzz(12);fx.icon(mz.x*100,mz.y*100-80,'srdce',fav?6:3,{s:.4});return fav?'fav':'ok'}
let strokeAt=0;
export function stroke(){const n=performance.now();mz.trick=n;fx.icon(mz.x*100,mz.y*100-80,'srdce',3,{s:.36});voice();buzz(10);live({pk:Math.round(T())});if(n-strokeAt>15000){strokeAt=n;S.add('laska',1);return true}return false}
export const voice=()=>{const p=pet();if(p)snd({pes:'haf',kotatko:'mnau',dracek:'pff'}[p.k])};
/* aport: balónek odletí a mazlíček ho přinese */
export function fetchBall(){const a=st.av,id=isles().find(i=>inside(i,a.x,a.y))||'home',I=ISLANDS[id];let X=a.x,Y=a.y;for(let i=0;i<30;i++){const b=Math.random()*6.283,d=2+Math.random()*1.6,q=a.x+Math.cos(b)*d,r=a.y+Math.sin(b)*d*.8;if(inside(id,q,r,1)){X=q;Y=r;break}}const b=[a.x,a.y-.5,X,Y,Math.round(T())].map(v=>Math.round(v*100)/100);startBall(b);live({mb:b});S.add('laska',1)}
function startBall(b){mz.ball={a:b,t:performance.now(),st:0};snd('jump')}
const go=(tx,ty,act='')=>{mz.tx=tx;mz.ty=ty;mz.act=act;live({pt:[mz.x,mz.y,tx,ty,act].map(v=>typeof v==='number'?Math.round(v*100)/100:v)})};
const gainAt=(it,n,X,Y)=>{S.add(it,n);hooks.fly?.(it,X,Y,n);fx.burst(X*100,Y*100-10,7,['#7ed968','#fff','#ffe27a'],{up:1,v:200,k:'leaf',s:11})};
/* zralé pole nechá chvíli být, aby hráči nesebral radost ze sklizně */
const late=(id,i)=>{const v=S.get(plotKey(id,i)),g=ITEMS[v[0]].c*1000*(v[2]?.7:1);return Date.now()-v[1]-g>25000};
function findJob(){
  if(!works()||energy()<1)return null;const L=level();let best=null,bd=1e9;const see=(X,Y,j)=>{const d=Math.hypot(X-mz.x,Y-mz.y);if(d<bd){bd=d;best={...j,x:X,y:Y}}};
  if(L>=2)for(const id of isles())if(cleared(id)){const I=ISLANDS[id];I.plots.forEach((p,i)=>{const q=plot(id,i);if(q.r&&late(id,i))see(I.x+p[0],I.y+p[1],{t:'pole',id,i})})}
  if(L>=3)for(const b in PENS)if(has(b)){const s=spotPos(b);for(let i=0;i<PENS[b].n;i++)if(pen(b,i).r&&(PENS[b].eat?Date.now()-S.get(`a:${b}:${i}`,0)>PENS[b].s*1000+25000:S.count(PENS[b].give)<12))see(s[0]+(i-1)*.5,s[1]+.9,{t:'zvire',b,i})}
  return best
}
function doJob(j){
  if(j.t==='pole'){const v=S.get(plotKey(j.id,j.i));if(!plot(j.id,j.i).r)return;S.set(plotKey(j.id,j.i),level()>=4&&CROPS.includes(v[0])?[v[0],Date.now(),0]:0);gainAt(v[0],v[0]==='dyne'?1:2,j.x,j.y);st.anim[j.id+j.i]=performance.now()}
  else if(j.t==='zvire'){if(!pen(j.b,j.i).r)return;S.set(`a:${j.b}:${j.i}`,PENS[j.b].eat?0:Date.now());gainAt(PENS[j.b].give,1,j.x,j.y)}
  else if(j.t==='poklad'){const n=5+goalN();gainAt('mince',n,j.x,j.y);fx.text(j.x*100,j.y*100-90,'Poklad! +'+n,'#ffe27a',30);snd('coins');mz.trick=performance.now();return}
  S.add('sytost',-1);snd('pop',2)
}
let ptLast='',digAt=0,who=0,whoT=0,zT=0;
export function tick(dt){
  const p=pet();if(!p)return;const n=performance.now(),L=lead(),t=V.t;
  /* zprávy od druhého telefonu */
  if(online()){const m=mp(),b=m.mb,k=m.pk;if(Array.isArray(b)&&b.length===5&&b.every(Number.isFinite)&&b[4]!==mz.lb){mz.lb=b[4];if(Math.abs(T()-b[4])<4000)startBall(b)}if(Number.isFinite(k)&&k!==mz.lk){mz.lk=k;if(Math.abs(T()-k)<4000){mz.trick=n;fx.icon(mz.x*100,mz.y*100-80,'srdce',2,{s:.36});voice()}}
    if(!L&&Array.isArray(m.pt)&&m.pt.length===5){const q=m.pt.join();if(q!==ptLast&&m.pt.slice(0,4).every(Number.isFinite)){ptLast=q;const[a,b2,c,d,e]=m.pt;if(Math.hypot(a-mz.x,b2-mz.y)>3){mz.x=a;mz.y=b2}mz.tx=c;mz.ty=d;mz.act=String(e).slice(0,8)}}}
  /* aport má přednost, hraje si ho každý telefon sám ze stejných čísel */
  const B=mz.ball;if(B){const[ax,ay,bx,by]=B.a,u=(n-B.t)/650;if(B.st===0){B.x=lerp(ax,bx,clamp(u,0,1));B.y=lerp(ay,by,clamp(u,0,1));B.h=Math.sin(clamp(u,0,1)*Math.PI)*1.3+(u>1?Math.abs(Math.sin((u-1)*5))*.35*Math.max(0,1.8-u):0);mz.tx=bx-.25;mz.ty=by;if(u>1&&Math.hypot(mz.x-mz.tx,mz.y-mz.ty)<.12){B.st=1;snd('pop',5)}}else{B.x=mz.x+.32*mz.f;B.y=mz.y;B.h=.42;mz.tx=ax+.7;mz.ty=ay+.6;if(Math.hypot(mz.x-mz.tx,mz.y-mz.ty)<.12){mz.ball=null;mz.trick=n;fx.icon(mz.x*100,mz.y*100-80,'srdce',4,{s:.4});voice()}}if(n-B.t>9000)mz.ball=null}
  const dx=mz.tx-mz.x,dy=mz.ty-mz.y,d=Math.hypot(dx,dy);
  if(d>11){fx.burst(mz.x*100,mz.y*100-30,8,['#fff'],{k:'ci'});mz.x=mz.tx-1;mz.y=mz.ty;fx.burst(mz.x*100,mz.y*100-30,8,['#fff'],{k:'ci'})}
  else if(d>.05){const v=Math.min(d,dt*(mz.ball?6.2:d>4?5:3.1));mz.x+=dx/d*v;mz.y+=dy/d*v;mz.w=1;if(Math.abs(dx)>.04)mz.f=dx>0?1:-1;mz.idle=0}else{mz.w=0;mz.idle+=dt}
  if(!L||mz.ball)return;
  if(mz.job&&!mz.w){if(n>(mz.jt||0)){doJob(mz.job);mz.job=null;mz.next=n+900}return}
  if(mz.w||n<mz.next)return;mz.next=n+500;
  const j=findJob();if(j){mz.job=j;go(j.x,j.y+.35,'prace');mz.jt=n+Math.hypot(j.x-mz.x,j.y-mz.y)*250;return}
  /* chvíli chodí za jedním, chvíli za druhým */
  if(n>whoT){whoT=n+26000;who=online()?1-who:0}const a=who&&online()?st.mv:st.av,far=Math.hypot(a.x-mz.x,a.y-mz.y);
  if(level()>=5&&works()&&n>digAt){if(!digAt)digAt=n+45000;else{digAt=n+100000+Math.random()*60000;const id=isles().find(i=>inside(i,a.x,a.y,1.6));if(id){for(let i=0;i<12;i++){const X=a.x+(Math.random()-.5)*4,Y=a.y+(Math.random()-.5)*3;if(inside(id,X,Y,1.4)){mz.job={t:'poklad',x:X,y:Y};mz.jt=n+2600;go(X,Y+.2,'hrabe');return}}}}}
  if(far>1.9||(mz.idle>7&&mz.idle<26&&Math.random()<.12)){const b=Math.random()*6.283,r=far>1.9?.95:.6+Math.random(),X=a.x+Math.cos(b)*r,Y=a.y+.25+Math.sin(b)*r*.6,id=isles().find(i=>inside(i,X,Y,.7));if(id)go(X,Y)}
}
export function draw(L,lo){
  if(lo)return;const[hx,hy]=home(),t=V.t,p=pet();
  if(crate())L.push([hy*100+30,()=>{const j=Math.max(0,Math.sin(t*6))*Math.max(0,Math.sin(t*1.3))*8;x.save();x.translate(hx*100,hy*100+30-j);x.rotate(Math.sin(t*22)*.03*(j>1));put(x,'de:bedynka',0,0,.92);x.restore();const y=hy*100-66+Math.sin(t*3)*5;bubble(hx*100,y,26);put(x,'ic:srdce',hx*100,y,.62)}]);
  if(!p)return;
  L.push([hy*100+30,()=>{put(x,'de:bouda',hx*100,hy*100+30,1.05);x.font='700 17px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';const w=x.measureText(p.n).width+16;x.fillStyle='#4a3558';x.beginPath();x.roundRect(hx*100-w/2,hy*100+34,w,23,8);x.fill();x.fillStyle='#fff';x.fillText(p.n,hx*100,hy*100+46)}]);
  const n=performance.now(),tr=(n-mz.trick)/900,run=mz.w,hungry=energy()<1&&works()&&level()>1,zz=!run&&tr>1&&!mz.ball&&(mz.idle>28||(st.dark>.3&&mz.idle>6))&&mz.act!=='hrabe',dig=mz.act==='hrabe'&&!run&&mz.idle<2.600&&mz.idle>0;
  const pose=zz?3:run?Math.floor(t*9)%2:dig?Math.floor(t*12)%2:mz.idle>1.2?2:0,bl=(t%3.3)<.13?1:0,h=run?Math.abs(Math.sin(t*14))*9:0;
  if(dig&&Math.random()<.5)fx.burst(mz.x*100-mz.f*20,mz.y*100+10,2,['#a9744f','#8a5a3c'],{up:1,v:210,s:9});
  L.push([mz.y*100+26,()=>{x.save();x.translate(mz.x*100,mz.y*100+18-h);if(tr<1){const s=Math.sin(tr*Math.PI);x.translate(0,-s*62);if(level()>=3){x.translate(0,-36);x.rotate(tr*6.283*mz.f);x.translate(0,36)}}const br=1+Math.sin(t*(zz?1.6:2.8))*(zz?.03:.014);put(x,key(pose,bl),0,0,br*1.13,mz.f*(2-br)/br);x.restore();
    if(zz)for(let i=0;i<2;i++){const u=(t*.5+i*.5)%1;x.globalAlpha=1-u;x.font=`${15+u*12}px "Titan One",Rubik`;x.fillStyle='#fff';x.textAlign='center';x.fillText('z',mz.x*100+mz.f*30+u*16,mz.y*100-50-u*36);x.globalAlpha=1}
    if(hungry&&!run){const y=mz.y*100-100+Math.sin(t*3)*4;bubble(mz.x*100,y,22);put(x,'ic:granule',mz.x*100,y,.52)}}]);
  const B=mz.ball;if(B&&B.x!=null)L.push([B.y*100+27,()=>{x.fillStyle='#2b1b5233';x.beginPath();x.ellipse(B.x*100,B.y*100+18,11,4,0,0,6.283);x.fill();put(x,'ic:micek',B.x*100,B.y*100+6-B.h*100,.42)}])
}
/* ťuknutí na mazlíčka, bedýnku nebo boudu */
export function tapAt(tx,ty){
  const[hx,hy]=home();if(crate()&&Math.abs(hx-tx)<.55&&ty<hy+.45&&ty>hy-1){voice();snd('mnau');hooks.open('adopt');return true}
  if(!pet())return false;if(Math.abs(mz.x-tx)<.5&&ty<mz.y+.35&&ty>mz.y-.95){if(energy()<1&&works()&&level()>1){const f=foods();if(f.length){feed(f.includes(PKIND[pet().k].fav)?PKIND[pet().k].fav:f[0]);mz.trick=performance.now();return true}}stroke();setTimeout(()=>hooks.open('pet'),420);return true}
  if(Math.abs(hx-tx)<.5&&ty<hy+.5&&ty>hy-.8){snd('tap');hooks.open('pet');return true}return false
}
