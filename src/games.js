// Společné minihry: noční hlídka, věž mývalů a rybaření. Rozvrh vychází ze semínka, takže oba vidí totéž
// a posílají si jen to, co kdo trefil.
import {ISLANDS,TAU,rng,pl} from './data.js';
import {put,withCtx,drawHead,INK,CREAM,SE} from './art.js';
import {S,P,T,online,mp,live,mateCol,mateName,mateAn,isHost} from './link.js';
import {V,x,clamp,lerp,ease,back,screen,text,FX,bubble} from './view.js';
import {drawWorld,cam,st,toW,plot,goalN,shake,hand} from './world.js';
import {snd,buzz} from './audio.js';
import {startFog as sf,stopFog,fogDraw,fogDown,fogMove,fogUp} from './mlha.js';
export {fogState} from './mlha.js';
export const M={on:null};
let g=null;const fx=new FX();
const arr=a=>Array.isArray(a)?a.filter(Number.isFinite).slice(0,90):[];
const tsec=()=>(T()-g.start)/1000;
const mateHits=()=>online()?arr(mp().mh):[];
const push=()=>live({mh:g.mine.slice(-90)});
const top=()=>Math.max(12,V.safe||0);
const bar=(u,c,label)=>{const w=V.W-120,y=top()+14;x.fillStyle=INK;x.beginPath();x.roundRect(60,y-11,w,22,11);x.fill();x.fillStyle='#ffffff30';x.beginPath();x.roundRect(64,y-7,w-8,14,7);x.fill();x.fillStyle=c;x.beginPath();x.roundRect(64,y-7,Math.max(14,(w-8)*clamp(u,0,1)),14,7);x.fill();if(label)text(label,V.W/2,y+30,20)};
export function startFog(s,d){M.on='fog';g=null;sf(s,d)}
export function stop(){M.on=null;g=null;stopFog();live({mh:null,tk:null,fe:null,fc:null});st.locked=false;st.night=false;st.lights=null;cam.min=.3}
const count=t=>{const c=Math.ceil(-t);if(t<0&&c<=3){if(g.cd!==c){g.cd=c;snd('count')}text(String(c),V.W/2,V.H*.4,110,'#ffd166')}};

/* ---------- noční hlídka ---------- */
export function startNight(ses,done){
  const r=rng(ses.seed),lv=goalN(),n=20+Math.min(18,lv),I=ISLANDS.home,list=[];const D=56,NV=Math.round(n/4.2),vl=[];/* vlny po třech až pěti, poslední je největší */{let left=n;for(let w=0;w<NV;w++){const c=w===NV-1?left:Math.min(left-(NV-1-w)*3,3+Math.floor(r()*2.2));vl.push(c);left-=c}}const tm=[];vl.forEach((c,w)=>{for(let j=0;j<c;j++)tm.push(1.6+w*((D-11)/(NV-.4))+j*.42+r()*.3)});
  for(let i=0;i<n;i++){const v=r(),k=lv>=2&&i%8===6?'v':lv>=4&&v<.14?'h':v<.3?'r':v>.94?'z':'n',a=r()*TAU,pl=I.plots[Math.floor(r()*I.plots.length)];list.push({i,k,t:tm[i],sx:Math.cos(a)*I.w*.56,sy:Math.sin(a)*I.h*.55+.2,px:pl[0],py:pl[1],d:({r:3.4,h:6.4,v:6.8,z:3.2}[k]||5)-Math.min(1.1,lv*.05),c:(r()-.5)*2.2})}
  g={id:ses.id,start:ses.start+1200,list,mine:[],done,D,vl:vl.map((_,w)=>1.6+w*((D-11)/(NV-.4))),st:0,hit:{},score:0,over:0,combo:0,ct:0};M.on='night';st.locked=true;st.night=true;st.darkTo=.62;cam.min=.2;cam.to={x:0,y:.1,z:Math.min(1,V.W/(V.ts*10.2),V.H/(V.ts*12.5)),hold:1};fx.a.length=0;live({mh:[]});snd('night')
}
const need=q=>q.k==='h'?3:1;
const rPos=(q,t)=>{const u=t-q.t;if(u<0)return null;const I=ISLANDS.home;if(u<q.d){const p=u/q.d,s=Math.sin(p*Math.PI)*q.c*.5;return{x:lerp(q.sx,q.px,p)+s*.5,y:lerp(q.sy,q.py,p)+s*.3,ph:0,f:q.px>q.sx?1:-1}}if(u<q.d+1.300)return{x:q.px,y:q.py,ph:1,f:1};if(u<q.d+4)return{x:lerp(q.px,q.sx,(u-q.d-1.3)/2.7),y:lerp(q.py,q.sy,(u-q.d-1.3)/2.700),ph:2,f:q.px>q.sx?-1:1};return null};
const state=(q)=>{const me=g.mine.filter(h=>h===q.i).length,ma=mateHits().filter(h=>h===q.i).length;return{me,ma,ok:q.k==='v'&&online()?me>0&&ma>0:me+ma>=need(q)}};
function nightDraw(dt){
  const t=tsec();st.lights=g.list.map(q=>g.hit[q.i]?null:rPos(q,t)).filter(Boolean).map(p=>[p.x,p.y-.35,1.25]);
  drawWorld(dt,{nobub:1,over:()=>{
    const L=[];for(const q of g.list){const s=state(q);if(s.ok&&!g.hit[q.i]){const p=rPos(q,t)||{x:q.px,y:q.py,ph:9};g.hit[q.i]={t,x:p.x,y:p.y,late:p.ph>=1&&p.ph!==9?0:0,ph:p.ph};if(p.ph<2){g.score++;}snd('squeak');fx.burst(p.x*100,p.y*100-30,12,['#fff','#9aa0b4','#ffe27a'],{v:260});fx.ring(p.x*100,p.y*100-20,'#fff',80);if(q.k==='z'){S.add('mince',5);fx.icon(p.x*100,p.y*100-40,'mince',5,{s:.4,v:200})}S.add('shoo',s.me?1:0)}
      const h=g.hit[q.i];if(h){const u=(t-h.t)/.7;if(u<1)L.push([9e5,()=>{x.save();x.translate(h.x*100+u*90,h.y*100+20-Math.sin(u*Math.PI)*150);x.rotate(u*9);x.globalAlpha=1-u;put(x,'cr:myval:-:1:1',0,50,.62);x.restore();x.globalAlpha=1}]);continue}
      const p=rPos(q,t);if(!p)continue;if(p.ph===2&&!q.st){q.st=1;g.st++;snd('no');buzz(40);fx.text(p.x*100,p.y*100-80,'Sebral mrkev!','#ffb3a0',28);fx.icon(p.x*100,p.y*100-60,'mrkev',1,{s:.5})}
      L.push([p.y*100,()=>{const X=p.x*100,Y=p.y*100+26,hop=p.ph===1?0:Math.abs(Math.sin(t*(q.k==='r'?17:11)+q.i))*14,sc={v:.98,r:.52,z:.6}[q.k]||.66;x.save();x.translate(X,Y-hop);if(p.ph===1)x.rotate(Math.sin(t*26)*.09);if(q.k==='z'){x.shadowColor='#ffe27a';x.shadowBlur=18}put(x,`cr:myval:${q.k==='z'?'#ffc93c':q.k==='v'?'#5b7cfa':q.k==='h'?'#ff6b6b':'-'}:0:${p.ph===1?1:0}`,0,0,sc,p.f);x.restore();
        if(q.k==='h'){const l=3-s.me-s.ma;withCtx(x,({B,rr,el})=>{x.save();x.translate(X,Y-hop-104);x.rotate((3-l)*.12);B(new Path2D('M-27 0Q-27 -30 0 -30Q27 -30 27 0Z'),'#8fa3b1',4);B(rr(-36,-4,72,9,4),'#b9c9d3',4);x.restore()});for(let i=0;i<l;i++){x.fillStyle='#fff';x.beginPath();x.arc(X-14+i*14,Y-hop-146,5,0,TAU);x.fill()}}
        if(q.k==='v')for(const[i,c,on]of[[0,P.col,s.me],[1,mateCol(),s.ma]]){x.fillStyle=INK;x.beginPath();x.arc(X-19+i*38,Y-hop-176,16,0,TAU);x.fill();x.fillStyle=on?c:'#fff';x.beginPath();x.arc(X-19+i*38,Y-hop-176,11,0,TAU);x.fill()}
        if(p.ph>=1){put(x,'ic:mrkev',X+34,Y-hop-54,.42)}}])}
    L.sort((a,b)=>a[0]-b[0]);for(const o of L)o[1]();fx.draw(dt)}});
  screen();const n=g.list.length;bar(1-t/g.D,'#ffe27a',t>=0?`Zahnáno ${Object.keys(g.hit).length} z ${n}`+(g.st?`  ·  ukradeno ${g.st}`:''):null);{const w=g.vl.findIndex(v=>t>v-1.3&&t<v+.5);if(w>0)text(w===g.vl.length-1?'Poslední vlna!':w+1+'. vlna',V.W/2,V.H*.2,34,'#ffd166',clamp((g.vl[w]+.5-t)*3,0,1))}count(t);if(t<-.2)text('Ťukej na mývaly!',V.W/2,V.H*.27,30);if(t>1&&t<9&&!g.mine.length){const q=g.list.find(q=>!g.hit[q.i]&&rPos(q,t)?.ph===0);if(q){const p=rPos(q,t),s=V.ts*cam.z;hand(V.W/2+(p.x-cam.x)*s,V.H/2+(p.y-cam.y)*s-6+Math.sin(t*9)*6,.55)}}
  if(t>5&&t<20&&!g.vt&&g.list.some(q=>q.k==='v'&&rPos(q,t)))g.vt=t;if(g.vt&&t-g.vt<3.500)text('Velkého musíte ťuknout oba!',V.W/2,V.H*.84,21,'#ffe27a');
  if(t>g.D+.5&&!g.over){g.over=1;g.done({type:'night',ok:Object.values(g.hit).filter(h=>h.ph<2).length,n,me:new Set(g.mine).size})}
}
function nightDown(sx,sy){const t=tsec();if(t<0)return;const[tx,ty]=toW(sx,sy);let b=null,m=.95;for(const q of g.list){if(g.hit[q.i])continue;const p=rPos(q,t);if(!p)continue;const d=Math.hypot(p.x-tx,(p.y-.35-ty)*.85)-(q.k==='v'?.25:0);if(d<m){m=d;b=q}}
  if(b){if(b.k==='v'&&g.mine.includes(b.i)&&online())return;g.mine.push(b.i);push();const p=rPos(b,t);buzz(14);snd('poof');if(b.k==='h')fx.burst(p.x*100,p.y*100-70,6,['#fff','#b9c9d3'],{v:200});g.combo=t-g.ct<1.4?g.combo+1:1;g.ct=t;if(g.combo>2)fx.text(p.x*100,p.y*100-110,'×'+g.combo,'#ffe27a',30)}else{fx.ring(tx*100,ty*100,'#ffffff80',34)}}

/* ---------- věž mývalů ---------- */
const F1=24,GAPT=3.2,F2=24,KN=15,KT=2.7;
export function startTower(ses,done){
  const r=rng(ses.seed+99),lv=goalN(),pk=[],th=[],kg=[];let lw=-1;
  for(let i=0;i<30;i++){let w=Math.floor(r()*12);if(w===lw)w=(w+5)%12;lw=w;pk.push({i,w,t:1+i*.74+r()*.2,d:1.55-Math.min(.35,lv*.018),b:r()<.13})}
  for(let i=0;i<22;i++)th.push({i:100+i,t:1+i*.98+r()*.3,w:Math.floor(r()*9),x:.14+r()*.72,y:.42+r()*.42,d:1.5,k:r()<.5?'dyne':'mrkev'});
  for(let i=0;i<KN;i++)kg.push({i:200+i,w:Math.floor(r()*3),t:.8+i*KT});
  g={id:ses.id,arg:ses.arg,start:ses.start+1500,pk,th,kg,mine:[],hit:{},done,over:0,splat:[],kh:0,fall:0,cam:0};M.on='tower';fx.a.length=0;live({mh:[]});snd('night')
}
const phase=t=>t<F1?[0,t]:t<F1+GAPT?[.5,t-F1]:t<F1+GAPT+F2?[1,t-F1-GAPT]:t<F1+GAPT*2+F2?[1.5,t-F1-GAPT-F2]:[2,t-F1-GAPT*2-F2];
const geo=()=>{const W=V.W,H=V.H,tw=Math.min(W*.86,H*.5),x0=(W-tw)/2,y0=H*.17,rh=(H*.7)/4;return{tw,x0,y0,rh,win:i=>[x0+tw*(.2+(i%3)*.3),y0+rh*(Math.floor(i/3)+.5)],ww:tw*.125,wh:rh*.36}};
const has=i=>g.mine.includes(i),mhas=i=>mateHits().includes(i),any=i=>has(i)||mhas(i);
const kneed=()=>{const a=g.pk.filter(p=>!p.b&&any(p.i)).length,b=g.th.filter(p=>any(p.i)).length;return 6-(a>=16?1:0)-(b>=14?1:0)};
const khits=()=>g.kg.filter(k=>online()?has(k.i)&&mhas(k.i):has(k.i)).length;
function towerDraw(dt){
  const t=tsec(),{W,H}=V,[ph,pt]=phase(Math.max(0,t)),G=geo();g.cam=lerp(g.cam,ph,Math.min(1,dt*3));screen();
  const sky=x.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#2d2566');sky.addColorStop(1,'#8a4f9a');x.fillStyle=sky;x.fillRect(0,0,W,H);for(let i=0;i<40;i++){x.fillStyle='#fff';x.globalAlpha=.3+.6*Math.abs(Math.sin(t+i));x.beginPath();x.arc((i*97)%W,((i*61)%H+g.cam*60)%H,1.5,0,TAU);x.fill()}x.globalAlpha=1;x.fillStyle='#ffe9b0';x.beginPath();x.arc(W*.84,H*.09+g.cam*30,26,0,TAU);x.fill();
  if(g.shk>0){g.shk-=dt*3;x.translate((Math.random()-.5)*12*g.shk,(Math.random()-.5)*12*g.shk)}
  /* zdivo */
  x.fillStyle=INK;x.beginPath();x.roundRect(G.x0-9,G.y0-20,G.tw+18,H,16);x.fill();const wg=x.createLinearGradient(G.x0,0,G.x0+G.tw,0);wg.addColorStop(0,'#c9c4d8');wg.addColorStop(.6,'#b3adc6');wg.addColorStop(1,'#948db0');x.fillStyle=wg;x.beginPath();x.roundRect(G.x0,G.y0-12,G.tw,H,10);x.fill();
  const off=(g.cam*420)%46;x.fillStyle='#8f88ab';for(let r=-1;r<24;r++)for(let c=0;c<5;c++){if((r*7+c*3)%5<3)continue;const X=G.x0+c*G.tw/5+(r%2?G.tw/10:0)+5,Y=G.y0+r*46+off;if(Y<G.y0||X>G.x0+G.tw-40)continue;x.globalAlpha=.35;x.beginPath();x.roundRect(X,Y,G.tw/5-12,17,6);x.fill()}x.globalAlpha=1;
  x.fillStyle=INK;for(let i=0;i<5;i++){const w=G.tw/5.6;x.beginPath();x.roundRect(G.x0-16+i*(G.tw+32-w)/4,G.y0-54,w,44,7);x.fill();x.fillStyle='#cfcadd';x.beginPath();x.roundRect(G.x0-11+i*(G.tw+32-w)/4,G.y0-49,w-10,40,5);x.fill();x.fillStyle=INK}x.beginPath();x.roundRect(G.x0-18,G.y0-20,G.tw+36,18,8);x.fill();x.fillStyle='#dcd8e8';x.beginPath();x.roundRect(G.x0-13,G.y0-16,G.tw+26,9,5);x.fill();
  for(let i=0;i<14;i++){const lx=i%2?G.x0+G.tw-4-(i*7%26):G.x0+4+(i*11%26),ly=G.y0+30+i*G.rh*.27+off*.6;x.fillStyle=i%3?'#5fb85a':'#7ed968';x.beginPath();x.ellipse(lx,ly,13,8,i,0,TAU);x.fill()}for(const s of[-1,1]){const X=W/2+s*G.tw*.36,Y=G.y0-2;x.strokeStyle=INK;x.lineWidth=5;x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y+10);x.stroke();const gl=x.createRadialGradient(X,Y+22,2,X,Y+22,64);gl.addColorStop(0,'#ffd98a90');gl.addColorStop(1,'#ffd98a00');x.fillStyle=gl;x.fillRect(X-64,Y-42,128,128);x.fillStyle=INK;x.beginPath();x.roundRect(X-12,Y+8,24,30,7);x.fill();x.fillStyle='#ffe27a';x.beginPath();x.roundRect(X-7,Y+13,14,20,4);x.fill()}
  const win=(X,Y,w,h,lit)=>{x.fillStyle=INK;x.beginPath();x.moveTo(X-w-6,Y+h+5);x.lineTo(X-w-6,Y-h*.4);x.quadraticCurveTo(X,Y-h*1.7,X+w+6,Y-h*.4);x.lineTo(X+w+6,Y+h+5);x.fill();x.fillStyle=lit?'#6d4a8a':'#3a2a52';x.beginPath();x.moveTo(X-w,Y+h);x.lineTo(X-w,Y-h*.4);x.quadraticCurveTo(X,Y-h*1.5,X+w,Y-h*.4);x.lineTo(X+w,Y+h);x.fill()};
  const sill=(X,Y,w,h)=>{x.fillStyle=INK;x.beginPath();x.roundRect(X-w-13,Y+h,w*2+26,16,7);x.fill();x.fillStyle='#e4e0ee';x.beginPath();x.roundRect(X-w-9,Y+h+3,w*2+18,8,4);x.fill()};
  const headAt=(X,Y,s,o={})=>{x.save();x.translate(X,Y);if(o.r)x.rotate(o.r);x.scale(s,s);x.translate(0,88);drawHead(x,'myval',{blink:o.b});x.restore()};
  if(ph<2){
    for(let i=0;i<12;i++){const[X,Y]=G.win(i),w=G.ww,h=G.wh;win(X,Y,w,h,0);
      if(ph===0){for(const p of g.pk)if(p.w===i){const u=(pt-p.t)/p.d;if(u<0||u>1.25)continue;const hitT=g.hit[p.i],up=hitT!=null?Math.max(0,1-(t-hitT)*3.500):u<1?Math.min(1,Math.min(u*6,(1-u)*6)):0;if(up<=0)continue;x.save();x.beginPath();x.rect(X-w,Y-h*1.2,w*2,h*2.2);x.clip();const s=w/44;if(p.b){x.save();x.translate(X,Y+h*1.9-up*h*1.75);x.scale(s*1.250,s*1.25);put(x,`cr:${mateAn()}:${mateCol()}:0:1`,0,62,.8);x.restore()}else headAt(X,Y+h*1.9-up*h*1.65,s*1.05,{b:hitT!=null,r:hitT!=null?Math.sin(t*40)*.2:Math.sin(t*5+i)*.06});x.restore()}}
      sill(X,Y,w,h)}
    if(ph===1)for(const p of g.th){const u=(pt-p.t)/p.d;if(u<-.35||u>1.6)continue;const[wx,wy]=G.win(p.w);if(u<.15){headAt(wx,wy+4,G.ww/46,{});sill(wx,wy,G.ww,G.wh)}if(u<0)continue;const h=g.hit[p.i];if(h!=null)continue;const e=u*u,X=lerp(wx,p.x*W,u),Y=lerp(wy,p.y*H,u)-Math.sin(Math.min(1,u)*Math.PI)*90;if(u<1){x.save();x.translate(X,Y);x.rotate(u*7+p.i);const s=.35+e*1.55;x.scale(s,s);put(x,'ic:'+p.k,0,0);x.restore();if(u>.35){x.strokeStyle='#ffe27a';x.lineWidth=4;x.globalAlpha=.8;x.beginPath();x.arc(p.x*W,p.y*H,lerp(70,36,u),0,TAU);x.stroke();x.globalAlpha=1}}else if(!p.sp){p.sp=1;g.splat.push({x:p.x*W,y:p.y*H,t,c:p.k==='dyne'?'#ff9636':'#ff8f3c'});snd('splash');buzz(30);g.shk=.7}}
  }else{
    /* král */
    const k=g.kg.find(k=>pt>=k.t-.3&&pt<k.t+KT-.4),n=kneed(),hh=khits();if(hh>g.kh){g.kh=hh;g.shk=1.200;snd('bump');snd('squeak');buzz([40,30,60]);fx.burst(g.kx||W/2,g.ky||H*.4,26,['#ffd23f','#fff','#ff8fa3'],{v:420,s:12})}
    const dead=hh>=n;for(let i=0;i<3;i++){const X=G.x0+G.tw*[.27,.73,.5][i],Y=G.y0+G.rh*[1,1.1,2.75][i],w=G.tw*.17,h=G.rh*.55;win(X,Y,w,h,k&&k.w===i);
      if(k&&k.w===i&&!dead){const u=pt-k.t,up=clamp(Math.min((u+.3)*5,(KT-.5-u)*5),0,1);x.save();x.beginPath();x.rect(X-w-8,Y-h*1.9,w*2+16,h*2.9);x.clip();const s=w/43*1.05,yy=Y+h*1.900-up*h*1.6;g.kx=X;g.ky=yy;const both=has(k.i)&&(mhas(k.i)||!online());headAt(X,yy,s,{b:both,r:both?Math.sin(t*40)*.15:Math.sin(t*3)*.05});x.save();x.translate(X,yy-s*36);x.scale(s,s);withCtx(x,({B,po,el})=>{B(po('M-30 4L-34 -30L-16 -12L0 -36L16 -12L34 -30L30 4Q0 12 -30 4Z'),'#ffd23f',4);for(const q of[-18,0,18])B(el(q,-1,4),q?'#4cc9f0':'#f0525f',2,0)});x.restore();x.restore();
        if(u>.55&&u<1.950){const m=has(k.i),q=mhas(k.i);x.lineWidth=9;x.strokeStyle=INK;x.beginPath();x.arc(X,yy,w*1.05+22*(1-(u-.55)/1.4),0,TAU);x.stroke();x.lineWidth=5;x.strokeStyle='#ffe27a';x.stroke();for(const[i2,c,on]of[[-1,P.col,m],[1,mateCol(),q]]){x.fillStyle=INK;x.beginPath();x.arc(X+i2*26,Y+h+36,19,0,TAU);x.fill();x.fillStyle=on?c:'#ffffff50';x.beginPath();x.arc(X+i2*26,Y+h+36,14,0,TAU);x.fill()}text(m&&!q&&online()?'Čekáme…':'TEĎ OBA!',X,Y-h*1.75,26,'#ffe27a')}}
      sill(X,Y,w,h)}
    for(let i=0;i<n;i++){put(x,'ic:srdce',W/2-(n-1)*17+i*34,top()+54,i<n-hh?.42:.2)}
    if(dead&&!g.fall){g.fall=t;snd('fan');buzz([60,40,60,40,140]);for(let i=0;i<30;i++)fx.burst(Math.random()*W,H*.3+Math.random()*H*.3,3,['#ffd23f','#fff','#ff8fa3','#7bd389'],{v:320})}
  }
  for(const p of [...g.pk,...g.th])if(any(p.i)&&g.hit[p.i]==null){g.hit[p.i]=t;if(p.i<100){const[X,Y]=G.win(p.w);if(p.b){fx.text(X,Y-30,'To je parťák!','#ffb3a0',20);snd('no')}else{fx.burst(X,Y,12,['#fff','#ffe27a'],{v:240});if(mhas(p.i)&&!has(p.i))fx.ring(X,Y,mateCol(),60)}}else{fx.burst(p.x*W,p.y*H,18,['#ff9636','#ffd9a8','#5a9e48'],{v:330,s:12});snd('pop',p.i%8)}}
  for(const s of g.splat){const u=(t-s.t)/2.4;if(u>1)continue;x.globalAlpha=(1-u)*.9;x.fillStyle=s.c;for(let i=0;i<9;i++){const a=i/9*TAU,r=54+((i*37)%30);x.beginPath();x.ellipse(s.x+Math.cos(a)*r*.6,s.y+Math.sin(a)*r*.55+u*40,30,26,0,0,TAU);x.fill()}x.globalAlpha=1}
  fx.draw(dt);screen();
  const tot=ph<1?1-pt/F1:ph<2?1-pt/F2:1-pt/(KN*KT+.8);if(ph===0||ph===1||ph===2)bar(tot,'#ffe27a');if(ph===0&&t>0)text('Patro 1: ťukej na mývaly, ne na parťáka',W/2,H*.91,17);if(ph===1)text('Patro 2: chytej, co po vás házejí',W/2,H*.91,17);if(ph===2&&!g.fall)text('Král: musíte ťuknout oba zároveň',W/2,H*.91,17);
  if(ph===.5||ph===1.500){text(ph<1?'Patro 2':'Král mývalů!',W/2,H*.42,46*Math.min(1,pt*4),'#ffe27a');if(g.lp!==ph){g.lp=ph;snd('ding')}}
  count(t);if(t<-.2)text('Vyžeňte mývaly z věže!',W/2,H*.27,28);
  if(ph===2&&!g.over&&((g.fall&&t-g.fall>1.7)||(!g.fall&&pt>KN*KT+.9))){g.over=1;g.done({type:'tower',ok:!!g.fall,arg:g.arg})}
}
function towerDown(sx,sy){const t=tsec();if(t<0)return;const[ph,pt]=phase(t),G=geo();
  if(ph===0){let b=null;for(const p of g.pk){const u=pt-p.t;if(u<0||u>p.d||any(p.i))continue;const[X,Y]=G.win(p.w);if(Math.abs(X-sx)<G.ww+18&&Math.abs(Y-sy)<G.wh+26)b=p}if(b){g.mine.push(b.i);push();snd('poof');buzz(14);if(!b.b)S.add('shoo',1)}}
  else if(ph===1){let b=null,m=84;for(const p of g.th){const u=(pt-p.t)/p.d;if(u<.1||u>1.05||any(p.i))continue;const[wx,wy]=G.win(p.w),X=lerp(wx,p.x*V.W,u),Y=lerp(wy,p.y*V.H,u)-Math.sin(Math.min(1,u)*Math.PI)*90,d=Math.min(Math.hypot(X-sx,Y-sy),Math.hypot(p.x*V.W-sx,p.y*V.H-sy));if(d<m){m=d;b=p}}if(b){g.mine.push(b.i);push();buzz(14)}}
  else if(ph===2&&!g.fall){const k=g.kg.find(k=>pt>k.t+.5&&pt<k.t+2);if(k&&!has(k.i)&&g.kx&&Math.hypot(g.kx-sx,g.ky-sy)<G.tw*.34){g.mine.push(k.i);push();snd('tap');buzz(20);fx.ring(sx,sy,P.col,70)}}}

/* ---------- rybaření se společnou sítí ---------- */
export function startFish(ses,done){const r=rng(ses.seed+7),f=[];for(let i=0;i<34;i++){const L=r()<.5;f.push({i,t:.5+i*1.250+r()*.8,d:5.500+r()*2.500,L,y:.14+r()*.74,a:.05+r()*.1,w:.6+r()*1.300,k:i%6===4?'j':r()<.1?'z':'f',s:.8+r()*.5,c:['#ff9f43','#ff6b9f','#ffd166','#7bd3f0'][i%4]})}
  g={id:ses.id,start:ses.start+1000,f,mine:[],done,D:44,over:0,hit:{},me:[isHost()?.25:.75,.55],ma:[isHost()?.75:.25,.55],zap:0,dr:false};M.on='fish';fx.a.length=0;live({mh:[],fe:g.me})}
const FA=()=>{const w=Math.min(V.W,V.H*.62);return{x:(V.W-w)/2,y:V.H*.12,w,h:V.H*.8}};
const fpos=(q,t)=>{const u=(t-q.t)/q.d;if(u<0||u>1)return null;const X=q.L?lerp(-.14,1.14,u):lerp(1.14,-.14,u);return[X,q.y+Math.sin(t*q.w+q.i)*q.a,u]};
function fishDraw(dt){const t=tsec(),{W,H}=V,A=FA();screen();const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#4cc3e0');bg.addColorStop(1,'#1f7fb0');x.fillStyle=bg;x.fillRect(0,0,W,H);
  x.strokeStyle='#ffffff';x.lineWidth=3;x.lineCap='round';for(let i=0;i<34;i++){const X=(i*83+Math.sin(t*.5+i)*18)%W,Y=(i*59+t*7)%H;x.globalAlpha=.12+.1*Math.sin(t+i);x.beginPath();x.moveTo(X-16,Y);x.quadraticCurveTo(X-8,Y-7,X,Y);x.quadraticCurveTo(X+8,Y-7,X+16,Y);x.stroke()}x.globalAlpha=1;for(let i=0;i<9;i++){x.fillStyle='#ffffff18';x.beginPath();x.ellipse((i*151)%W,(i*233)%H,60,24,0,0,TAU);x.fill()}
  const fe=mp().fe;if(online()&&Array.isArray(fe)&&fe.every(Number.isFinite)){g.ma[0]=lerp(g.ma[0],clamp(fe[0],0,1),Math.min(1,dt*9));g.ma[1]=lerp(g.ma[1],clamp(fe[1],0,1),Math.min(1,dt*9))}
  const p2=q=>[A.x+q[0]*A.w,A.y+q[1]*A.h],a=p2(g.me),b=p2(g.ma),len=Math.hypot(a[0]-b[0],a[1]-b[1]),tight=len<A.w*.72,zap=t<g.zap;
  for(const q of g.f){const gone=any(q.i);if(gone&&g.hit[q.i]==null){const p=fpos(q,t)||[.5,.5];g.hit[q.i]=t;const[X,Y]=p2(p);if(q.k==='j'){snd('no');fx.text(X,Y-30,'Medúza!','#ffb3e0',26);g.zap=t+1.6;buzz(60)}else{snd('pop',Object.keys(g.hit).length%10);snd('splash');fx.burst(X,Y,16,['#fff','#bff0f5'],{up:1,v:300,k:'ci'});fx.icon(X,Y,q.k==='z'?'mince':'ryba',1,{s:.6,v:170});if(q.k==='z')S.add('mince',4)}}
    if(gone)continue;const p=fpos(q,t);if(!p)continue;const[X,Y]=p2(p);x.save();x.translate(X,Y);if(q.k==='j'){x.globalAlpha=.92;withCtx(x,({B,po,L,eyes})=>{const s=Math.sin(t*4+q.i)*3;L(`M-14 6Q-18 ${22+s} -12 34M0 8Q4 ${24-s} -2 38M14 6Q18 ${22+s} 12 34`,'#f3a6e0',5);B(po(`M-26 8Q-28 -26 0 -28Q28 -26 26 8Q13 ${2+s} 0 8Q-13 ${2+s} -26 8Z`),'#f7b8ea',4);eyes(0,-8,9,3.500)})}
      else{const z=q.k==='z';x.scale(q.L?-q.s:q.s,q.s);x.rotate(Math.cos(t*q.w+q.i)*.2);withCtx(x,({B,po,F,el})=>{const w=Math.sin(t*12+q.i)*7;x.globalAlpha=.25;F(el(4,26,24,8),'#0b3a5a');x.globalAlpha=1;B(po(`M18 0L36 ${-13+w}Q32 0 36 ${13+w}Z`),z?'#ffd23f':q.c,4);B(po('M-28 0Q-14 -21 8 -16Q22 -10 24 0Q22 12 8 17Q-14 21 -28 0Z'),z?'#ffe27a':q.c,4);F(po('M-3 -17Q5 0 -3 17L6 17Q14 0 6 -17Z'),'#fff',.6);F(el(-14,-3,4),INK);F(el(-15,-4.500,1.500),'#fff')})}x.restore();
    if(t>0&&t<g.D&&!zap&&tight){const vx=b[0]-a[0],vy=b[1]-a[1],L2=vx*vx+vy*vy||1,k=clamp(((X-a[0])*vx+(Y-a[1])*vy)/L2,0,1),d=Math.hypot(a[0]+vx*k-X,a[1]+vy*k-Y);if(d<25*q.s){g.mine.push(q.i);push()}}}
  /* síť */
  const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2+Math.max(0,60-len*.1);for(const[c,w]of[[INK,13],[zap?'#ff8fd6':tight?'#fff6e4':'#ff8f7a',7]]){x.strokeStyle=c;x.lineWidth=w;x.globalAlpha=tight||w>10?1:.6;x.setLineDash(tight?[]:[12,12]);x.beginPath();x.moveTo(...a);x.quadraticCurveTo(mx,my,...b);x.stroke()}x.setLineDash([]);x.globalAlpha=1;for(let i=1;i<9;i++){const u=i/9,X=(1-u)*(1-u)*a[0]+2*u*(1-u)*mx+u*u*b[0],Y=(1-u)*(1-u)*a[1]+2*u*(1-u)*my+u*u*b[1];x.fillStyle=INK;x.beginPath();x.arc(X,Y,8,0,TAU);x.fill();x.fillStyle=i%2?'#f0525f':'#fff';x.beginPath();x.arc(X,Y,5,0,TAU);x.fill()}
  const boat=(p,an,col)=>{x.save();x.translate(p[0],p[1]+Math.sin(t*3+p[0])*3);x.scale(.62,.62);put(x,`cr:${an}:${col}:0:0`,0,-4,.9);withCtx(x,({B,po,el})=>{x.fillStyle='#0b3a5a40';x.beginPath();x.ellipse(0,34,70,16,0,0,TAU);x.fill();B(po('M-62 -10Q0 8 62 -10Q52 32 0 34Q-52 32 -62 -10Z'),col,5)});x.restore()};boat(b,mateAn(),mateCol());boat(a,P.an,P.col);
  fx.draw(dt);screen();const n=g.f.filter(q=>q.k!=='j'&&g.hit[q.i]!=null).length;bar(1-t/g.D,'#ffe27a',t>=0?'Úlovek '+n:null);count(t);if(t<3)text('Táhni loďku. Chytá síť mezi vámi!',W/2,H*.91,18);else if(!tight)text('Moc daleko od sebe!',W/2,H*.91,20,'#ffb3a0');
  if(T()-(g.lp||0)>95){g.lp=T();live({fe:g.me.map(v=>Math.round(v*1000)/1000)})}
  if(t>g.D+.6&&!g.over){g.over=1;g.done({type:'fish',n})}}
const fishMove=(sx,sy)=>{const A=FA();g.me=[clamp((sx-A.x)/A.w,.06,.94),clamp((sy-A.y)/A.h,.04,.96)]};

/* ---------- obří dort: hráči se po vrstvách střídají ---------- */
const CL=24;
export function startCake(ses,done){const r=rng(ses.seed+3);g={id:ses.id,start:ses.start+1200,mine:[],done,over:0,first:isHost()?0:1,w:Array.from({length:CL},()=>1.500+r()*.7),dir:Array.from({length:CL},()=>r()<.5?-1:1),col:Array.from({length:CL},()=>Math.floor(r()*5)),cam:0,seen:0,fall:[]};M.on='cake';fx.a.length=0;live({mh:[]})}
/* hod: číslo vrstvy, poloha, čas; všechno ostatní se dopočítá stejně na obou telefonech */
const drops=()=>{const m=arr(g.mine),o=online()?arr(mp().mh):[],r={};for(const a of[m,o])for(let i=0;i+2<a.length;i+=3)r[a[i]]??=[a[i+1]/1000,a[i+2]];return r};
export function cakeState(){const d=drops();let w=1,cx=0,lives=3,h=[],perf=0,t0=g.start,i=0;for(;i<CL&&lives>0;i++){const q=d[i];if(!q)break;const off=q[0]-cx,a=Math.abs(off);t0=q[1]+380;if(a<.07){perf++;h.push({x:cx,w:Math.min(1,w+.04),p:1,i});w=Math.min(1,w+.04)}else if(a>=w*.92){lives--;h.push({miss:1,x:q[0],w,i})}else{const nw=w-a;const nx=cx+off/2;h.push({x:nx,w:nw,p:0,i,cut:off});w=nw;cx=nx}}return{i,w,cx,lives,h,perf,t0,end:lives<=0||i>=CL}}
const cakeX=(s,t)=>Math.sin((t-s.t0)/1000*g.w[s.i]*1.400+(g.dir[s.i]>0?0:Math.PI))*1.150;
function cakeDraw(dt){const{W,H}=V,t=tsec(),s=cakeState(),U=W*.3,lh=Math.min(46,H*.056),good=s.h.filter(q=>!q.miss),base=H*.8;g.cam=lerp(g.cam,Math.max(0,good.length-6)*lh,Math.min(1,dt*4));screen();
  const sk=x.createLinearGradient(0,0,0,H);sk.addColorStop(0,'#8a6bf0');sk.addColorStop(.6,'#ff9ecf');sk.addColorStop(1,'#ffe0b0');x.fillStyle=sk;x.fillRect(0,0,W,H);for(let i=0;i<12;i++){x.fillStyle=i%2?'#ffffff16':'#ffffff00';x.beginPath();x.moveTo(W/2,base);x.arc(W/2,base,H*1.2,i/12*TAU+t*.05,(i+1)/12*TAU+t*.05);x.fill()}
  for(let i=0;i<9;i++){x.fillStyle=(i+Math.floor(t*2))%2?'#ffe27a':'#fff';x.beginPath();x.arc(W*(i+.5)/9,H*.115+Math.sin(i*.8)*8,6,0,TAU);x.fill()}
  const Y=n=>base-n*lh+g.cam;const CC=[['#c98743','#fff0d2'],['#ff8fb1','#fff'],['#7a4a34','#ffd9b0'],['#ffd166','#fff'],['#8fd6a8','#fff']];
  withCtx(x,({B,rr,po,el,F})=>{B(el(W/2,Y(0)+13,U*.78,17),'#fff',5);B(rr(W/2-15,Y(0)+18,30,H,4),'#d9d2ea',5);
    const layer=(X,y,w,c,al=1)=>{x.globalAlpha=al;const ww=Math.max(10,w*U);B(rr(X-ww/2,y-lh,ww,lh,9),CC[c][0],4.500);const n=Math.max(2,Math.round(ww/26)),q=new Path2D;q.moveTo(X-ww/2-2,y-lh);q.lineTo(X+ww/2+2,y-lh);for(let i=n;i>0;i--){const a=X-ww/2+ww*i/n,b=X-ww/2+ww*(i-1)/n;q.quadraticCurveTo((a+b)/2+(a-b)*.3,y-lh+lh*(.62+(i%2)*.2),b,y-lh+4)}q.closePath();B(q,CC[c][1],3.500,.1);x.globalAlpha=1};
    good.forEach((q,n)=>{const wb=q.i===s.i-1&&T()-s.t0<0?Math.sin((T()-s.t0)*.03)*.02:0;layer(W/2+(q.x+wb)*U,Y(n),q.w,g.col[q.i])});
    for(const q of s.h)if(q.miss||q.cut){const u=(T()-(drops()[q.i]?.[1]||0))/900;if(u>=0&&u<1){const n=s.h.filter(z=>!z.miss&&z.i<q.i).length;if(q.miss)layer(W/2+q.x*U,Y(n)+u*u*H*.7,q.w,g.col[q.i],1-u);else{const cw=Math.abs(q.cut);layer(W/2+(q.x+Math.sign(q.cut)*(q.w/2+cw/2))*U+Math.sign(q.cut)*u*70,Y(n)+u*u*H*.6,cw,g.col[q.i],1-u)}}}
    if(!s.end&&t>0&&T()>s.t0-120){const X=W/2+cakeX(s,T())*U,y=Y(good.length)-lh*1.700,me=(s.i+g.first)%2===0;x.strokeStyle=INK;x.lineWidth=4;x.beginPath();x.moveTo(X,0);x.lineTo(X,y-lh);x.stroke();layer(X,y,s.w,g.col[s.i]);x.globalAlpha=.18;x.fillStyle='#fff';x.fillRect(X-s.w*U/2,y,s.w*U,Y(good.length)-y);x.globalAlpha=1}
    if(s.i>=CL&&s.lives>0){x.save();x.translate(W/2+s.cx*U,Y(good.length)-22);x.scale(1.1,1.100);x.restore();put(x,'ic:jahody',W/2+s.cx*U,Y(good.length)-26,.95)}});
  if(s.h.length>g.seen){const q=s.h[s.h.length-1],n=good.length,X=W/2+q.x*U,y=Y(n-1)-lh/2;g.seen=s.h.length;if(q.miss){snd('lose');buzz([50,40,50]);fx.text(W/2,H*.4,'Ajaj!','#ffb3a0',36)}else if(q.p){snd('ding');snd('pop',Math.min(10,s.perf));buzz(25);fx.burst(X,y,20,['#ffe27a','#fff','#ff8fb1'],{v:330});fx.text(W/2,y-60,'Přesně!','#ffe27a',34)}else{snd('land');buzz(12);fx.burst(X,y,7,['#fff','#ffd9b0'],{v:170})}}
  fx.draw(dt);screen();const me=(s.i+g.first)%2===0;for(let i=0;i<3;i++)put(x,'ic:srdce',W/2-36+i*36,top()+18,i<s.lives?.44:.2);text(pl(good.length,'patro','patra','pater'),W/2,top()+56,30);
  if(!s.end&&t>0){const lb=me?'Ťukni ty!':'Teď '+mateName();x.font='21px "Titan One",Rubik';const tw=Math.min(W*.6,x.measureText(lb).width),bw=tw+70,bx=W/2-bw/2,y=H*.9;x.fillStyle=INK;x.beginPath();x.roundRect(bx-4,y-30,bw+8,60,30);x.fill();x.fillStyle=me?'#ffe27a':'#fff6e4';x.beginPath();x.roundRect(bx,y-26,bw,52,26);x.fill();x.save();x.translate(bx+29,y+2);x.scale(.4,.4);x.translate(0,90);drawHead(x,me?P.an:mateAn(),{});x.restore();x.fillStyle=INK;x.textAlign='left';x.textBaseline='middle';x.font='21px "Titan One",Rubik';x.fillText(lb,bx+56,y+1,tw)}
  count(t);if(t<-.2)text('Pokládejte patra přesně na sebe',W/2,H*.27,24);
  if(s.end&&!g.over){g.over=1;if(s.lives>0){snd('fan')}setTimeout(()=>g?.done({type:'cake',n:good.length,perf:s.perf,full:s.lives>0?1:0}),1900)}}
function cakeDown(){const t=tsec(),s=cakeState();if(t<0||s.end||(s.i+g.first)%2||T()<s.t0+120)return;g.mine.push(s.i,Math.round(cakeX(s,T())*1000),Math.round(T()));if(g.mine.length>87)g.mine.splice(0,3);live({mh:g.mine});snd('whoosh')}

/* ---------- poklady: jeden ví sloupec, druhý řádek ---------- */
const DA=['liska','zajic','medved','kocka','zaba'],DF=['mrkev','jahody','dyne','chleb','ryba'],DT=62;
export function startDig(ses,done){const r=rng(ses.seed+21),sh=a=>{a=[...a];for(let i=a.length;i-->1;){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};g={id:ses.id,start:ses.start+1200,rd:Array.from({length:40},()=>({c:sh(DA),r:sh(DF),x:Math.floor(r()*5),y:Math.floor(r()*5)})),mine:[],done,over:0,role:isHost()?0:1,lock:0,open:null,seen:0,holes:[]};M.on='dig';fx.a.length=0;live({mh:[]})}
const solved=()=>{let n=0;const a=new Set([...g.mine,...mateHits()]);while(a.has(n))n++;return n};
const DG=()=>{const s=Math.min(V.W-76,V.H*.52),c=s/5;return{x:(V.W-s)/2+22,y:V.H*.33,c}};
function digDraw(dt){const{W,H}=V,t=tsec(),n=solved(),q=g.rd[n%40],G=DG(),c=G.c;screen();const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#ffe9b0');bg.addColorStop(1,'#f0c67a');x.fillStyle=bg;x.fillRect(0,0,W,H);for(let i=0;i<60;i++){x.fillStyle=i%2?'#e0b46a':'#fff3cf';x.globalAlpha=.6;x.beginPath();x.ellipse((i*97)%W,(i*151)%H,9,4,0,0,TAU);x.fill()}x.globalAlpha=1;
  if(n>g.seen){const p=g.rd[(n-1)%40];g.seen=n;g.open={x:p.x,y:p.y,t};snd('fan');buzz([20,30,50]);const X=G.x+(p.x+.5)*c,Y=G.y+(p.y+.5)*c;fx.burst(X,Y,26,['#ffd23f','#fff','#ff8fa3','#7bd389'],{v:380});fx.icon(X,Y,'mince',4,{v:220,s:.45});S.add('dig',g.mine.includes(n-1)?1:0);g.holes=[]}
  const flip=g.open&&t-g.open.t<.75;
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){const X=G.x+i*c,Y=G.y+j*c;x.fillStyle=INK;x.beginPath();x.roundRect(X+3,Y+3,c-6,c-6,14);x.fill();x.fillStyle=(i+j)%2?'#f7d389':'#ffe3a3';x.beginPath();x.roundRect(X+7,Y+7,c-14,c-14,11);x.fill();x.fillStyle='#fff6';x.beginPath();x.roundRect(X+10,Y+9,c-20,6,3);x.fill();if(g.holes.includes(i*5+j)){x.fillStyle='#a9744f';x.beginPath();x.ellipse(X+c/2,Y+c/2+3,c*.27,c*.18,0,0,TAU);x.fill();x.fillStyle='#7a5240';x.beginPath();x.ellipse(X+c/2,Y+c/2+6,c*.2,c*.11,0,0,TAU);x.fill()}
    if(flip&&g.open.x===i&&g.open.y===j){const u=(t-g.open.t)/.75;x.save();x.translate(X+c/2,Y+c*.78-Math.sin(u*Math.PI)*16);const z=c/62*back(Math.min(1,u*2.500));x.scale(z,z);put(x,'nat:truhla',0,0);x.restore()}}
  const cq=flip?g.rd[(n-1)%40]:q;for(let i=0;i<5;i++){x.fillStyle=INK;x.beginPath();x.arc(G.x+(i+.5)*c,G.y-c*.44,c*.4,0,TAU);x.fill();x.fillStyle='#d3f2fb';x.beginPath();x.arc(G.x+(i+.5)*c,G.y-c*.44,c*.34,0,TAU);x.fill();x.save();x.translate(G.x+(i+.5)*c,G.y-c*.44);const z=c/165;x.scale(z,z);x.translate(0,90);drawHead(x,cq.c[i],{});x.restore();x.fillStyle=INK;x.beginPath();x.arc(G.x-c*.36,G.y+(i+.5)*c,c*.34,0,TAU);x.fill();x.fillStyle='#fff6e4';x.beginPath();x.arc(G.x-c*.36,G.y+(i+.5)*c,c*.29,0,TAU);x.fill();put(x,'ic:'+cq.r[i],G.x-c*.36,G.y+(i+.5)*c,c/118)}
  fx.draw(dt);screen();
  if(t>0&&!flip&&t<DT){x.fillStyle=INK;x.beginPath();x.roundRect(W/2-92,H*.075+14,184,H*.115,24);x.fill();x.fillStyle='#fff';x.beginPath();x.roundRect(W/2-86,H*.075+20,172,H*.115-12,19);x.fill();const y=H*.075+14+H*.0575,z=1+Math.sin(t*5)*.05;if(g.role===0){x.save();x.translate(W/2+38,y);x.scale(.56*z,.56*z);x.translate(0,90);drawHead(x,q.c[q.x],{});x.restore()}else put(x,'ic:'+q.r[q.y],W/2+38,y,.95*z);x.font='700 16px Rubik';x.textAlign='center';x.fillStyle=INK;x.fillText('Řekni',W/2-40,y-9);x.fillText('nahlas:',W/2-40,y+12)}
  bar(1-t/DT,'#ffe27a',null);text('Poklady '+n,W/2,G.y+c*5+32,28);if(t<g.lock)text('Vedle!',W/2,G.y+c*5+64,22,'#ffb3a0');else if(t>0&&n<2){text('Ťukni tam, kde se potká',W/2,G.y+c*5+72,19);text('tvoje a parťákova nápověda',W/2,G.y+c*5+98,19)}
  count(t);if(t<-.2)text('Každý zná jen půlku!',W/2,H*.25,30);
  if(t>DT+.4&&!g.over){g.over=1;g.done({type:'dig',n})}}
function digDown(sx,sy){const t=tsec();if(t<0||t>DT||t<g.lock||(g.open&&t-g.open.t<.75))return;const G=DG(),i=Math.floor((sx-G.x)/G.c),j=Math.floor((sy-G.y)/G.c);if(i<0||j<0||i>4||j>4)return;const n=solved(),q=g.rd[n%40];if(q.x===i&&q.y===j){g.mine.push(n);push()}else if(!g.holes.includes(i*5+j)){g.holes.push(i*5+j);g.lock=t+1.300;snd('no');buzz(40);fx.burst(sx,sy,12,['#c98f5c','#ffe3a3'],{up:1,v:240})}}

export const gdown=(id,sx,sy)=>{if(M.on==='fog'){fogDown(sx,sy);return}if(!g)return;if(M.on==='night')nightDown(sx,sy);else if(M.on==='tower')towerDown(sx,sy);else if(M.on==='cake')cakeDown();else if(M.on==='dig')digDown(sx,sy);else if(M.on==='fish'){g.dr=true;g.dx=sx;g.dy=sy;g.d0=[...g.me]}};
export const gmove=(id,sx,sy)=>{if(M.on==='fog')fogMove(sx,sy);else if(g&&M.on==='fish'&&g.dr){const A=FA();g.me=[clamp(g.d0[0]+(sx-g.dx)/A.w*1.15,.06,.94),clamp(g.d0[1]+(sy-g.dy)/A.h*1.15,.04,.96)]}};
export const gup=()=>{if(M.on==='fog')fogUp();if(g)g.dr=false};
export const gdraw=dt=>{if(M.on==='fog')fogDraw(dt);else if(M.on==='night')nightDraw(dt);else if(M.on==='tower')towerDraw(dt);else if(M.on==='fish')fishDraw(dt);else if(M.on==='cake')cakeDraw(dt);else if(M.on==='dig')digDraw(dt)};
export const G=()=>g;
export const debug={state,rPos,phase,geo};
