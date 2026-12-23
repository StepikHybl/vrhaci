// Závod ve dvou: pohled zezadu, každý řídí své auto, parťákovo auto se jen přehrává, takže zpoždění nevadí.
import {TRACKS,TAU,rng} from './data.js';
import {put,sprite,drawCar,drawHead,withCtx,INK,SE,CREAM} from './art.js';
import {S,P,T,online,mp,live,mateCar,mateName,mateAn,together2} from './link.js';
import {V,x,clamp,lerp,ease,back,screen,text,FX} from './view.js';
import {snd,buzz,engine} from './audio.js';
const SEG=4,ZP=7.5,DRAW=74;
const w=SE.s==='winter';
const TH={
  field:{sky:w?['#a9d6f0','#f3fbff']:['#6fcdf2','#e4f8ff'],hill:w?['#c3dcea','#dcecf4']:['#8fcf9f','#a6dd8c'],g:w?['#b9e2b4','#f4fbfb']:['#93dc77','#86d06b'],r:['#8d86a0','#857e98'],m:['#fff','#ff7a7a'],side:['nat:strom','nat:ker','de:seno','nat:strom','de:strasak','nat:kamen'],c:.7,h:.7,f:'mrkev'},
  beach:{sky:['#57c7ef','#fff3cf'],hill:['#4bb7d8','#6fd0e4'],g:['#ffe5a8','#fbdb97'],r:['#a39ab3','#9a91ab'],m:['#fff','#4cc9f0'],side:['nat:palma','de:slunecnik','nat:palma','de:hrad','nat:kamen','de:clun'],c:.95,h:.35,f:'jahody'},
  forest:{sky:['#7fc7b8','#e9f7d0'],hill:['#4f9a7a','#68b487'],g:w?['#8fcb98','#eaf6f2']:['#6fbf63','#63b359'],r:['#8a7a78','#81716f'],m:['#fff1d6','#c98f5c'],side:['nat:borovice','nat:borovice','nat:strom','de:houby','nat:parez','nat:borovice'],c:1.15,h:.8,f:'jahody'},
  ice:{sky:['#8fb7f0','#eaf6ff'],hill:['#b4d3f2','#d5e9fb'],g:['#f4fbff','#e6f4fd'],r:['#b5d5ee','#a9cbe8'],m:['#fff','#5b7cfa'],side:['nat:smrkbily','nat:kra','de:snehulak','nat:smrkbily','de:iglu','nat:kra'],c:1,h:.6,f:'ryba',slip:1},
  mount:{sky:['#7aa5f2','#ffe3cf'],hill:['#8d8ac0','#a9a4d6'],g:w?['#a9d7a6','#f2faf8']:['#9fd07f','#92c472'],r:['#94899f','#8b8096'],m:['#fff','#ffb347'],side:['nat:kamen','nat:borovice','nat:balvan','nat:ker','nat:borovice'],c:1.35,h:1.5,f:'med'},
  spooky:{sky:['#3a2a63','#d9705a'],hill:['#4a3568','#5f4478'],g:['#7a8a56','#6f7e4e'],r:['#5f5670','#574e68'],m:['#ffb347','#7a5a9a'],side:['nat:podzim','de:dynka:1','nat:podzim','de:strasak','nat:parez','de:dynka:1'],c:1.25,h:.8,f:'dyne',dark:1},
  lava:{sky:['#5a2a4f','#ff9a5a'],hill:['#6b3a55','#8a4a58'],g:['#7a5f72','#6f5567'],r:['#4f4358','#483c51'],m:['#ffd166','#ff5a3c'],side:['nat:sopka','nat:balvan','nat:kamen','nat:palma','de:totem','nat:balvan'],c:1.25,h:1.1,f:'kakao'},
  rainbow:{sky:['#6a5af0','#ffb8ec'],hill:['#9a86ff','#c4a4ff'],g:['#b7a2f8','#c6b3fb'],r:['#ff8fc7','#ffd166'],m:['#fff','#7bd389'],side:['nat:kvetstrom','de:srdce','nat:kvetstrom','de:balon','de:kvet1'],c:1.3,h:1.3,f:'hvezda',rain:1}
};
const SM={'nat:sopka':.13,'nat:strom':.047,'nat:palma':.05,'nat:borovice':.05,'nat:smrkbily':.05,'nat:podzim':.047,'nat:kvetstrom':.05,'de:balon':.06,'de:slunecnik':.042,'de:srdce':.045,'de:iglu':.045};
export const rs={on:false};
export const fx=new FX();
export function trackLen(){return 760}
function build(seed,k){
  const r=rng(seed*13+k*977+5),t=TH[TRACKS[k].k],segs=[];let y=0;
  const add=(n,c,dy)=>{for(let i=0;i<n;i++){const u=i/n,e=u<.25?ease(u*4):u>.75?ease((1-u)*4):1;segs.push({c:c*e,y:y+dy*ease(u),s:[]})}y+=dy};
  add(26,0,0);const dirs=[1,-1];while(segs.length<trackLen()){const n=26+Math.floor(r()*34),v=r();dirs.reverse();const c=(v<.16?0:(.034+r()*.05)*dirs[r()<.75?0:1])*t.c,dy=r()<.55?(r()-.5)*24*t.h:0;add(n,c,dy)}
  const N=trackLen();add(90,0,-y*.4);
  for(let i=6;i<segs.length;i++){if(r()<.36)segs[i].s.push([t.side[Math.floor(r()*t.side.length)],(r()<.5?-1:1)*(1.55+r()*r()*3.4)]);if(i%9===0)segs[i].s.push(['post',i%18?-1.16:1.16])}
  const it=[];let i=32;const lane=()=>[-.62,0,.62][Math.floor(r()*3)];let gate=0;
  while(i<N-26){const v=r();
    if(gate<4&&i>N*(gate+1)*.2){it.push({t:'gate',z:i*SEG,x:0,g:gate++});i+=10;continue}
    if(v<.44){const a=lane(),b=r()<.5?a:lane(),n=4+Math.floor(r()*3);for(let j=0;j<n;j++)it.push({t:'f',z:(i+j*2.600)*SEG,x:lerp(a,b,j/(n-1))});i+=n*2.600+5}
    else if(v<.56){it.push({t:'hay',z:i*SEG,x:lane()});if(r()<.5)it.push({t:'hay',z:i*SEG,x:lane()});i+=9}
    else if(v<.66){it.push({t:'mud',z:i*SEG,x:lane()});i+=8}
    else if(v<.74){it.push({t:'hen',z:i*SEG,x:(r()-.5)*1.1,p:r()*6});i+=8}
    else if(v<.86){const l=lane();it.push({t:'pad',z:i*SEG,x:l});i+=8}
    else{const l=lane();it.push({t:'ramp',z:i*SEG,x:l});for(let j=0;j<4;j++)it.push({t:'f',z:(i+4+j*2.4)*SEG,x:l,up:1.9+Math.sin((j+.5)/4*Math.PI)*1.300});i+=19}
  }
  it.sort((a,b)=>a.z-b.z);return{segs,it,N,L:N*SEG,t}
}
let R=null;
export function startRace(ses,opts){
  const k=ses.arg?.k||0,tr=build(ses.seed,k),up=opts.up;/* soupeři zrychlují jen o třetinu toho, co vylepšení přidá vám */const vref=38*(1+.012*up.motor)*(1.045+.004*up.turbo),d=opts.diff||0;
  R={...tr,k,start:ses.start,solo:!!opts.solo,opts,z:0,x:online()&&!opts.solo?(opts.host?-.45:.45):0,tx:0,v:0,h:0,vh:0,y:0,fr:0,tot:0,turbo:0,mud:0,shake:0,steer:0,ti:0,off:0,fin:0,done:0,gates:{},hearts:0,slip:0,cam:0,msg:null,spin:0,go:0,sq:0,mz:0,mx:0,mv:0,mst:0,mtb:0,mfin:0,mfr:0,mh:0,ox:0,start0:0,
    ai:[{a:'vlk',c:{b:0,c:'#5b7cfa',s:3,a:'vlk'},T:tr.L/vref*(1.03+d),p:1.3,x:-.75},{a:'jezevec',c:{b:1,c:'#ff9f43',s:5,a:'jezevec'},T:tr.L/vref*(1.075+d),p:4.1,x:.75}]};
  R.tx=R.x;rs.on=true;rs.R=R;fx.a.length=0;last=0;live({r:null});drag=null
}
rs.honk=me=>{if(!R)return;R[me?'h1':'h2']={t:0};snd(me?'honk':'honk2');buzz(me?12:[15,30,15])};
const heartAt=(q,p)=>{if(!q||q.t>1.1||!p)return;const u=q.t,s=u<.15?u/.15*1.2:1+.12*Math.sin(u*14);x.globalAlpha=Math.min(1,(1.1-u)*4);put(x,'ic:srdce',p.X,p.Y-p.s*(3.4+u*.9),p.s*.015*s);x.globalAlpha=1};
const seg=z=>R.segs[clamp(Math.floor(z/SEG),0,R.segs.length-1)];
const hy=z=>{const i=clamp(z/SEG,0,R.segs.length-2),a=Math.floor(i);return lerp(R.segs[a].y,R.segs[a+1].y,i-a)};
const aiZ=(a,t)=>{if(t<=0)return 0;const p=t/a.T;return R.L*(p+.011*Math.sin(p*17+a.p)*Math.min(1,p*6)*(p<1?Math.min(1,(1-p)*8):0))-7*(1-Math.exp(-t*.9))*Math.max(0,1-p)};
const aiX=(a,t)=>clamp(a.x*Math.exp(-t*.3)+.45*Math.sin(t*.55+a.p)+.2*Math.sin(t*1.3+a.p*2),-.8,.8);
let drag=null,last=0;
export function rdown(id,sx){drag={id,sx,tx:R.tx};const t=(T()-R.start)/1000;if(t>-.35&&t<.35&&!R.go){R.go=1;R.boost=1}else if(t<-.35&&t>-2)R.early=1}
export function rmove(id,sx){if(drag&&drag.id===id){R.tx=clamp(R.tx+(sx-drag.sx)/(V.W*.27),-1.45,1.45);drag.sx=sx}}
export function rup(id){if(drag?.id===id)drag=null}
const msg=(s,c)=>{R.msg={s,c,t:0}};
function turbo(d,l){R.turbo=Math.max(R.turbo,d);snd('turbo');buzz(30);R.shake=.6;if(l)msg(l,'#ffe27a')}
export function raceTick(dt){
  const t=(T()-R.start)/1000,c=Math.ceil(-t);R.t=t;if(t<0&&c<=3&&c!==R.cd){R.cd=c;snd('count')}if(t>=0&&!R.gone){R.gone=1;snd('go');msg('Jedeme!','#ffe27a')}
  if(R.boost&&t>.05){R.boost=0;turbo(1.500,'Skvělý start!')}
  const up=R.opts.up,s=seg(R.z),vm=38*(1+.035*up.motor);let tgt=t>0?vm:0;const ms=mp().r,mateOn=!R.solo&&online()&&Array.isArray(ms);
  if(R.fin){tgt=t-R.fin<1.200?vm*.8:0}
  const offr=Math.abs(R.x)>1.06&&R.h<=0;if(offr)tgt*=.55;if(R.mud>0){tgt*=.62;R.mud-=dt}if(R.turbo>0){R.turbo-=dt;tgt*=1.34}
  /* závětří a pomoc tomu, kdo je pozadu */
  let sl=false;if(t>1&&!R.fin){const cs=R.ai.map(a=>[aiZ(a,t),aiX(a,t),0]);if(mateOn)cs.push([R.mz,R.mx,1]);for(const q of cs){const d=q[0]-R.z;if(d>3&&d<17&&Math.abs(q[1]-R.x)<.36){sl=true;if(q[2])R.slm=1}}if(mateOn&&R.mz-R.z>14)tgt*=1+Math.min(.11,(R.mz-R.z)/900)}
  if(sl){tgt*=1.07;R.slip+=dt;if(R.slip>1.500){R.slip=-2;turbo(1.1,'Vítr v zádech!')}}else R.slip=Math.max(0,R.slip-dt*2);
  R.v+=clamp(tgt-R.v,-dt*34,dt*(R.v<20?26:15));R.v=Math.max(0,R.v);
  const pz=R.z;if(t>0)R.z+=R.v*dt;
  const cu=s.c;R.tx=clamp(R.tx-cu*R.v*.135*dt*(R.fin?0:1),-1.45,1.45);if(R.fin)R.tx*=1-dt;const k=R.t?TH[TRACKS[R.k].k].slip?5:9:9;const ox=R.x;R.x+=(R.tx-R.x)*Math.min(1,dt*k);R.steer=lerp(R.steer,clamp((R.x-ox)/dt*.32+cu*7,-1,1),Math.min(1,dt*9));
  R.spin=Math.max(0,R.spin-dt*1.5);R.ox+=cu*R.v*dt;
  if(R.h>0||R.vh){R.vh-=dt*17;R.h+=R.vh*dt;if(R.h<=0){R.h=0;R.vh=0;R.sq=.3;snd('land');buzz(15);R.shake=.5;dust(12)}}if(R.sq>0)R.sq-=dt;
  if(R.shake>0)R.shake-=dt*1.7;
  if(offr&&R.v>12&&Math.random()<.5)dust(1,TH[TRACKS[R.k].k].g[1]);
  for(const o of R.it){if(o.got||o.z<pz-1)continue;if(o.z>R.z+1.5)break;const hx=o.t==='hen'?henX(o,t):o.x,d=Math.abs(hx-R.x);
    if(o.z>R.z+(o.t==='f'?1:0))continue;
    if(o.t==='f'){if(d<.36&&Math.abs((o.up||0)-R.h)<1.500){o.got=1;R.tot++;R.fr++;snd('fruit',R.fr);buzz(6);fx.burst(V.W/2+(R.x-R.cam)*R.px*4.4,V.H*.66,6,['#ffe27a','#fff','#ff8fa3'],{v:190,s:9});if(R.fr>=5){R.fr=0;turbo(2.200+.35*up.turbo,'Turbo!')}}else o.got=o.z<R.z-1?2:0}
    else if(o.t==='gate'){o.got=1;R.gates[o.g]=T();R.lg=[o.g,Math.round(T())]}
    else if(R.h>.5)o.got=1;
    else if(o.t==='hay'&&d<.34){o.got=1;R.v*=.52;R.shake=1;snd('bump');buzz(45);fx.burst(V.W/2,V.H*.74,22,['#f2c14e','#d99e2e','#ffe08a'],{v:360,s:13,k:'leaf'})}
    else if(o.t==='mud'&&d<.38){o.got=1;R.mud=.8;R.spin=1;snd('splash');buzz(30);fx.burst(V.W/2,V.H*.76,16,['#8a5a3c','#a9744f'],{up:1,v:300,s:12,k:'ci'})}
    else if(o.t==='hen'&&d<.3){o.got=1;o.fly=t;R.v*=.8;snd('hen');buzz(20);fx.burst(V.W/2,V.H*.7,14,['#fff','#ffe9cf'],{v:220,g:120,k:'leaf',s:14});msg('Kokodák!','#fff')}
    else if(o.t==='pad'&&d<.36){o.got=1;turbo(1.300)}
    else if(o.t==='ramp'&&d<.4){o.got=1;R.vh=8.600;R.h=.01;snd('jump');buzz(20)}
    else o.got=o.z<R.z-1?2:0}
  for(const a of R.ai){const d=aiZ(a,t)-R.z;if(t>1&&d>-2&&d<2.4&&Math.abs(aiX(a,t)-R.x)<.34&&R.h<.4&&!R.fin&&t>(a.bt||0)){a.bt=t+1;R.tx=clamp(R.tx+(R.x>aiX(a,t)?.35:-.35),-1.3,1.3);R.v*=.9;snd('bump');buzz(25);R.shake=.5}}
  if(!R.fin&&R.z>=R.L){R.fin=t;snd('win');buzz([40,40,80]);msg('Cíl!','#ffe27a')}
  if(mateOn){const[z,mx,v,mt,st,tb,fin,fr,lg,lt,h]=ms;if([z,mx,v,mt].every(Number.isFinite)&&Math.abs(T()-mt)<6000){const pr=z+v*clamp((T()-mt)/1000,-.2,.9);R.mz+=clamp(pr-R.mz,-60,60)*Math.min(1,dt*6)+v*dt*(1-Math.min(1,dt*6));R.mx=lerp(R.mx,clamp(mx,-1.5,1.5),Math.min(1,dt*7));R.mst=lerp(R.mst,st||0,Math.min(1,dt*7));R.mtb=tb;R.mfr=fr|0;R.mh=lerp(R.mh,h||0,Math.min(1,dt*10));if(fin>0)R.mfin=fin/1000}
    if(Number.isInteger(lg)&&R.gates[lg]&&!R['gb'+lg]&&Number.isFinite(lt)){R['gb'+lg]=1;if(Math.abs(lt-R.gates[lg])<2200){R.hearts++;turbo(1.800,'Spolu bránou!');snd('heart');for(let i=0;i<8;i++)fx.icon(V.W/2,V.H*.6,'srdce',1,{r:180,v:260,s:.5})}}}
  const hk=mp().hk;if(Number.isFinite(hk)&&hk!==R.hk){R.hk=hk;if(Math.abs(T()-hk)<4000)rs.honk(0)}for(const q of[R.h1,R.h2])if(q)q.t+=dt;
  engine(Math.max(0,R.v),R.turbo>0);
  if(T()-last>95){last=T();live({r:[Math.round(R.z*10)/10,Math.round(R.x*100)/100,Math.round(R.v*10)/10,Math.round(T()),Math.round(R.steer*10)/10,R.turbo>0?1:0,R.fin?Math.round(R.fin*1000):0,R.tot,R.lg?.[0]??null,R.lg?.[1]??null,Math.round(R.h*10)/10]})}
  /* konec */
  if(R.fin&&!R.done){const lim=8,other=!R.solo&&together2();if(!other||R.mfin||t-R.fin>lim+4||(R.L-R.mz>0&&t-R.fin>lim)){if(t-R.fin>1.8){R.done=1;const a=R.fin,b=other?(R.mfin||R.fin+lim):R.fin,mn=Math.min(a,b),tm=(mn+Math.min(Math.max(a,b),mn+5))/2;const place=1+R.ai.filter(q=>q.T<tm).length;R.opts.done({place,fruits:R.tot,mate:R.mfr,hearts:R.hearts,tm,k:R.k,gap:R.ai[0].T-tm})}}}
}
const henX=(o,t)=>clamp(o.x+Math.sin(t*1.7+o.p)*.4,-.9,.9);
const dust=(n,c='#fff')=>fx.burst(V.W/2+(R.x-R.cam)*(R.px||50)*4.4,V.H*.8,n,[c,'#ffffffb0'],{up:1,v:170,g:60,k:'ci',s:17,l:.6,r:70,spread:2.600});

/* ---------- kreslení ---------- */
const poly=(c,...a)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<a.length;i+=2)i?x.lineTo(a[i],a[i+1]):x.moveTo(a[0],a[1]);x.fill()};
const RW=4.4;
const cars=new Map();
function carPic(car,st,turbo){const s=Math.round(clamp(st,-1,1)*2)/2,k=[car.b,car.c,car.s,car.a,s].join();let c=cars.get(k);if(!c){c=document.createElement('canvas');const z=V.D*Math.min(1.500,V.W/330);c.width=190*z;c.height=210*z;const q=c.getContext('2d');q.scale(z,z);q.translate(95,180);drawCar(q,car,0,{steer:s});if(cars.size>60)cars.clear();cars.set(k,c)}return c}
function car(car1,X,Y,sc,o={}){const c=carPic(car1,o.st||0);x.save();x.translate(X,Y);x.scale(sc*(o.sx||1),sc*(o.sy||1));x.rotate((o.st||0)*.055+(o.rot||0));if(o.turbo){for(const s of[-1,1]){const l=34+Math.random()*26;x.fillStyle='#ff8f3c';x.beginPath();x.moveTo(s*28-11,-12);x.quadraticCurveTo(s*28,l*1.500,s*28+11,-12);x.fill();x.fillStyle='#fff3a0';x.beginPath();x.moveTo(s*28-6,-12);x.quadraticCurveTo(s*28,l*.85,s*28+6,-12);x.fill()}}x.globalAlpha=o.al??1;x.drawImage(c,-95,-180,190,210);x.restore();x.globalAlpha=1}
export function raceDraw(dt){
  const{W,H}=V,Q=R,th=Q.t2=TH[TRACKS[Q.k].k],t=Q.t||0,tz=Q.turbo>0?1:0;Q.fov=lerp(Q.fov??0,tz,Math.min(1,dt*5));
  const pxm=W*.158*(1-Q.fov*.1),f=pxm*ZP,ch=H*.44/(W*.158),hor=Math.round(H*.345);Q.px=pxm;Q.cam=lerp(Q.cam,Q.x*.72,Math.min(1,dt*8));
  screen();const g=x.createLinearGradient(0,0,0,hor+40);g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
  if(Q.shake>0&&!V.calm)x.translate(Math.round((Math.random()-.5)*12*Q.shake),Math.round((Math.random()-.5)*10*Q.shake));
  const py=hy(Q.z+ZP),pit=clamp((hy(Q.z+60)-hy(Q.z))*2.4,-50,50),par=-Q.ox*9;
  /* obloha */
  x.fillStyle=th.dark?'#ffe9b0':'#fffbe0';x.globalAlpha=.9;x.beginPath();x.arc(W*.72+par*.05,hor*.42,W*.085,0,TAU);x.fill();x.globalAlpha=1;
  if(th.rain||th.dark){for(let i=0;i<26;i++){x.fillStyle='#fff';x.globalAlpha=.3+.6*Math.abs(Math.sin(t*2+i));x.beginPath();x.arc((i*137.5+par*.1)%W<0?(i*137.5+par*.1)%W+W:(i*137.5+par*.1)%W,(i*71)%hor*.8,1.600,0,TAU);x.fill()}x.globalAlpha=1}
  else for(let i=0;i<5;i++){const X=((i*W*.42+par*.18+t*4)%(W*1.6)+W*1.6)%(W*1.6)-W*.3,Y=hor*(.18+.13*(i%3));x.fillStyle='#fff';x.globalAlpha=.85;x.beginPath();x.ellipse(X,Y,34,13,0,0,TAU);x.ellipse(X+20,Y-9,20,14,0,0,TAU);x.ellipse(X-17,Y-5,17,11,0,0,TAU);x.fill()}x.globalAlpha=1;
  for(let l=0;l<2;l++){x.fillStyle=th.hill[l];x.beginPath();x.moveTo(-20,H);const off=par*(l?.5:.28);for(let i=0;i<=24;i++){const X=i/24*(W+40)-20,u=(X-off)/W;x.lineTo(X,hor+pit*.5+16-(l?24:52)*(1+Math.sin(u*5+l*2)+.45*Math.sin(u*11+l)))}x.lineTo(W+20,H);x.fill()}
  /* silnice odpředu dozadu */
  const base=Math.floor(Q.z/SEG),fr=(Q.z%SEG)/SEG,pr=[];let dx=-(seg(Q.z).c*fr),X0=0,clip=H+30;
  const camY=py+ch;
  for(let n=0;n<=DRAW;n++){const i=base+n,sg=R.segs[Math.min(i,R.segs.length-1)],z=(n-fr)*SEG+ZP-ZP*.55,zz=Math.max(1.4,z),s=f/zz;pr.push({i,sg,z:zz,s,X:W/2+(X0-Q.cam*RW)*s,Y:Math.round((hor+(camY-sg.y)*s)*V.D)/V.D,o:X0,clip});X0+=dx;dx+=sg.c;pr[n].dx=dx}
  let mx=H+30;for(let n=0;n<DRAW;n++){const a=pr[n],b=pr[n+1];b.clip=mx;if(b.Y>=mx||b.Y>=a.Y)continue;const alt=Math.floor(a.i/3)%2,aw=a.s*RW,bw=b.s*RW,ay=Math.min(a.Y,mx);
    x.fillStyle=th.g[alt];x.fillRect(-20,b.Y,W+40,ay-b.Y);
    const far=clamp((n-34)/40,0,1);
    poly(th.m[alt],a.X-aw*1.12,ay,a.X+aw*1.12,ay,b.X+bw*1.12,b.Y,b.X-bw*1.12,b.Y);
    const rc=th.rain?['#ff8f9f','#ffb871','#ffe27a','#9fe8a8','#8fdcff','#c9a8ff'][Math.floor(a.i/3)%6]:th.r[alt];poly(rc,a.X-aw,ay,a.X+aw,ay,b.X+bw,b.Y,b.X-bw,b.Y);
    if(alt)for(const l of[-.32,.32])poly('#ffffffb0',a.X+aw*(l-.022),ay,a.X+aw*(l+.022),ay,b.X+bw*(l+.022),b.Y,b.X+bw*(l-.022),b.Y);
    if(a.i>=R.N&&a.i<R.N+2)for(let c=0;c<10;c++){x.fillStyle=(c+a.i)%2?'#fff':INK;const u=c/5-1;poly(x.fillStyle,a.X+aw*u,ay,a.X+aw*(u+.2),ay,b.X+bw*(u+.2),b.Y,b.X+bw*u,b.Y)}
    if(far>0){x.globalAlpha=far*.55;x.fillStyle=th.sky[1];x.fillRect(-20,b.Y,W+40,ay-b.Y);x.globalAlpha=1}
    mx=Math.min(mx,b.Y)}
  /* bod na trati → obrazovka */
  const at=(z,lx,up=0)=>{const d=z-Q.z,n=(d/SEG)+fr;if(n<0||n>=DRAW)return null;const a=pr[Math.floor(n)],b=pr[Math.floor(n)+1],u=n-Math.floor(n),s=1/lerp(1/a.s,1/b.s,u),cX=lerp(a.o,b.o,u);const yy=lerp(a.sg.y,b.sg.y,u);return{s,X:W/2+(cX+lx*RW-Q.cam*RW)*s,Y:hor+(camY-yy-up)*s,clip:b.clip}};
  const spr=(key,p,k,al=1)=>{const q=sprite(key),z=p.s*k,w2=q.w*z,h2=q.h*z,X=p.X-q.ox*z,Y=p.Y-q.oy*z;if(X>W||X+w2<0||h2<2)return;const vis=clamp((p.clip-Y)/h2,0,1);if(vis<=0)return;x.globalAlpha=al;x.drawImage(q.c,0,0,q.c.width,q.c.height*vis,X,Y,w2,h2*vis);x.globalAlpha=1};
  const D=[];for(let n=DRAW-1;n>=1;n--)for(const o of pr[n].sg.s)if(pr[n].i<R.segs.length)D.push([pr[n].i*SEG,()=>{const p=at(pr[n].i*SEG,o[1]);if(!p)return;const al=clamp((DRAW-n)/10,0,1);if(o[0]==='post'){if(p.Y>p.clip+2)return;const h=1.1*p.s;x.globalAlpha=al;x.fillStyle=INK;x.fillRect(p.X-.12*p.s,p.Y-h,.24*p.s,h);x.fillStyle='#fff';x.fillRect(p.X-.08*p.s,p.Y-h+.04*p.s,.16*p.s,h*.9);x.fillStyle='#ff6b6b';x.fillRect(p.X-.08*p.s,p.Y-h*.8,.16*p.s,h*.24);x.globalAlpha=1}else spr(o[0],p,SM[o[0]]||.036,al)}]);
  for(const o of Q.it){const d=o.z-Q.z;if(d<-3||d>DRAW*SEG-6)continue;if(o.got===1&&o.t!=='gate'&&o.t!=='hen'&&o.t!=='ramp'&&o.t!=='pad'&&o.t!=='mud')continue;D.push([o.z+(o.t==='mud'||o.t==='pad'||o.t==='ramp'?1.5:0),()=>{
    if(o.t==='f'){const p=at(o.z,o.x,(o.up||0)+.75+Math.sin(t*4+o.z)*.12);if(!p||p.Y>p.clip)return;spr('ic:'+th.f,p,.017)}
    else if(o.t==='hay'){const p=at(o.z,o.x);p&&spr('de:seno',p,.031)}
    else if(o.t==='hen'){let up=0,X=henX(o,t);if(o.got===1){if(!o.fly)return;up=(t-o.fly)*9;X+=(t-o.fly)*1.2;if(up>9)return}const p=at(o.z,X,up+Math.abs(Math.sin(t*11+o.p))*.2);p&&spr('fa:slepice:0',p,.021)}
    else if(o.t==='mud'){const p=at(o.z,o.x),q=at(o.z+3.4,o.x);if(!p||!q||p.Y>p.clip+3)return;const ry=Math.max(2,(p.Y-q.Y)*.6);x.fillStyle=th.slip?'#dff4ff':'#7a5240';x.beginPath();x.ellipse((p.X+q.X)/2,(p.Y+q.Y)/2,p.s*1.300,ry,0,0,TAU);x.fill();x.fillStyle='#ffffff55';x.beginPath();x.ellipse((p.X+q.X)/2-p.s*.3,(p.Y+q.Y)/2-ry*.3,p.s*.4,ry*.2,0,0,TAU);x.fill()}
    else if(o.t==='pad')for(let j=0;j<3;j++){const p=at(o.z+j*1.500,o.x),q=at(o.z+j*1.500+1.100,o.x);if(!p||!q||p.Y>p.clip+3)continue;x.fillStyle=Math.floor(t*9)%3===j?'#fff':'#ffd23f';x.beginPath();x.moveTo(p.X-p.s*1.250,p.Y);x.lineTo(p.X,p.Y-(p.Y-q.Y)*.75);x.lineTo(p.X+p.s*1.250,p.Y);x.lineTo(q.X+q.s*1.250,q.Y);x.lineTo(q.X,q.Y-(p.Y-q.Y)*.75);x.lineTo(q.X-q.s*1.250,q.Y);x.fill()}
    else if(o.t==='ramp'){const p=at(o.z-2,o.x),q=at(o.z+2,o.x,1.150),q0=at(o.z+2,o.x);if(!p||!q||p.Y>p.clip+3)return;const a=p.s*1.500,b=q.s*1.500;poly(INK,p.X-a-4,p.Y+3,p.X+a+4,p.Y+3,q.X+b+4,q.Y-4,q.X-b-4,q.Y-4);poly('#ff9f43',p.X-a,p.Y,p.X+a,p.Y,q.X+b,q.Y,q.X-b,q.Y);for(const u of[.25,.6]){const X=lerp(p.X,q.X,u),Y=lerp(p.Y,q.Y,u),w1=lerp(a,b,u);poly('#fff',X-w1*.6,Y,X,Y-(p.Y-q.Y)*.24,X+w1*.6,Y,X+w1*.6,Y-(p.Y-q.Y)*.1,X,Y-(p.Y-q.Y)*.34,X-w1*.6,Y-(p.Y-q.Y)*.1)}}
    else{const p=at(o.z,0);if(!p||p.Y>p.clip+p.s*6)return;const ok=Q['gb'+o.g],s=p.s,h=6.200*s,wd=RW*1.1*s;x.save();x.beginPath();x.rect(-20,-50,W+40,p.clip+50);x.clip();for(const[c,lw]of[[INK,.75],[ok?'#ffe27a':'#ff8fb1',.48]]){x.strokeStyle=c;x.lineWidth=lw*s;x.lineCap='round';x.beginPath();x.moveTo(p.X-wd,p.Y);x.lineTo(p.X-wd,p.Y-h*.6);x.bezierCurveTo(p.X-wd,p.Y-h*1.15,p.X-wd*.15,p.Y-h*1.150,p.X,p.Y-h*.82);x.bezierCurveTo(p.X+wd*.15,p.Y-h*1.15,p.X+wd,p.Y-h*1.150,p.X+wd,p.Y-h*.6);x.lineTo(p.X+wd,p.Y);x.stroke()}x.restore();const q={...p,Y:p.Y-h*.86};spr('ic:srdce',q,.03*(1+.1*Math.sin(t*6)))}
  }])}
  {const z=R.L;if(z-Q.z<DRAW*SEG-6&&z-Q.z>-2)D.push([z,()=>{const p=at(z,0);if(!p)return;const s=p.s,wd=RW*1.150*s,h=6*s;x.save();x.beginPath();x.rect(-20,-50,W+40,p.clip+50);x.clip();for(const q of[-1,1]){x.fillStyle=INK;x.fillRect(p.X+q*wd-.32*s,p.Y-h,.64*s,h);x.fillStyle='#fff';x.fillRect(p.X+q*wd-.2*s,p.Y-h,.4*s,h)}x.fillStyle=INK;x.fillRect(p.X-wd-.4*s,p.Y-h-.2*s,wd*2+.8*s,1.900*s);for(let i=0;i<14;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#fff':'#4a3558';x.fillRect(p.X-wd+i*wd/7,p.Y-h+j*.75*s,wd/7+.5,.75*s)}x.restore();if(s>5)text('CÍL',p.X,p.Y-h+.75*s,1.700*s,'#ffe27a')}])}
  const carAt=(z,lx,c,o)=>{const p=at(z,lx,o.h||0);if(!p||p.Y>p.clip+p.s*1.5)return;x.save();if(p.clip<H){x.beginPath();x.rect(-20,-50,W+40,p.clip+50);x.clip()}if(o.h>.05){const q=at(z,lx);x.fillStyle='#2b1b5250';x.beginPath();x.ellipse(q.X,q.Y,q.s*.95,q.s*.24,0,0,TAU);x.fill()}car(c,p.X,p.Y,p.s*.0158,o);x.restore();if(o.nm&&p.s>9){x.font=`700 ${clamp(p.s*.34,11,17)}px Rubik,sans-serif`;x.textAlign='center';x.textBaseline='middle';const w3=x.measureText(o.nm).width+14;x.fillStyle='#4a3558cc';x.beginPath();x.roundRect(p.X-w3/2,p.Y-p.s*3.5-11,w3,22,11);x.fill();x.fillStyle='#fff';x.fillText(o.nm,p.X,p.Y-p.s*3.5)}};
  for(const a of Q.ai){const z=aiZ(a,Math.max(0,t))+(t<0?0:0);D.push([z+3,()=>carAt(z+3,aiX(a,Math.max(0,t)),a.c,{st:clamp(Math.cos(t*.55+a.p)*.7,-1,1),sy:1+Math.sin(t*22+a.p)*.012})])}
  if(!Q.solo&&online()){const z=Q.mz;D.push([z+2,()=>carAt(z+2,Q.mx,mateCar(),{st:Q.mst,h:Q.mh,turbo:Q.mtb,al:Math.abs(z-Q.z)<3.500&&Math.abs(Q.mx-Q.x)<.34?.6:1,nm:mateName(),sy:1+Math.sin(t*22)*.012})])}
  D.push([Q.z+2,()=>{const p=at(Q.z+2,Q.x,Q.h);if(!p)return;if(Q.h>.05){const q=at(Q.z+2,Q.x);x.fillStyle='#2b1b5250';x.beginPath();x.ellipse(q.X,q.Y,q.s*.95,q.s*.24,0,0,TAU);x.fill()}const sq=Q.sq>0?Math.sin((.3-Q.sq)/.3*Math.PI)*.16:0,st=Q.turbo>0?.05:0;car({...P.car,a:P.an},p.X,p.Y,p.s*.0158,{st:Q.steer,turbo:Q.turbo>0,rot:Math.sin(Q.spin*9)*Q.spin*.3,sx:1+sq-st,sy:1-sq+st+Math.sin(t*24)*.01*(Q.v/38)})}]);
  D.push([Q.z-1,()=>{heartAt(Q.h1,at(Q.z+2,Q.x,Q.h));if(!Q.solo&&Q.h2&&Q.h2.t<1.1){const p=at(Q.mz+2,Q.mx,Q.mh);if(p)heartAt(Q.h2,p);else{x.globalAlpha=1;put(x,'ic:srdce',W-60,H*.27,.8+.1*Math.sin(t*14));x.globalAlpha=1}}}]);
  D.sort((a,b)=>b[0]-a[0]);for(const d of D)d[1]();
  if(th.dark){const g2=x.createRadialGradient(W/2,H*.62,W*.3,W/2,H*.6,H*.62);g2.addColorStop(0,'#2a1a5000');g2.addColorStop(1,'#2a1a5099');x.fillStyle=g2;x.fillRect(-20,-20,W+40,H+40)}
  if(Q.fov>.05||Q.slip>.4){const a=Math.max(Q.fov,Math.min(.5,Q.slip*.3));x.strokeStyle='#fff';x.lineCap='round';for(let i=0;i<20;i++){const an=i/20*TAU+(i*7%3),r1=W*(.5+((t*3.3+i*.37)%1)*.55),r2=r1+46*a+14;x.globalAlpha=a*.55;x.lineWidth=2.6;x.beginPath();x.moveTo(W/2+Math.cos(an)*r1,hor+90+Math.sin(an)*r1);x.lineTo(W/2+Math.cos(an)*r2,hor+90+Math.sin(an)*r2);x.stroke()}x.globalAlpha=1}
  if((SE.s==='winter'&&!th.rain&&TRACKS[Q.k].k!=='beach'&&TRACKS[Q.k].k!=='lava')||TRACKS[Q.k].k==='ice'){x.fillStyle='#fff';for(let i=0;i<30;i++){const u=((i*.618+(t+9)*(.35+Q.v*.004))%1),an=i*2.4;x.globalAlpha=u*.9;x.beginPath();x.arc(W/2+Math.cos(an)*W*u*.8,hor+Math.sin(an)*H*.55*u+u*60,1+u*4,0,TAU);x.fill()}x.globalAlpha=1}
  fx.draw(dt);screen();hud(t,dt)
}
function hud(t,dt){
  const{W,H}=V,Q=R,top=Math.max(12,V.safe||0);
  /* postup tratí */
  const bw=W-96,bx=48,by=top+24;x.fillStyle='#4a3558b0';x.beginPath();x.roundRect(bx-12,by-8,bw+24,16,8);x.fill();x.fillStyle='#fff';x.globalAlpha=.35;x.beginPath();x.roundRect(bx-6,by-3,bw+12,6,3);x.fill();x.globalAlpha=1;for(const o of Q.it)if(o.t==='gate'){put(x,'ic:srdce',bx+bw*o.z/Q.L,by,.2)}
  const pin=(z,an,c,big)=>{const X=bx+bw*clamp(z/Q.L,0,1);x.fillStyle=INK;x.beginPath();x.arc(X,by,big?17:14,0,TAU);x.fill();x.fillStyle=c;x.beginPath();x.arc(X,by,big?14.5:11.5,0,TAU);x.fill();x.save();x.translate(X,by+(big?20:16));x.scale(big?.24:.19,big?.24:.19);drawHead(x,an,{});x.restore()};
  for(const a of Q.ai)pin(aiZ(a,Math.max(0,t)),a.a,'#d9d4e6');if(!Q.solo&&online())pin(Q.mz,mateAn(),mateCar().c,1);pin(Q.z,P.an,P.car.c,1);
  /* turbo a ovoce */
  const th=TH[TRACKS[Q.k].k],yy=by+44;for(let i=0;i<5;i++){const X=W/2-72+i*36,on=Q.turbo>0||i<Q.fr;x.globalAlpha=on?1:.32;x.fillStyle=INK;x.beginPath();x.arc(X,yy,16,0,TAU);x.fill();x.fillStyle=Q.turbo>0?'#ffe27a':on?'#fff':'#ffffff60';x.beginPath();x.arc(X,yy,13,0,TAU);x.fill();put(x,'ic:'+th.f,X,yy,.36);x.globalAlpha=1}
  if(t>0&&!Q.fin&&!Q.solo){const tm=online()?(Q.z+Q.mz)/2:Q.z,pl=1+Q.ai.filter(a=>aiZ(a,t)>tm).length;if(pl!==Q.pl){Q.pl=pl;Q.plt=0}Q.plt=(Q.plt||0)+dt;const z=Q.plt<.25?1.3-Q.plt*1.2:1;text(pl+'.',34,yy+6,38*z,['#ffd23f','#e8e6f2','#e8a86a'][pl-1]);text('tým',34,yy+33,13,CREAM)}
  if(t<0){const c=Math.ceil(-t),u=1-(-t%1);if(c<=3){text(String(c),W/2,H*.4,120*(1.25-.25*back(Math.min(1,u*2.4))),['#7bd389','#ffd166','#ff6b6b'][c-1]);}text(TRACKS[Q.k].n,W/2,H*.24,30,CREAM);text('Táhni prstem doleva a doprava',W/2,H*.9,17,CREAM);if(c===1)text('Ťukni přesně na start!',W/2,H*.94,16,'#ffe27a')}
  if(Q.fin&&!Q.done&&!Q.solo&&online()&&!Q.mfin)text('Fandi parťákovi!',W/2,H*.3,28,'#ffe27a');
  if(Q.msg){Q.msg.t+=dt;const m=Q.msg,u=m.t;if(u>1.1)Q.msg=null;else text(m.s,W/2,H*.27-u*16,40*(u<.14?.5+u/.14*.62:1.12-Math.min(.12,(u-.14)*.8)),m.c,Math.min(1,(1.1-u)*4))}
}
