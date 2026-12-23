// Závod ve dvou: pohled zezadu, každý řídí své auto, parťákovo auto se jen přehrává, takže zpoždění nevadí.
import {TRACKS,TAU,rng} from './data.js';
import {put,sprite,drawCar,drawHead,withCtx,INK,SE,CREAM} from './art.js';
import {S,P,T,online,mp,live,mateCar,mateName,mateAn,together2} from './link.js';
import {hand} from './world.js';
import {V,x,clamp,lerp,ease,back,screen,text,FX} from './view.js';
import {snd,buzz,engine} from './audio.js';
import {makeSky,pan,grain,mix as mx3} from './obzor.js';
const SEG=4,ZP=7.5,DRAW=74;
const w=SE.s==='winter';
const TH={
  field:{sky:w?['#a9d6f0','#f3fbff']:['#6fcdf2','#e4f8ff'],hill:w?['#a9c9e0','#cfe3ea']:['#8fcf9f','#a6dd8c'],g:w?['#eaf4f5','#dceaee']:['#93dc77','#86d06b'],r:['#8d86a0','#857e98'],m:['#fff','#ff7a7a'],side:['nat:strom','nat:ker','de:seno','nat:strom','de:strasak','nat:kamen'],c:.7,h:.7,f:'mrkev'},
  beach:{sky:['#57c7ef','#fff3cf'],hill:['#4bb7d8','#6fd0e4'],g:['#ffe5a8','#fbdb97'],r:['#a39ab3','#9a91ab'],m:['#fff','#4cc9f0'],side:['nat:palma','de:slunecnik','nat:palma','de:hrad','nat:kamen','de:clun'],c:.95,h:.35,f:'jahody'},
  forest:{sky:['#7fc7b8','#e9f7d0'],hill:['#4f9a7a','#68b487'],g:w?['#e3f0ee','#d2e5e2']:['#6fbf63','#63b359'],r:['#8a7a78','#81716f'],m:['#fff1d6','#c98f5c'],side:['nat:borovice','nat:borovice','nat:strom','de:houby','nat:parez','nat:borovice'],c:1.15,h:.8,f:'jahody'},
  ice:{sky:['#8fb7f0','#eaf6ff'],hill:['#b4d3f2','#d5e9fb'],g:['#f4fbff','#e6f4fd'],r:['#b5d5ee','#a9cbe8'],m:['#fff','#5b7cfa'],side:['nat:smrkbily','nat:kra','de:snehulak','nat:smrkbily','de:iglu','nat:kra'],c:1,h:.6,f:'ryba',slip:1},
  mount:{sky:['#7aa5f2','#ffe3cf'],hill:['#8d8ac0','#a9a4d6'],g:w?['#eaf3f6','#d9e6ee']:['#9fd07f','#92c472'],r:['#94899f','#8b8096'],m:['#fff','#ffb347'],side:['nat:kamen','nat:borovice','nat:balvan','nat:ker','nat:borovice'],c:1.35,h:1.5,f:'med'},
  spooky:{sky:['#3a2a63','#d9705a'],hill:['#4a3568','#5f4478'],g:['#7a8a56','#6f7e4e'],r:['#5f5670','#574e68'],m:['#ffb347','#7a5a9a'],side:['nat:podzim','de:dynka:1','nat:podzim','de:strasak','nat:parez','de:dynka:1'],c:1.25,h:.8,f:'dyne',dark:1},
  lava:{sky:['#5a2a4f','#ff9a5a'],hill:['#6b3a55','#8a4a58'],g:['#7a5f72','#6f5567'],r:['#4f4358','#483c51'],m:['#ffd166','#ff5a3c'],side:['nat:sopka','nat:balvan','nat:kamen','nat:palma','de:totem','nat:balvan'],c:1.25,h:1.1,f:'kakao'},
  rainbow:{sky:['#6a5af0','#ffb8ec'],hill:['#9a86ff','#c4a4ff'],g:['#b7a2f8','#c6b3fb'],r:['#ff8fc7','#ffd166'],m:['#fff','#7bd389'],side:['nat:kvetstrom','de:srdce','nat:kvetstrom','de:balon','de:kvet1'],c:1.3,h:1.3,f:'hvezda',rain:1}
};
const SM={'nat:sopka':.13,'nat:strom':.047,'nat:palma':.05,'nat:borovice':.05,'nat:smrkbily':.05,'nat:podzim':.047,'nat:kvetstrom':.05,'de:balon':.06,'de:slunecnik':.042,'de:srdce':.045,'de:iglu':.045};
export const rs={on:false};
export const fx=new FX();
export function trackLen(){return 760}
function build(seed,k,one){
  const r=rng(seed*13+k*977+5),t=TH[TRACKS[k].k],segs=[];let y=0;
  const add=(n,c,dy)=>{for(let i=0;i<n;i++){const u=i/n,e=u<.25?ease(u*4):u>.75?ease((1-u)*4):1;segs.push({c:c*e,y:y+dy*ease(u),s:[]})}y+=dy};
  add(26,0,0);const dirs=[1,-1];while(segs.length<trackLen()){const n=26+Math.floor(r()*34),v=r();dirs.reverse();const c=(v<.16?0:(.034+r()*.05)*dirs[r()<.75?0:1])*t.c,dy=r()<.55?(r()-.5)*24*t.h:0;add(n,c,dy)}
  const N=trackLen();add(90,0,-y*.4);
  for(let i=6;i<segs.length;i++){if(r()<.36)segs[i].s.push([t.side[Math.floor(r()*t.side.length)],(r()<.5?-1:1)*(1.55+r()*r()*3.4)]);if(i%9===0)segs[i].s.push(['post',i%18?-1.16:1.16])}
  const it=[];let i=32;const lane=()=>[-.62,0,.62][Math.floor(r()*3)];let gate=0;const GF=one?.25:.2,GN=one?3:4;
  while(i<N-26){const v=r();if(i>N*.9){for(let j=0;j<3;j++){const l=lane();it.push({t:'pad',z:(i+j*13)*SEG,x:l});for(let q=0;q<4;q++)it.push({t:'f',z:(i+4+j*13+q*2.200)*SEG,x:lerp(l,lane()*.5,q/4)})}break}
    if(gate<GN&&i>N*(gate+1)*GF){it.push({t:'gate',z:i*SEG,x:0,g:gate++});i+=10;continue}
    if(v<.44){const a=lane(),b=r()<.5?a:lane(),n=4+Math.floor(r()*3);for(let j=0;j<n;j++)it.push({t:'f',z:(i+j*2.600)*SEG,x:lerp(a,b,j/(n-1))});i+=n*2.600+5}
    else if(v<.56){it.push({t:'hay',z:i*SEG,x:lane()});if(r()<.5)it.push({t:'hay',z:i*SEG,x:lane()});i+=9}
    else if(v<.66){it.push({t:'mud',z:i*SEG,x:lane()});i+=8}
    else if(v<.74){it.push({t:'hen',z:i*SEG,x:(r()-.5)*1.1,p:r()*6});i+=8}
    else if(v<.86){const l=lane();it.push({t:'pad',z:i*SEG,x:l});i+=8}
    else{const l=lane();it.push({t:'ramp',z:i*SEG,x:l});for(let j=0;j<4;j++)it.push({t:'f',z:(i+4+j*2.4)*SEG,x:l,up:1.9+Math.sin((j+.5)/4*Math.PI)*1.300});i+=19}
  }
  /* v jednom autě: mýval naskočí na střechu a balónky, které může spolujezdec sestřelit */
  if(one){for(const u of[.12,.37,.62,.86])it.push({t:'rac',z:N*u*SEG,x:0});for(let j=0;j<9;j++)it.push({t:'bal',z:(40+j*(N-70)/9+r()*30)*SEG,x:(r()<.5?-1:1)*(.5+r()*.8),p:r()*6})}
  for(let i=N-46;i<N+8;i+=3){segs[i].s=[[i%2?'fan':'flag',-1.45-(i%4)*.12],[i%2?'flag':'fan',1.45+(i%4)*.12]]}
  it.sort((a,b)=>a.z-b.z);it.forEach((o,i)=>o.i=i);return{segs,it,N,L:N*SEG,t}
}
let R=null;
export function startRace(ses,opts){
  const k=ses.arg?.k||0,one=!!ses.arg?.one&&!opts.solo,wx=[0,1,2].includes(ses.arg?.w)?ses.arg.w:0,tr=build(ses.seed,k,one),up=opts.up;/* soupeři zrychlují jen o třetinu toho, co vylepšení přidá vám */const vref=38*(1+.012*up.motor)*(1.045+.004*up.turbo),d=opts.diff||0;
  const first=(ses.seed&1)===(opts.host?1:0);
  R={...tr,k,one,wx,snowy:wx===1&&(SE.s==='winter'||TRACKS[k].k==='ice')&&!['beach','lava','rainbow'].includes(TRACKS[k].k),role:one&&!first?'c':'d',ph:0,sp:0,msp:0,ev:[],evn:0,evs:0,th:[],rac:null,tg:[],ammoT:0,apt:0,start:ses.start,solo:!!opts.solo,opts,z:0,x:online()&&!opts.solo?(opts.host?-.45:.45):0,tx:0,v:0,h:0,vh:0,y:0,fr:0,tot:0,turbo:0,mud:0,shake:0,steer:0,ti:0,off:0,fin:0,done:0,gates:{},hearts:0,slip:0,cam:0,msg:null,spin:0,go:0,sq:0,mz:0,mx:0,mv:0,mst:0,mtb:0,mfin:0,mfr:0,mh:0,ox:0,start0:0,
    ai:[{a:'vlk',c:{b:0,c:'#5b7cfa',s:3,a:'vlk'},T:tr.L/vref*(1.03+d)*(one?.9:1)*(wx===1?1.03:1),dl:[],p:1.3,x:-.75},{a:'jezevec',c:{b:1,c:'#ff9f43',s:5,a:'jezevec'},T:tr.L/vref*(1.075+d)*(one?.9:1)*(wx===1?1.03:1),dl:[],p:4.1,x:.75}]};
  if(one)R.x=0;R.tx=R.x;rs.on=true;rs.R=R;fx.a.length=0;last=0;live({r:null});drag=null
}
rs.honk=me=>{if(!R)return;R[me?'h1':'h2']={t:0};snd(me?'honk':'honk2');buzz(me?12:[15,30,15])};
const heartAt=(q,p)=>{if(!q||q.t>1.1||!p)return;const u=q.t,s=u<.15?u/.15*1.2:1+.12*Math.sin(u*14);x.globalAlpha=Math.min(1,(1.1-u)*4);put(x,'ic:srdce',p.X,p.Y-p.s*(3.4+u*.9),p.s*.015*s);x.globalAlpha=1};
const seg=z=>R.segs[clamp(Math.floor(z/SEG),0,R.segs.length-1)];
const hy=z=>{const i=clamp(z/SEG,0,R.segs.length-2),a=Math.floor(i);return lerp(R.segs[a].y,R.segs[a+1].y,i-a)};
const HIT=.95,held=(a,t)=>a.dl.reduce((s,h)=>s+clamp((t-h)/HIT,0,1)*HIT,0);
const aiZ=(a,t)=>{t-=a.dl.length?held(a,t):0;if(t<=0)return 0;const p=t/a.T;return R.L*(p+(a.a==='vlk'?.017:.006)*Math.sin(p*(a.a==='vlk'?21:11)+a.p)*Math.min(1,p*6)*(p<1?Math.min(1,(1-p)*8):0))-7*(1-Math.exp(-t*.9))*Math.max(0,1-p)};
const aiX=(a,t)=>clamp(a.x*Math.exp(-t*.3)+.45*Math.sin(t*.55+a.p)+.2*Math.sin(t*1.3+a.p*2),-.8,.8);
let drag=null,last=0;
export function rdown(id,sx,sy){if(R.one&&R.role==='c'&&!R.alone){crewTap(sx,sy);return}drag={id,sx,tx:R.tx};const t=(T()-R.start)/1000;if(t>-.35&&t<.35&&!R.go){R.go=1;R.boost=1}else if(t<-.35&&t>-2)R.early=1}
export function rmove(id,sx){if(drag&&drag.id===id){R.tx=clamp(R.tx+(sx-drag.sx)/(V.W*.27),-1.45,1.45);drag.sx=sx}}
export function rup(id){if(drag?.id===id)drag=null}
const msg=(s,c)=>{R.msg={s,c,t:0}};
/* ---------- jedno auto pro dva: spolujezdec hází mrkve ---------- */
const ammo=()=>Math.max(0,4+R.tot+R.mfr-R.sp-R.msp);
const TB=()=>[V.W-54,V.H-60-(V.sb||0),42];
const send=(...e)=>{R.ev.push([++R.evn,...e]);if(R.ev.length>5)R.ev.shift();last=0};
function crewTap(sx,sy){
  const t=R.t;if(t<0||R.fin)return;const[bx,by,br]=TB();
  if(Math.hypot(sx-bx,sy-by)<br+10){if(ammo()>=5){R.sp+=5;send('t');turbo(.3,'Turbo!')}else{snd('no');R.ammoT=1}return}
  if(R.rac&&!R.rac.off&&R.carS&&Math.abs(sx-R.carS[0])<95&&sy>R.carS[1]-210&&sy<R.carS[1]+30){R.rac.n--;R.rac.w=1;snd('shoo');buzz(14);fx.burst(sx,sy,6,['#9aa0b4','#fff'],{v:200});if(R.rac.n<=0){send('r',R.rac.i);racOff()}return}
  let b=null,bd=1e9;for(const q of R.tg){const d=Math.hypot(sx-q.X,sy-q.Y)-q.r;if(d<bd){bd=d;b=q}}
  if(!b||bd>46){fx.ring(sx,sy,'#fff',26);return}
  const c=b.k==='a'?2:1;if(ammo()<c){snd('no');R.ammoT=1;return}
  R.sp+=c;send(b.k,b.i,Math.round(t*100));toss(b.k,b.i,t);R.th[R.th.length-1].me=1
}
const toss=(k,i,at)=>{snd('throw');buzz(8);R.th.push({k,i,at,t:0})};
const racOff=()=>{if(R.rac&&!R.rac.off){R.rac.off=.001;snd('shoo');msg('Mýval je pryč!','#fff')}};
function land(q){
  if(q.k==='a'){const a=R.ai[q.i];if(!a)return;const h=q.at+.42,l=a.dl[a.dl.length-1]??-9;if(h-l<HIT+.5)return;a.dl.push(h);a.hit=R.t;snd('hit');buzz([15,25,15]);R.pop={i:q.i,t:0};msg(['Zásah!','Trefa!','Přímo do volantu!'][a.dl.length%3],'#ffe27a')}
  else{const o=R.it[q.i];if(!o||o.got)return;const s=R.tgs?.[q.i];o.got=1;if(q.k==='h'){snd('bump');if(s)fx.burst(s[0],s[1],20,['#f2c14e','#d99e2e','#ffe08a'],{v:320,s:12,k:'leaf'})}else{if(q.me)R.sp-=6;snd('pop',7);if(s)fx.burst(s[0],s[1],16,['#ff8fc7','#fff','#ffe27a'],{v:260,s:10});msg('+5 mrkví','#ffe27a')}}
}
function swap(){R.ph=1;R.role=R.role==='d'?'c':'d';snd('swap');buzz([30,40,30]);drag=null;R.tx=R.x;R.sw=1.8;R.ap=1.700;for(let i=0;i<8;i++)fx.icon(V.W/2,V.H*.6,'srdce',1,{r:180,v:240,s:.45})}
function turbo(d,l){R.turbo=Math.max(R.turbo,d);snd('turbo');buzz(30);R.shake=.6;if(l)msg(l,'#ffe27a')}
export function raceTick(dt){
  const t=(T()-R.start)/1000,c=Math.ceil(-t);R.t=t;if(t<0&&c<=3&&c!==R.cd){R.cd=c;snd('count')}if(t>=0&&!R.gone){R.gone=1;snd('go');msg('Jedeme!','#ffe27a')}
  const crew=R.one&&R.role==='c'&&!R.alone;
  if(R.one&&!R.alone&&t>1&&!R.fin){R.apt=together2()?0:R.apt+dt;if(R.apt>1.5){R.alone=1;R.role='d';R.tx=R.x;msg('Řídíš dál ty!','#ffe27a')}}
  if(R.boost&&t>.05&&!crew){R.boost=0;turbo(1.500,'Skvělý start!')}
  const up=R.opts.up,s=seg(R.z),vm=38*(1+.035*up.motor);let tgt=t>0?vm:0;const ms=mp().r,mateOn=!R.solo&&online()&&Array.isArray(ms),pairOn=mateOn&&!R.one;
  const pz=R.z;let offr=false;
  if(!crew){
  if(R.fin){tgt=t-R.fin<1.200?vm*.8:0}
  offr=Math.abs(R.x)>1.06&&R.h<=0;if(offr)tgt*=.55;if(R.mud>0){tgt*=.62;R.mud-=dt}if(R.turbo>0){R.turbo-=dt;tgt*=1.34}if(R.rac&&!R.rac.off)tgt*=.7;
  /* závětří a pomoc tomu, kdo je pozadu */
  let sl=false;if(t>1&&!R.fin){const cs=R.ai.map(a=>[aiZ(a,t),aiX(a,t),0]);if(pairOn)cs.push([R.mz,R.mx,1]);for(const q of cs){const d=q[0]-R.z;if(d>3&&d<17&&Math.abs(q[1]-R.x)<.36){sl=true;if(q[2])R.slm=1}}if(pairOn&&R.mz-R.z>14)tgt*=1+Math.min(.11,(R.mz-R.z)/900)}
  if(sl){tgt*=1.07;R.slip+=dt;if(R.slip>1.500){R.slip=-2;turbo(1.1,'Vítr v zádech!')}}else R.slip=Math.max(0,R.slip-dt*2);
  R.v+=clamp(tgt-R.v,-dt*34,dt*(R.v<20?26:15));R.v=Math.max(0,R.v);
  if(t>0)R.z+=R.v*dt;
  if(R.ap>0){R.ap-=dt;R.mud=0;const n=R.it.find(o=>!o.got&&o.t==='f'&&o.z>R.z+8&&o.z<R.z+50);R.tx+=((n?n.x:0)-R.tx)*Math.min(1,dt*4)}
  const cu=s.c;R.tx=clamp(R.tx-cu*R.v*(R.wx===1?.162:.135)*dt*(R.fin?0:1),-1.45,1.45);if(R.fin)R.tx*=1-dt;const k=R.t?TH[TRACKS[R.k].k].slip?R.wx===1?4.2:5:R.wx===1?5.5:9:9;const ox=R.x;R.x+=(R.tx-R.x)*Math.min(1,dt*k);R.steer=lerp(R.steer,clamp((R.x-ox)/dt*.32+cu*7,-1,1),Math.min(1,dt*9));
  R.spin=Math.max(0,R.spin-dt*1.5);R.ox+=cu*R.v*dt;
  if(R.h>0||R.vh){R.vh-=dt*17;R.h+=R.vh*dt;if(R.h<=0){R.h=0;R.vh=0;R.sq=.3;snd('land');buzz(15);R.shake=.5;dust(12)}}
  }else follow(ms,mateOn,dt,t);
  if(R.sq>0)R.sq-=dt;
  if(R.shake>0)R.shake-=dt*1.7;
  if(offr&&R.v>12&&Math.random()<.5)dust(1,TH[TRACKS[R.k].k].g[1]);
  for(const o of R.it){if(o.got||o.z<pz-1||o.t==='bal')continue;if(o.z>R.z+1.5)break;const hx=o.t==='hen'?henX(o,t):o.x,d=Math.abs(hx-R.x);
    if(o.z>R.z+(o.t==='f'?1:0))continue;
    if(o.t==='f'){if(d<(R.opts.pet?.46:.36)&&Math.abs((o.up||0)-R.h)<1.500){o.got=1;if(!crew){R.tot++;R.fr++}snd('fruit',R.one?1+R.tot%5:R.fr);buzz(6);fx.burst(V.W/2+(R.x-R.cam)*R.px*4.4,V.H*.66,6,['#ffe27a','#fff','#ff8fa3'],{v:190,s:9});if(R.one&&!R.alone)R.fr=0;if(R.fr>=5){R.fr=0;turbo(2.200+.35*up.turbo,'Turbo!')}}else o.got=o.z<R.z-1?2:0}
    else if(o.t==='rac'){o.got=1;if(R.one&&!R.alone&&!R.fin){R.rac={i:o.i,n:4,t:0,w:0};snd('no');buzz(40);msg(crew?'Mýval! Ťukej na něj!':'Mýval na střeše!','#ffb3a0')}}
    else if(o.t==='gate'&&R.one){o.got=1;R['gb'+o.g]=1;R.hearts++;snd('heart');if(o.g===1&&!R.alone){if(!crew)swap()}else if(!crew)turbo(1.300,'Srdíčková brána!')}
    else if(o.t==='gate'){o.got=1;R.gates[o.g]=T();R.lg=[o.g,Math.round(T())]}
    else if(R.h>.5)o.got=1;
    else if(o.t==='hay'&&R.ap>0)o.got=1;
    else if(o.t==='hay'&&d<.34){o.got=1;if(!crew)R.v*=.52;R.shake=1;snd('bump');buzz(45);fx.burst(V.W/2,V.H*.74,22,['#f2c14e','#d99e2e','#ffe08a'],{v:360,s:13,k:'leaf'})}
    else if(o.t==='mud'&&d<.38){o.got=1;if(!crew)R.mud=.8;R.spin=1;snd('splash');buzz(30);fx.burst(V.W/2,V.H*.76,16,['#8a5a3c','#a9744f'],{up:1,v:300,s:12,k:'ci'})}
    else if(o.t==='hen'&&d<.3){o.got=1;o.fly=t;if(!crew)R.v*=.8;snd('hen');buzz(20);fx.burst(V.W/2,V.H*.7,14,['#fff','#ffe9cf'],{v:220,g:120,k:'leaf',s:14});msg('Kokodák!','#fff')}
    else if(o.t==='pad'&&d<.36){o.got=1;if(!crew)turbo(1.300)}
    else if(o.t==='ramp'&&d<.4){o.got=1;if(!crew){R.vh=8.600;R.h=.01}snd('jump');buzz(20)}
    else o.got=o.z<R.z-1?2:0}
  for(const a of R.ai){const d=aiZ(a,t)-R.z;if(t>1&&d>-2&&d<2.4&&Math.abs(aiX(a,t)-R.x)<.34&&R.h<.4&&!R.fin&&!crew&&t>(a.bt||0)){a.bt=t+1;R.tx=clamp(R.tx+(R.x>aiX(a,t)?.35:-.35),-1.3,1.3);R.v*=.9;snd('bump');buzz(25);R.shake=.5}}
  if(!R.fin&&!crew&&R.z>=R.L){R.fin=t;snd('win');buzz([40,40,80]);msg('Cíl!','#ffe27a')}
  /* hody, mýval na střeše a zprávy spolujezdce */
  if(R.one){if(mateOn){R.mfr=Math.max(R.mfr,ms[7]|0);R.msp=Number.isFinite(ms[12])?ms[12]:R.msp;if(Array.isArray(ms[13]))for(const e of ms[13])if(Array.isArray(e)&&e[0]>R.evs){R.evs=e[0];if(e[1]==='t'){if(!crew)turbo(2.100+.35*up.turbo,'Turbo!')}else if(e[1]==='r'){if(R.rac?.i===e[2])racOff()}else if('ahb'.includes(e[1])&&Number.isInteger(e[2])&&Number.isFinite(e[3]))toss(e[1],e[2],e[3]/100)}
      if(!R.ph&&ms[11]===1&&R.role==='c'){R.v=R.v||30;swap()}if(ms[6]>0)R.mfin=ms[6]/1000;if(crew&&R.mfin&&!R.fin){R.fin=R.mfin;snd('win');buzz([40,40,80]);msg('Cíl!','#ffe27a')}}
    for(let i=R.th.length;i--;){const q=R.th[i];q.t+=dt/.42;if(q.t>=1){R.th.splice(i,1);land(q)}}
    if(R.rac){R.rac.t+=dt;R.rac.w=Math.max(0,R.rac.w-dt*4);if(R.rac.off){R.rac.off+=dt;if(R.rac.off>.8)R.rac=null}else if(R.rac.t>6)racOff()}R.mz=R.z;R.ammoT=Math.max(0,R.ammoT-dt*2)}
  if(R.sw>0)R.sw-=dt;for(const a of R.ai)if(a.hit&&t-a.hit>1.2)a.hit=0;
  if(pairOn){const[z,mx,v,mt,st,tb,fin,fr,lg,lt,h]=ms;if([z,mx,v,mt].every(Number.isFinite)&&Math.abs(T()-mt)<6000){const pr=z+v*clamp((T()-mt)/1000,-.2,.9);R.mz+=clamp(pr-R.mz,-60,60)*Math.min(1,dt*6)+v*dt*(1-Math.min(1,dt*6));R.mx=lerp(R.mx,clamp(mx,-1.5,1.5),Math.min(1,dt*7));R.mst=lerp(R.mst,st||0,Math.min(1,dt*7));R.mtb=tb;R.mfr=fr|0;R.mh=lerp(R.mh,h||0,Math.min(1,dt*10));if(fin>0)R.mfin=fin/1000}
    if(Number.isInteger(lg)&&R.gates[lg]&&!R['gb'+lg]&&Number.isFinite(lt)){R['gb'+lg]=1;if(Math.abs(lt-R.gates[lg])<3200){R.hearts++;turbo(1.800,'Spolu bránou!');snd('heart');for(let i=0;i<8;i++)fx.icon(V.W/2,V.H*.6,'srdce',1,{r:180,v:260,s:.5})}}}
  const hk=mp().hk;if(Number.isFinite(hk)&&hk!==R.hk){R.hk=hk;if(Math.abs(T()-hk)<4000)rs.honk(0)}for(const q of[R.h1,R.h2])if(q)q.t+=dt;
  engine(Math.max(0,R.v),R.turbo>0);
  if(T()-last>95){last=T();live({r:[Math.round(R.z*10)/10,Math.round(R.x*100)/100,Math.round(R.v*10)/10,Math.round(T()),Math.round(R.steer*10)/10,R.turbo>0?1:0,R.fin?Math.round(R.fin*1000):0,R.tot,R.lg?.[0]??null,R.lg?.[1]??null,Math.round(R.h*10)/10,R.ph,R.sp,R.ev]})}
  /* konec */
  if(R.fin&&!R.done){const lim=8,other=!R.solo&&together2();if(!other||R.mfin||t-R.fin>lim+4||(R.L-R.mz>0&&t-R.fin>lim)){if(t-R.fin>1.8){R.done=1;const a=R.fin,b=other?(R.mfin||R.fin+lim):R.fin,mn=Math.min(a,b),tm=(mn+Math.min(Math.max(a,b),mn+5))/2;const place=1+R.ai.filter(q=>q.T+q.dl.length*HIT<tm).length;R.opts.done({place,fruits:R.tot,mate:R.mfr,hearts:R.hearts,tm,k:R.k,w:R.wx,one:R.one?1:0,gap:R.ai[0].T-tm})}}}
}
/* spolujezdec vidí auto tam, kde ho má řidič */
function follow(ms,on,dt,t){
  if(on&&ms[11]===R.ph&&[ms[0],ms[1],ms[2],ms[3]].every(Number.isFinite)&&Math.abs(T()-ms[3])<6000){const v=ms[2],pr=ms[0]+(t>0?v:0)*clamp((T()-ms[3])/1000,-.2,.9);R.v=v;R.z+=clamp(pr-R.z,-60,60)*Math.min(1,dt*6)+(t>0?v:0)*dt*(1-Math.min(1,dt*6));R.x=lerp(R.x,clamp(ms[1],-1.5,1.5),Math.min(1,dt*9));R.steer=lerp(R.steer,ms[4]||0,Math.min(1,dt*7));R.turbo=ms[5]?.2:0;const h=ms[10]||0;if(R.h>.3&&h<=.05){R.sq=.3;snd('land');dust(8)}R.h=lerp(R.h,h,Math.min(1,dt*12))}
  else if(t>0)R.z+=R.v*dt;
  R.tx=R.x;R.ox+=seg(R.z).c*R.v*dt
}
const henX=(o,t)=>clamp(o.x+Math.sin(t*1.7+o.p)*.4,-.9,.9);
const dust=(n,c='#fff')=>fx.burst(V.W/2+(R.x-R.cam)*(R.px||50)*4.4,V.H*.8,n,[c,'#ffffffb0'],{up:1,v:170,g:60,k:'ci',s:17,l:.6,r:70,spread:2.600});

/* ---------- kreslení ---------- */
const poly=(c,...a)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<a.length;i+=2)i?x.lineTo(a[i],a[i+1]):x.moveTo(a[0],a[1]);x.fill()};
const RW=4.4;
const cars=new Map();
/* moje auto; v jednom autě sedí vpředu ten, kdo zrovna řídí */
const myCar=()=>{if(!R.one)return{...P.car,a:P.an,p:R.opts.pet};const own=R.opts.host?P.car:mateCar(),me=R.role==='d'||R.alone;return{b:own.b,c:own.c,s:own.s,a:me?P.an:mateAn(),a2:R.alone&&!online()?null:me?mateAn():P.an,p:R.opts.pet||R.opts.petM}};
function racoon(p){const q=R.rac,s=p.s*.0125,f=q.off||0,X=p.X+(f?f*170:Math.sin(q.t*9)*3),Y=p.Y-p.s*2.500-(f?Math.sin(Math.min(1,f*1.4)*Math.PI)*90-f*60:Math.min(1,q.t*5)<1?(1-Math.min(1,q.t*5))*-120:0);x.save();x.translate(X,Y);x.rotate(f*9+Math.sin(q.w*12)*.2*q.w);x.scale(s*(1+q.w*.12),s*(1-q.w*.12));x.translate(0,88);drawHead(x,'myval',{});x.restore();if(!f&&R.role==='c'&&!R.alone)hand(X+20,Y+10+Math.abs(Math.sin(R.t*9))*10,.62)}
function carPic(car,st,turbo){const s=Math.round(clamp(st,-1,1)*2)/2,k=[car.b,car.c,car.s,car.a,car.a2,car.p,s].join();let c=cars.get(k);if(!c){c=document.createElement('canvas');const z=V.D*Math.min(1.500,V.W/330);c.width=190*z;c.height=210*z;const q=c.getContext('2d');q.scale(z,z);q.translate(95,180);drawCar(q,car,0,{steer:s});if(cars.size>60)cars.clear();cars.set(k,c)}return c}
function car(car1,X,Y,sc,o={}){const c=carPic(car1,o.st||0);x.save();x.translate(X,Y);x.scale(sc*(o.sx||1),sc*(o.sy||1));x.rotate((o.st||0)*.055+(o.rot||0));if(o.turbo){for(const s of[-1,1]){const l=34+Math.random()*26;x.fillStyle='#ff8f3c';x.beginPath();x.moveTo(s*28-11,-12);x.quadraticCurveTo(s*28,l*1.500,s*28+11,-12);x.fill();x.fillStyle='#fff3a0';x.beginPath();x.moveTo(s*28-6,-12);x.quadraticCurveTo(s*28,l*.85,s*28+6,-12);x.fill()}}x.globalAlpha=o.al??1;x.drawImage(c,-95,-180,190,210);x.restore();x.globalAlpha=1}
/* počasí přebarví trať */
const mix=(a,b,u)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),u)).toString(16).padStart(2,'0')).join('');
const full=c=>c.length===4?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c;
function look(){if(R.look)return R.look;const b=TH[TRACKS[R.k].k];if(!R.wx)return R.look=b;const m=(a,c,u)=>a.map(q=>mix(full(q),c,u));
  if(R.wx===2)return R.look={...b,sky:['#141a4e','#4d4596'],hill:['#242b66','#30377a'],g:m(b.g,'#2b3a78',.3),r:m(b.r,'#2a2f66',.25),night:1,dark:0};
  if(R.snowy)return R.look={...b,sky:['#93abc4','#e9f1f8'],hill:m(b.hill,'#dfe9f2',.6),g:m(b.g,'#ffffff',.45),r:m(b.r,'#cfdcea',.35)};
  return R.look={...b,sky:['#6d86a4','#c2d0dc'],hill:m(b.hill,'#7d90a8',.5),g:m(b.g,'#4f7a80',.22),r:m(b.r,'#4a5575',.38),wet:1}}
export function raceDraw(dt){
  const{W,H}=V,Q=R,th=Q.t2=look(),t=Q.t||0,tz=Q.turbo>0?1:0;Q.fov=lerp(Q.fov??0,tz,Math.min(1,dt*5));
  const rcs=Q.rcs||=[0,1].map(i=>Array.from({length:DRAW+2},(_,n)=>mx3(th.r[i],th.sky[1],Math.min(.5,Math.max(0,n-10)/110)))),gcs=Q.gcs||=[0,1].map(i=>Array.from({length:DRAW+2},(_,n)=>mx3(th.g[i],th.sky[1],Math.min(.45,Math.max(0,n-16)/120)))),tuf=Q.tuf||=[mx3(th.g[1],'#2b5a4a',th.night?.2:.22),mx3(th.g[0],'#ffffff',.5)];
  const pxm=W*.158*(1-Q.fov*.1),f=pxm*ZP,ch=H*.44/(W*.158),hor=Math.round(H*.345);Q.px=pxm;Q.cam=lerp(Q.cam,Q.x*.72,Math.min(1,dt*8));
  screen();const g=x.createLinearGradient(0,0,0,hor+40);g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
  if(Q.shake>0&&!V.calm)x.translate(Math.round((Math.random()-.5)*12*Q.shake),Math.round((Math.random()-.5)*10*Q.shake));
  const py=hy(Q.z+ZP),pit=clamp((hy(Q.z+60)-hy(Q.z))*2.4,-50,50),par=-Q.ox*9;
  /* obloha */
  if(!th.wet&&!Q.snowy){if(th.night){const g3=x.createRadialGradient(W*.72+par*.05,hor*.42,0,W*.72+par*.05,hor*.42,W*.3);g3.addColorStop(0,'#fff3c060');g3.addColorStop(1,'#fff3c000');x.fillStyle=g3;x.fillRect(0,0,W,hor)}
  else{const g3=x.createRadialGradient(W*.72+par*.05,hor*.42,0,W*.72+par*.05,hor*.42,W*.5);g3.addColorStop(0,th.dark?'#ffb87a88':'#fffbe0b0');g3.addColorStop(.3,th.dark?'#ffb87a40':'#fffbe048');g3.addColorStop(1,'#fffbe000');x.fillStyle=g3;x.fillRect(0,0,W,hor+20)}
  x.fillStyle=th.dark||th.night?'#fff0c0':'#fffbe0';x.globalAlpha=.95;x.beginPath();x.arc(W*.72+par*.05,hor*.42,W*.085,0,TAU);x.fill();if(th.night){x.fillStyle='#e6d49a';for(const[a,b,c]of[[-.02,-.02,.018],[.025,.015,.013],[-.01,.035,.01]]){x.beginPath();x.arc(W*(.72+a)+par*.05,hor*.42+b*W,c*W,0,TAU);x.fill()}}x.globalAlpha=1}
  if(th.rain||th.dark||th.night){for(let i=0;i<26;i++){x.fillStyle='#fff';x.globalAlpha=.3+.6*Math.abs(Math.sin(t*2+i));x.beginPath();x.arc((i*137.5+par*.1)%W<0?(i*137.5+par*.1)%W+W:(i*137.5+par*.1)%W,(i*71)%hor*.8,1.600,0,TAU);x.fill()}x.globalAlpha=1}
  else for(let i=0;i<5;i++){const X=((i*W*.42+par*.18+t*4)%(W*1.6)+W*1.6)%(W*1.6)-W*.3,Y=hor*(.18+.13*(i%3));for(const[c,d,k]of[[th.wet?'#7389a3':mx3(th.sky[0],'#ffffff',.55),4,1],[th.wet?'#97aabf':'#fff',0,.96]]){x.fillStyle=c;x.globalAlpha=.92;const z=(1+(i%3)*.28)*k;x.beginPath();for(const[a,b,e,f]of[[0,0,40,12],[21,-9,20,15],[-6,-13,17,14],[-23,-5,16,10]]){x.moveTo(X+(a+e)*z,Y+b*z+d);x.ellipse(X+a*z,Y+b*z+d,e*z,f*z,0,0,TAU)}x.fill()}}x.globalAlpha=1;
  const sk=Q.skyW===W&&Q.sky||(Q.skyW=W,Q.sky=makeSky(TRACKS[Q.k].k,th,W,hor,Math.min(V.D,1.5),Q.k*31+3,SE.s==='winter'||Q.snowy));
  pan(x,sk.far,par*.22,W,pit*.35);pan(x,sk.near,par*.6,W,pit*.5);x.fillStyle=th.g[1];x.fillRect(-20,hor+pit*.5+24,W+40,H);
  /* silnice odpředu dozadu */
  const base=Math.floor(Q.z/SEG),fr=(Q.z%SEG)/SEG,pr=[];let dx=-(seg(Q.z).c*fr),X0=0,clip=H+30;
  const camY=py+ch;
  for(let n=0;n<=DRAW;n++){const i=base+n,sg=R.segs[Math.min(i,R.segs.length-1)],z=(n-fr)*SEG+ZP-ZP*.55,zz=Math.max(1.4,z),s=f/zz;pr.push({i,sg,z:zz,s,X:W/2+(X0-Q.cam*RW)*s,Y:Math.round((hor+(camY-sg.y)*s)*V.D)/V.D,o:X0,clip});X0+=dx;dx+=sg.c;pr[n].dx=dx}
  let mx=H+30;for(let n=0;n<DRAW;n++){const a=pr[n],b=pr[n+1];b.clip=mx;if(b.Y>=mx||b.Y>=a.Y)continue;const alt=Math.floor(a.i/3)%2,aw=a.s*RW,bw=b.s*RW,ay=Math.min(a.Y,mx);
    x.fillStyle=gcs[alt][n];x.fillRect(-20,b.Y,W+40,ay-b.Y);
    if(n<40&&ay-b.Y>1)for(let q=0;q<3;q++){const h=Math.abs(Math.sin(a.i*12.9898+q*78.233)*43758.5)%1,sd=q%2?1:-1,X=a.X+sd*aw*(1.35+h*4.2);if(X<-20||X>W+20)continue;const z=a.s*(.1+h*.16);x.fillStyle=tuf[(a.i+q)%3?1:0];x.beginPath();if((a.i+q)%3)x.ellipse(X,ay-z*.2,z*2.6,z*.55,0,0,TAU);else{x.moveTo(X-z*1.1,ay);x.lineTo(X-z*.7,ay-z*1.700);x.lineTo(X-z*.2,ay-z*.4);x.lineTo(X+z*.1,ay-z*2.1);x.lineTo(X+z*.4,ay-z*.4);x.lineTo(X+z,ay-z*1.500);x.lineTo(X+z*1.1,ay)}x.fill()}
    const far=clamp((n-34)/40,0,1);
    poly(th.m[alt],a.X-aw*1.12,ay,a.X+aw*1.12,ay,b.X+bw*1.12,b.Y,b.X-bw*1.12,b.Y);
    const rc=th.rain?['#ff8f9f','#ffb871','#ffe27a','#9fe8a8','#8fdcff','#c9a8ff'][Math.floor(a.i/3)%6]:rcs[alt][n];poly(rc,a.X-aw,ay,a.X+aw,ay,b.X+bw,b.Y,b.X-bw,b.Y);
    if(th.wet&&a.i%4===0){x.globalAlpha=.22;poly('#dcebff',a.X+aw*(.1+.5*Math.sin(a.i)),ay,a.X+aw*(.34+.5*Math.sin(a.i)),ay,b.X+bw*(.3+.5*Math.sin(a.i)),b.Y,b.X+bw*(.14+.5*Math.sin(a.i)),b.Y);x.globalAlpha=1}
    if(n<46){for(const l of[-.5,.5])poly('#2b1b520d',a.X+aw*(l-.13),ay,a.X+aw*(l+.13),ay,b.X+bw*(l+.13),b.Y,b.X+bw*(l-.13),b.Y);for(const l of[-.95,.95])poly('#ffffff66',a.X+aw*(l-.012),ay,a.X+aw*(l+.012),ay,b.X+bw*(l+.012),b.Y,b.X+bw*(l-.012),b.Y);const h=Math.abs(Math.sin(a.i*91.7)*43758.5)%1;if(h<.3&&n<26&&!th.rain){x.fillStyle=h<.15?'#ffffff1c':'#2b1b521c';x.beginPath();x.ellipse(a.X+aw*(h*5.5-.8),(ay+b.Y)/2,aw*(.05+h*.3),Math.max(1,(ay-b.Y)*.3),0,0,TAU);x.fill()}}
    if(alt)for(const l of[-.32,.32])poly('#ffffffb0',a.X+aw*(l-.022),ay,a.X+aw*(l+.022),ay,b.X+bw*(l+.022),b.Y,b.X+bw*(l-.022),b.Y);
    if(a.i>=R.N&&a.i<R.N+2)for(let c=0;c<10;c++){x.fillStyle=(c+a.i)%2?'#fff':INK;const u=c/5-1;poly(x.fillStyle,a.X+aw*u,ay,a.X+aw*(u+.2),ay,b.X+bw*(u+.2),b.Y,b.X+bw*u,b.Y)}
    if(far>0){x.globalAlpha=far*.4;x.fillStyle=th.sky[1];x.fillRect(-20,b.Y,W+40,ay-b.Y);x.globalAlpha=1}
    mx=Math.min(mx,b.Y)}
  /* bod na trati → obrazovka */
  const at=(z,lx,up=0)=>{const d=z-Q.z,n=(d/SEG)+fr;if(n<0||n>=DRAW)return null;const a=pr[Math.floor(n)],b=pr[Math.floor(n)+1],u=n-Math.floor(n),s=1/lerp(1/a.s,1/b.s,u),cX=lerp(a.o,b.o,u);const yy=lerp(a.sg.y,b.sg.y,u);return{s,X:W/2+(cX+lx*RW-Q.cam*RW)*s,Y:hor+(camY-yy-up)*s,clip:b.clip}};
  const spr=(key,p,k,al=1)=>{const q=sprite(key),z=p.s*k,w2=q.w*z,h2=q.h*z,X=p.X-q.ox*z,Y=p.Y-q.oy*z;if(X>W||X+w2<0||h2<2)return;const vis=clamp((p.clip-Y)/h2,0,1);if(vis<=0)return;x.globalAlpha=al;x.drawImage(q.c,0,0,q.c.width,q.c.height*vis,X,Y,w2,h2*vis);x.globalAlpha=1};
  const D=[];for(let n=DRAW-1;n>=1;n--)for(const o of pr[n].sg.s)if(pr[n].i<R.segs.length)D.push([pr[n].i*SEG,()=>{const p=at(pr[n].i*SEG,o[1]);if(!p)return;const al=clamp((DRAW-n)/10,0,1);if(o[0]==='post'){if(p.Y>p.clip+2)return;const h=1.1*p.s;x.globalAlpha=al;x.fillStyle=INK;x.fillRect(p.X-.12*p.s,p.Y-h,.24*p.s,h);x.fillStyle='#fff';x.fillRect(p.X-.08*p.s,p.Y-h+.04*p.s,.16*p.s,h*.9);x.fillStyle='#ff6b6b';x.fillRect(p.X-.08*p.s,p.Y-h*.8,.16*p.s,h*.24);x.globalAlpha=1}else if(o[0]==='fan'){const j=Math.abs(Math.sin(t*7+pr[n].i*1.7))*.5,A=['prase','mys','sova','jezek'];spr(`cr:${A[pr[n].i%4]}:-:0:1`,{...p,Y:p.Y-j*p.s},.021,al)}else if(o[0]==='flag'){const h=3.2*p.s,c=['#ff6b6b','#ffd166','#4cc9f0','#7bd389'][pr[n].i%4];if(p.Y>p.clip+2)return;x.globalAlpha=al;x.fillStyle=INK;x.fillRect(p.X-.08*p.s,p.Y-h,.16*p.s,h);const w1=1.500*p.s,sw=Math.sin(t*9+pr[n].i)*.22*p.s,d=o[1]<0?-1:1;x.beginPath();x.moveTo(p.X,p.Y-h);x.lineTo(p.X+d*w1,p.Y-h+.45*p.s+sw);x.lineTo(p.X,p.Y-h+.95*p.s);x.closePath();x.lineWidth=.16*p.s;x.lineJoin='round';x.strokeStyle=INK;x.stroke();x.fillStyle=c;x.fill();x.globalAlpha=1}else spr(o[0],p,SM[o[0]]||.036,al)}]);
  Q.tg=[];Q.tgs={};const crew=Q.one&&Q.role==='c'&&!Q.alone;
  for(const o of Q.it){const d=o.z-Q.z;if(d<-3||d>DRAW*SEG-6||o.t==='rac')continue;if(o.got===1&&o.t!=='gate'&&o.t!=='hen'&&o.t!=='ramp'&&o.t!=='pad'&&o.t!=='mud')continue;D.push([o.z+(o.t==='mud'||o.t==='pad'||o.t==='ramp'?1.5:0),()=>{
    if(o.t==='f'){const p=at(o.z,o.x,(o.up||0)+.75+Math.sin(t*4+o.z)*.12);if(!p||p.Y>p.clip)return;spr('ic:'+th.f,p,.017)}
    else if(o.t==='hay'){const p=at(o.z,o.x);if(!p)return;spr('de:seno',p,.031);if(crew&&d>5&&d<62&&p.Y<p.clip+4)aim('h',o.i,p.X,p.Y-p.s*.8,Math.max(20,p.s*1.2))}
    else if(o.t==='bal'){const p=at(o.z,o.x,3.4+Math.sin(t*2+o.p)*.4);if(!p||p.Y>p.clip)return;balloon(p,o.p);if(crew&&d>5&&d<70)aim('b',o.i,p.X,p.Y,Math.max(18,p.s*1))}
    else if(o.t==='hen'){let up=0,X=henX(o,t);if(o.got===1){if(!o.fly)return;up=(t-o.fly)*9;X+=(t-o.fly)*1.2;if(up>9)return}const p=at(o.z,X,up+Math.abs(Math.sin(t*11+o.p))*.2);p&&spr('fa:slepice:0',p,.021)}
    else if(o.t==='mud'){const p=at(o.z,o.x),q=at(o.z+3.4,o.x);if(!p||!q||p.Y>p.clip+3)return;const ry=Math.max(2,(p.Y-q.Y)*.6);x.fillStyle=th.slip||Q.snowy?'#dff4ff':th.wet?'#6f9fce':'#7a5240';x.beginPath();x.ellipse((p.X+q.X)/2,(p.Y+q.Y)/2,p.s*1.300,ry,0,0,TAU);x.fill();x.fillStyle='#ffffff55';x.beginPath();x.ellipse((p.X+q.X)/2-p.s*.3,(p.Y+q.Y)/2-ry*.3,p.s*.4,ry*.2,0,0,TAU);x.fill()}
    else if(o.t==='pad')for(let j=0;j<3;j++){const p=at(o.z+j*1.500,o.x),q=at(o.z+j*1.500+1.100,o.x);if(!p||!q||p.Y>p.clip+3)continue;x.fillStyle=Math.floor(t*9)%3===j?'#fff':'#ffd23f';x.beginPath();x.moveTo(p.X-p.s*1.250,p.Y);x.lineTo(p.X,p.Y-(p.Y-q.Y)*.75);x.lineTo(p.X+p.s*1.250,p.Y);x.lineTo(q.X+q.s*1.250,q.Y);x.lineTo(q.X,q.Y-(p.Y-q.Y)*.75);x.lineTo(q.X-q.s*1.250,q.Y);x.fill()}
    else if(o.t==='ramp'){const p=at(o.z-2,o.x),q=at(o.z+2,o.x,1.150),q0=at(o.z+2,o.x);if(!p||!q||p.Y>p.clip+3)return;const a=p.s*1.500,b=q.s*1.500;poly(INK,p.X-a-4,p.Y+3,p.X+a+4,p.Y+3,q.X+b+4,q.Y-4,q.X-b-4,q.Y-4);poly('#ff9f43',p.X-a,p.Y,p.X+a,p.Y,q.X+b,q.Y,q.X-b,q.Y);for(const u of[.25,.6]){const X=lerp(p.X,q.X,u),Y=lerp(p.Y,q.Y,u),w1=lerp(a,b,u);poly('#fff',X-w1*.6,Y,X,Y-(p.Y-q.Y)*.24,X+w1*.6,Y,X+w1*.6,Y-(p.Y-q.Y)*.1,X,Y-(p.Y-q.Y)*.34,X-w1*.6,Y-(p.Y-q.Y)*.1)}}
    else{const p=at(o.z,0);if(!p||p.Y>p.clip+p.s*6)return;const ok=Q['gb'+o.g],s=p.s,h=6.200*s,wd=RW*1.1*s;x.save();x.beginPath();x.rect(-20,-50,W+40,p.clip+50);x.clip();for(const[c,lw]of[[INK,.75],[ok?'#ffe27a':'#ff8fb1',.48]]){x.strokeStyle=c;x.lineWidth=lw*s;x.lineCap='round';x.beginPath();x.moveTo(p.X-wd,p.Y);x.lineTo(p.X-wd,p.Y-h*.6);x.bezierCurveTo(p.X-wd,p.Y-h*1.15,p.X-wd*.15,p.Y-h*1.150,p.X,p.Y-h*.82);x.bezierCurveTo(p.X+wd*.15,p.Y-h*1.15,p.X+wd,p.Y-h*1.150,p.X+wd,p.Y-h*.6);x.lineTo(p.X+wd,p.Y);x.stroke()}x.restore();const q={...p,Y:p.Y-h*.86};spr('ic:srdce',q,.03*(1+.1*Math.sin(t*6)))}
  }])}
  for(const[z,lb]of[[15,'START'],[R.L,'CÍL']])if(z-Q.z<DRAW*SEG-6&&z-Q.z>-2)D.push([z,()=>{const p=at(z,0);if(!p)return;const s=p.s,wd=RW*1.150*s,h=6*s;x.save();x.beginPath();x.rect(-20,-50,W+40,p.clip+50);x.clip();for(const q of[-1,1]){x.fillStyle=INK;x.fillRect(p.X+q*wd-.32*s,p.Y-h,.64*s,h);x.fillStyle='#fff';x.fillRect(p.X+q*wd-.2*s,p.Y-h,.4*s,h)}x.fillStyle=INK;x.fillRect(p.X-wd-.4*s,p.Y-h-.2*s,wd*2+.8*s,1.900*s);for(let i=0;i<14;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#fff':'#4a3558';x.fillRect(p.X-wd+i*wd/7,p.Y-h+j*.75*s,wd/7+.5,.75*s)}x.restore();if(s>5)text(lb,p.X,p.Y-h+.75*s,1.600*s,'#ffe27a')}]);
  /* cíle pro spolujezdce: kroužek, na který se dá ťuknout */
  const aim=(k,i,X,Y,r0)=>{Q.tg.push({k,i,X,Y,r:r0});const c=k==='a'?2:1,ok=ammo()>=c,R0=r0*1.15+Math.sin(t*8)*2.500;x.lineWidth=7;x.strokeStyle=INK;x.setLineDash([R0*.75,R0*.42]);x.lineDashOffset=-t*30;x.beginPath();x.arc(X,Y,R0,0,TAU);x.stroke();x.lineWidth=3.500;x.strokeStyle=ok?'#ffe27a':'#ffffff90';x.stroke();x.setLineDash([])};
  const balloon=(p,h)=>{const s=p.s*.95,c=['#ff6b6b','#ffd166','#4cc9f0','#ff8fc7'][Math.floor(h)%4];x.strokeStyle=INK;x.lineWidth=Math.max(1,s*.07);x.beginPath();x.moveTo(p.X,p.Y+s);x.quadraticCurveTo(p.X+s*.3,p.Y+s*1.6,p.X,p.Y+s*2.2);x.stroke();x.fillStyle=INK;x.beginPath();x.ellipse(p.X,p.Y,s*.92,s*1.08,0,0,TAU);x.fill();x.fillStyle=c;x.beginPath();x.ellipse(p.X,p.Y,s*.78,s*.94,0,0,TAU);x.fill();x.fillStyle='#ffffff99';x.beginPath();x.ellipse(p.X-s*.28,p.Y-s*.36,s*.16,s*.26,.4,0,TAU);x.fill()};
  const carAt=(z,lx,c,o)=>{const p=at(z,lx,o.h||0);if(!p||p.Y>p.clip+p.s*1.5)return;x.save();if(p.clip<H){x.beginPath();x.rect(-20,-50,W+40,p.clip+50);x.clip()}if(o.h>.05){const q=at(z,lx);x.fillStyle='#2b1b5250';x.beginPath();x.ellipse(q.X,q.Y,q.s*.95,q.s*.24,0,0,TAU);x.fill()}car(c,p.X,p.Y,p.s*.0158,o);x.restore();if(o.nm&&p.s>9){x.font=`700 ${clamp(p.s*.34,11,17)}px Rubik,sans-serif`;x.textAlign='center';x.textBaseline='middle';const w3=x.measureText(o.nm).width+14;x.fillStyle='#4a3558cc';x.beginPath();x.roundRect(p.X-w3/2,p.Y-p.s*3.5-11,w3,22,11);x.fill();x.fillStyle='#fff';x.fillText(o.nm,p.X,p.Y-p.s*3.5)}};
  for(const a of Q.ai){const z=aiZ(a,Math.max(0,t))+(t<0?0:0);const ax=aiX(a,Math.max(0,t)),hu=a.hit?(t-a.hit)/.95:2;D.push([z+3,()=>{carAt(z+3,ax,a.c,{st:clamp(Math.cos(t*.55+a.p)*.7,-1,1),rot:hu<1?Math.sin(hu*TAU*1.500)*(1-hu)*.5:0,sy:1+Math.sin(t*22+a.p)*.012});const p=at(z+3,ax);if(!p||p.Y>p.clip+p.s)return;Q.tgs['a'+Q.ai.indexOf(a)]=[p.X,p.Y-p.s*1.300];if(hu<1)for(let j=0;j<3;j++){const q=t*7+j*2.1;put(x,'ic:hvezda',p.X+Math.cos(q)*p.s*1.200,p.Y-p.s*3-Math.sin(q)*p.s*.35,p.s*.006)}else if(crew&&z-Q.z>4&&z-Q.z<95&&!Q.fin)aim('a',Q.ai.indexOf(a),p.X,p.Y-p.s*1.300,Math.max(24,p.s*1.700))}])}
  if(!Q.solo&&!Q.one&&online()){const z=Q.mz;D.push([z+2,()=>carAt(z+2,Q.mx,{...mateCar(),p:Q.opts.petM},{st:Q.mst,h:Q.mh,turbo:Q.mtb,al:Math.abs(z-Q.z)<3.500&&Math.abs(Q.mx-Q.x)<.34?.6:1,nm:mateName(),sy:1+Math.sin(t*22)*.012})])}
  D.push([Q.z+2,()=>{const p=at(Q.z+2,Q.x,Q.h);if(!p)return;if(Q.h>.05){const q=at(Q.z+2,Q.x);x.fillStyle='#2b1b5250';x.beginPath();x.ellipse(q.X,q.Y,q.s*.95,q.s*.24,0,0,TAU);x.fill()}const sq=Q.sq>0?Math.sin((.3-Q.sq)/.3*Math.PI)*.16:0,st=Q.turbo>0?.05:0;Q.carS=[p.X,p.Y];car(myCar(),p.X,p.Y,p.s*.0158,{st:Q.steer,turbo:Q.turbo>0,rot:Math.sin(Q.spin*9)*Q.spin*.3,sx:1+sq-st,sy:1-sq+st+Math.sin(t*24)*.01*(Q.v/38)});if(Q.rac)racoon(p);if(!Q.one||Q.alone){const n=Q.turbo>0?5:Q.fr;for(let i=0;i<5;i++){const X=p.X+(i-2)*p.s*.36,Y=p.Y+p.s*.3+Math.abs(i-2)*-p.s*.04,on=i<n;x.fillStyle=INK;x.beginPath();x.arc(X,Y,p.s*.15,0,TAU);x.fill();x.fillStyle=Q.turbo>0?['#ff8f3c','#ffe27a'][(i+Math.floor(t*12))%2]:on?'#ffe27a':'#ffffff55';x.beginPath();x.arc(X,Y,p.s*.105,0,TAU);x.fill()}}}]);
  D.push([Q.z-1,()=>{heartAt(Q.h1,at(Q.z+2,Q.x,Q.h));if(!Q.solo&&Q.h2&&Q.h2.t<1.1){const p=at(Q.mz+2,Q.mx,Q.mh);if(p)heartAt(Q.h2,p);else{x.globalAlpha=1;put(x,'ic:srdce',W-60,H*.27,.8+.1*Math.sin(t*14));x.globalAlpha=1}}}]);
  D.sort((a,b)=>b[0]-a[0]);for(const d of D)d[1]();
  for(const q of Q.th){const A=Q.tgs[q.k==='a'?'a'+q.i:q.i]||Q.tg.find(z=>z.k===q.k&&z.i===q.i)&&[Q.tg.find(z=>z.k===q.k&&z.i===q.i).X,Q.tg.find(z=>z.k===q.k&&z.i===q.i).Y]||q.l;if(!A)continue;q.l=A;if(q.k!=='a')Q.tgs[q.i]=A;const S0=Q.carS||[W/2,H*.8],u=q.t,X=lerp(S0[0]+26,A[0],u),Y=lerp(S0[1]-90,A[1],u)-Math.sin(u*Math.PI)*70;x.save();x.translate(X,Y);x.rotate(u*14);put(x,'ic:mrkev',0,0,lerp(.75,.3,u));x.restore()}
  if(Q.pop){const A=Q.tgs['a'+Q.pop.i];if(A&&!Q.pop.t)fx.burst(A[0],A[1],18,['#ff9f43','#7ed968','#fff'],{v:260,s:10});Q.pop=null}
  if(th.night)lights(at,pr,t);
  if(Q.wx===1)rain(t,hor);
  if(th.dark){const g2=x.createRadialGradient(W/2,H*.62,W*.3,W/2,H*.6,H*.62);g2.addColorStop(0,'#2a1a5000');g2.addColorStop(1,'#2a1a5099');x.fillStyle=g2;x.fillRect(-20,-20,W+40,H+40)}
  if(Q.fov>.05||Q.slip>.4){const a=Math.max(Q.fov,Math.min(.5,Q.slip*.3));x.strokeStyle='#fff';x.lineCap='round';for(let i=0;i<20;i++){const an=i/20*TAU+(i*7%3),r1=W*(.5+((t*3.3+i*.37)%1)*.55),r2=r1+46*a+14;x.globalAlpha=a*.55;x.lineWidth=2.6;x.beginPath();x.moveTo(W/2+Math.cos(an)*r1,hor+90+Math.sin(an)*r1);x.lineTo(W/2+Math.cos(an)*r2,hor+90+Math.sin(an)*r2);x.stroke()}x.globalAlpha=1}
  if((SE.s==='winter'&&!th.rain&&TRACKS[Q.k].k!=='beach'&&TRACKS[Q.k].k!=='lava')||TRACKS[Q.k].k==='ice'){x.fillStyle='#fff';for(let i=0;i<30;i++){const u=((i*.618+(t+9)*(.35+Q.v*.004))%1),an=i*2.4;x.globalAlpha=u*.9;x.beginPath();x.arc(W/2+Math.cos(an)*W*u*.8,hor+Math.sin(an)*H*.55*u+u*60,1+u*4,0,TAU);x.fill()}x.globalAlpha=1}
  fx.draw(dt);screen();grain(x,W,H);hud(t,dt)
}
/* noc: tma, ze které svítí reflektory, brány, ovoce a koncová světla */
let lc=null;
function lights(at,pr,t){
  const{W,H}=V,k=.34,w=Math.ceil(W*k),h=Math.ceil(H*k),Q=R;if(!lc)lc=document.createElement('canvas');if(lc.width!==w||lc.height!==h){lc.width=w;lc.height=h}const q=lc.getContext('2d');
  q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(14,14,58,0)');g.addColorStop(.3,'rgba(14,14,58,.25)');g.addColorStop(.42,'rgba(14,14,58,.72)');g.addColorStop(1,'rgba(14,14,58,.8)');q.fillStyle=g;q.fillRect(0,0,w,h);q.globalCompositeOperation='destination-out';
  const dot=(X,Y,r,a=1)=>{X*=k;Y*=k;r*=k;if(r<1||X<-r||X>w+r||Y<-r||Y>h+r)return;const g=q.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.5,`rgba(0,0,0,${a*.55})`);g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(X-r,Y-r,r*2,r*2)};
  const beam=(z,lx)=>{for(const[d,r,a]of[[5,2.300,.8],[11,2.600,.75],[20,3,.7],[34,3.600,.6],[52,4.600,.45]]){const p=at(z+d,lx*(1-d/90));if(p&&p.Y<p.clip+40)dot(p.X,p.Y-p.s*.4,p.s*r,a)}};
  beam(Q.z+2,Q.x);if(!Q.one&&!Q.solo&&online())beam(Q.mz+2,Q.mx);const C=Q.carS;if(C)dot(C[0],C[1]-70,W*.36,.85);
  const glow=[];for(const a of Q.ai){const z=aiZ(a,Math.max(0,t)),p=at(z+3,aiX(a,Math.max(0,t)));if(p&&p.Y<p.clip+9){dot(p.X,p.Y-p.s*1.300,p.s*3.4,.8);glow.push([p.X,p.Y-p.s*.8,p.s*1.900,'255,90,80'])}}
  for(const o of Q.it){const d=o.z-Q.z;if(d<1||d>DRAW*SEG-8||o.got)continue;if(o.t==='f'){const p=at(o.z,o.x,(o.up||0)+.75);if(p&&p.Y<p.clip){dot(p.X,p.Y,p.s*1.100,.75);if(d<120)glow.push([p.X,p.Y,p.s*.9,'255,210,110'])}}else if(o.t==='gate'){const p=at(o.z,0,4);if(p){dot(p.X,p.Y,p.s*7,.75);glow.push([p.X,p.Y-p.s*1.200,p.s*4,'255,130,180'])}}else if(o.t==='pad'||o.t==='ramp'||o.t==='hay'){const p=at(o.z+1,o.x);if(p&&p.Y<p.clip)dot(p.X,p.Y-p.s*.4,p.s*2.2,.6)}else if(o.t==='bal'){const p=at(o.z,o.x,3.4);if(p&&p.Y<p.clip)dot(p.X,p.Y,p.s*2,.8)}}
  for(let n=2;n<DRAW-2;n++){const a=pr[n];if(a.i%9===0&&a.Y<a.clip){const p=at(a.i*SEG,a.i%18?-1.16:1.16,1);if(p){dot(p.X,p.Y,p.s*1.600,.7);if(n<40)glow.push([p.X,p.Y,p.s*.9,'255,225,150'])}}}
  screen();x.imageSmoothingEnabled=true;x.drawImage(lc,0,0,W,H);x.globalCompositeOperation='lighter';
  for(const[X,Y,r,c]of glow){if(r<2)continue;const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(${c},.5)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(X-r,Y-r,r*2,r*2)}
  for(const[z,lx,on]of[[Q.z+2,Q.x,1],[Q.mz+2,Q.mx,!Q.one&&!Q.solo&&online()]]){if(!on)continue;const a=at(z+1.2,lx),b=at(z+46,lx*.5);if(!a||!b)continue;const g=x.createLinearGradient(0,a.Y,0,b.Y);g.addColorStop(0,'rgba(255,236,170,0)');g.addColorStop(.42,'rgba(255,236,170,.24)');g.addColorStop(1,'rgba(255,236,170,0)');x.fillStyle=g;for(const s of[-1,1]){x.beginPath();x.moveTo(a.X+s*a.s*.5-a.s*.25,a.Y-a.s*.3);x.lineTo(a.X+s*a.s*.5+a.s*.25,a.Y-a.s*.3);x.lineTo(b.X+s*b.s*2.4+b.s*2.6,b.Y);x.lineTo(b.X+s*b.s*2.4-b.s*2.6,b.Y);x.fill()}}
  x.globalCompositeOperation='source-over'
}
/* déšť nebo vánice; čím rychleji jedete, tím víc letí proti vám */
function rain(t,hor){const{W,H}=V,v=R.v/38;screen();
  if(R.snowy){const g=x.createLinearGradient(0,hor-60,0,H*.75);g.addColorStop(0,'#f2f7fc00');g.addColorStop(.17,'#f2f7fcb8');g.addColorStop(.4,'#f2f7fc66');g.addColorStop(1,'#f2f7fc00');x.fillStyle=g;x.fillRect(0,hor-60,W,H);x.fillStyle='#fff';for(let i=0;i<70;i++){const h=Math.abs(Math.sin(i*127.1)*43758.5)%1,u=(h+(t+9)*(.3+v*.42)*(.75+h*.5))%1,an=(Math.abs(Math.sin(i*311.7)*43758.5)%1)*TAU+t*.12,r=u*u;x.globalAlpha=Math.min(1,u*2)*.95;x.beginPath();x.ellipse(W/2+Math.cos(an)*W*(.08+r)+t%1*0,hor+Math.sin(an)*H*.6*r+u*40,1.500+u*5,1.200+u*3.500,an,0,TAU);x.fill()}x.globalAlpha=1;return}
  x.strokeStyle='#e4f1ff';x.lineCap='round';for(let i=0;i<64;i++){const u=(i*.618+(t+7)*(1.250+v*.8))%1,h=(i*.377)%1,X=((h*1.300-.15)*W+(u-.5)*46*(h-.5)*2),Y=u*(H+90)-60,l=16+u*26*(.6+v);x.globalAlpha=.32+.3*(i%3)/2;x.lineWidth=1.200+i%3*.7;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(h-.5)*l*.7,Y+l);x.stroke()}
  x.lineWidth=2;for(let i=0;i<16;i++){const t2=t+40,u=(i*.37+t2*2.6)%1,n2=Math.floor(t2*2.6+i*.37),X=(i*83.1+n2*57)%W,Y=H*(.5+.46*((i*.71+n2*.31)%1));x.globalAlpha=(1-u)*.5;x.beginPath();x.ellipse(X,Y,3+u*13,1+u*4,0,0,TAU);x.stroke()}x.globalAlpha=1;
  if(R.v>14&&R.h<=0&&R.carS&&Math.random()<.6)fx.burst(R.carS[0]+(Math.random()<.5?-1:1)*52,R.carS[1]-4,2,['#dcebff','#ffffffb0'],{up:1,v:190,g:420,k:'ci',s:9,l:.5,r:14,spread:1.800})
}
function hud(t,dt){
  const{W,H}=V,Q=R,top=Math.max(12,V.safe||0);
  /* postup tratí */
  const bw=W-96,bx=48,by=top+24;x.fillStyle='#4a3558b0';x.beginPath();x.roundRect(bx-12,by-8,bw+24,16,8);x.fill();x.fillStyle='#fff';x.globalAlpha=.35;x.beginPath();x.roundRect(bx-6,by-3,bw+12,6,3);x.fill();x.globalAlpha=1;for(const o of Q.it)if(o.t==='gate'){put(x,'ic:srdce',bx+bw*o.z/Q.L,by,.2)}
  const pin=(z,an,c,big)=>{const X=bx+bw*clamp(z/Q.L,0,1);x.fillStyle=INK;x.beginPath();x.arc(X,by,big?17:14,0,TAU);x.fill();x.fillStyle=c;x.beginPath();x.arc(X,by,big?14.5:11.5,0,TAU);x.fill();x.save();x.translate(X,by+(big?20:16));x.scale(big?.24:.19,big?.24:.19);drawHead(x,an,{});x.restore()};
  for(const a of Q.ai)pin(aiZ(a,Math.max(0,t)),a.a,'#d9d4e6');if(!Q.solo&&!Q.one&&online())pin(Q.mz,mateAn(),mateCar().c,1);pin(Q.z,P.an,P.car.c,1);
  /* turbo a ovoce */
  const th=TH[TRACKS[Q.k].k],yy=by+44,two=Q.one&&!Q.alone,cw=two&&Q.role==='c';if(two)crewHud(t,yy,cw);else for(let i=0;i<5;i++){const X=W/2-72+i*36,on=Q.turbo>0||i<Q.fr;x.globalAlpha=on?1:.32;x.fillStyle=INK;x.beginPath();x.arc(X,yy,16,0,TAU);x.fill();x.fillStyle=Q.turbo>0?'#ffe27a':on?'#fff':'#ffffff60';x.beginPath();x.arc(X,yy,13,0,TAU);x.fill();put(x,'ic:'+th.f,X,yy,.36);x.globalAlpha=1}
  if(t>0&&!Q.fin&&!Q.solo){const tm=online()&&!Q.one?(Q.z+Q.mz)/2:Q.z,pl=1+Q.ai.filter(a=>aiZ(a,t)>tm).length;if(pl!==Q.pl){Q.pl=pl;Q.plt=0}Q.plt=(Q.plt||0)+dt;const z=Q.plt<.25?1.3-Q.plt*1.2:1;text(pl+'.',34,yy+6,38*z,['#ffd23f','#e8e6f2','#e8a86a'][pl-1]);text('tým',34,yy+33,13,CREAM)}
  if(t<0){const c=Math.ceil(-t),u=1-(-t%1);if(c<=3){text(String(c),W/2,H*.4,120*(1.25-.25*back(Math.min(1,u*2.4))),['#7bd389','#ffd166','#ff6b6b'][c-1]);}text(TRACKS[Q.k].n,W/2,H*.24,30,CREAM);if(two){text(cw?'Házíš mrkve!':'Řídíš!',W/2,H*.56,38,'#ffe27a');text(cw?'Ťukej na kroužky, turbo je vpravo':'Táhni prstem a sbírej mrkve pro parťáka',W/2,H*.9,17,CREAM)}else text('Táhni prstem doleva a doprava',W/2,H*.9,17,CREAM);if(c===1&&!cw)text('Ťukni přesně na start!',W/2,H*.94,16,'#ffe27a')}
  if(Q.wx&&t<0&&t>-3)text(Q.wx===2?'Noční jízda':Q.snowy?'Vánice, klouže to!':'Prší, klouže to!',W/2,H*.285,21,'#dcebff');
  if(!Q.fin&&t>0&&Q.z>Q.L*.9&&!Q.lastm){Q.lastm=1;msg('Poslední rovinka!','#ff8fb1');snd('swap')}
  if(Q.sw>0&&two)text(cw?'Teď házíš!':'Teď řídíš!',W/2,H*.44,46*(1+.12*Math.sin(Q.sw*9)),'#ffe27a',Math.min(1,Q.sw*2));
  else if(two&&!Q.ph&&t>1){const o=Q.it.find(o=>o.t==='gate'&&o.g===1),s=(o.z-Q.z)/Math.max(18,Q.v);if(s<3&&s>0)text('Výměna za '+Math.ceil(s),W/2,H*.44,32,'#ffb3c4')}
  if(Q.fin&&!Q.done&&!Q.solo&&!Q.one&&online()&&!Q.mfin)text('Fandi parťákovi!',W/2,H*.3,28,'#ffe27a');
  if(Q.msg){Q.msg.t+=dt;const m=Q.msg,u=m.t;if(u>1.1)Q.msg=null;else text(m.s,W/2,H*.27-u*16,40*(u<.14?.5+u/.14*.62:1.12-Math.min(.12,(u-.14)*.8)),m.c,Math.min(1,(1.1-u)*4))}
}
/* zásoba mrkví a tlačítko turba; řidič zásobu jen vidí */
function crewHud(t,yy,cw){const{W,H}=V,n=ammo(),X=W/2,sh=R.ammoT?Math.sin(R.ammoT*40)*5:0;x.fillStyle=INK;x.beginPath();x.roundRect(X-52+sh,yy-19,104,38,19);x.fill();x.fillStyle=R.ammoT?'#ffb3a0':'#fff6e4';x.beginPath();x.roundRect(X-48+sh,yy-15,96,30,15);x.fill();put(x,'ic:mrkev',X-26+sh,yy,.42);x.fillStyle=INK;x.font='22px "Titan One",Rubik';x.textAlign='center';x.textBaseline='middle';x.fillText(n,X+16+sh,yy+1);
  if(!cw||R.fin)return;const[bx,by,r]=TB(),ok=n>=5,p=ok?1+.05*Math.sin(t*8):1;x.fillStyle=INK;x.beginPath();x.arc(bx,by,(r+4)*p,0,TAU);x.fill();x.fillStyle=ok?'#ffd23f':'#ffffff70';x.beginPath();x.arc(bx,by,r*p,0,TAU);x.fill();if(!ok){x.strokeStyle='#ffd23f';x.lineWidth=7;x.beginPath();x.arc(bx,by,r-4,-1.57,-1.57+TAU*n/5);x.stroke()}x.globalAlpha=ok?1:.6;put(x,'st:3',bx,by-6,.85);x.globalAlpha=1;text('Turbo',bx,by+27,16,CREAM)}
