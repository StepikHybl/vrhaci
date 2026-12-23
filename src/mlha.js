// Plavba v mlze: jeden vidí celou mapu, druhý jen kousek kolem lodi. Domlouvají se nahlas, zpoždění proto nevadí.
import {TAU,rng} from './data.js';
import {put,withCtx,drawHead,INK,CREAM} from './art.js';
import {P,T,online,mp,live,isHost,mateName} from './link.js';
import {V,x,clamp,lerp,ease,screen,text,FX} from './view.js';
import {hand} from './world.js';
import {snd,buzz} from './audio.js';
const MW=9,MH=13,RT=44,GAP=4.2,R0=1.75;
let g=null;const fx=new FX();
function sea(seed){const r=rng(seed),o=[],far=(X,Y,d)=>o.every(q=>Math.hypot(q.x-X,q.y-Y)>d+q.r)&&Math.hypot(X-MW/2,Y-MH+1.4)>1.9;
  const add=(k,n,rr,d)=>{for(let i=0,t=0;i<n&&t<500;t++){const X=.9+r()*(MW-1.8),Y=.9+r()*(MH-1.8);if(far(X,Y,d)){o.push({k,x:X,y:Y,r:rr,p:r()*6});i++}}};add('vir',2,.75,1);add('skala',11,.5,.55);add('perla',11,.3,.45);add('truhla',1,.4,.6);return o.map((q,i)=>({...q,i}))}
export function startFog(ses,done){g={id:ses.id,start:ses.start+1200,maps:[sea(ses.seed+31),sea(ses.seed+77)],done,mine:[],b:{x:MW/2,y:MH-1.4,a:-Math.PI/2,v:0},rd:0,over:0,dr:null,seen:new Set,buoy:null,hurt:0,wake:[]};fx.a.length=0;live({mh:[],mb:null,fb:null})}
export const stopFog=()=>{g=null;live({mb:null,fb:null})};
const helm=()=>(g.rd===0)===isHost(),arr=a=>Array.isArray(a)?a.filter(Number.isFinite).slice(0,60):[];
const got=()=>new Set([...g.mine,...(online()?arr(mp().mh):[])]);
const phase=t=>t<RT?[0,t]:t<RT+GAP?[.5,t-RT]:[1,t-RT-GAP];
const box=()=>{const s=Math.min((V.W-28)/MW,(V.H*.74)/MH);return{s,x:(V.W-s*MW)/2,y:V.H*.135}};
const boat=(X,Y,a,s)=>withCtx(x,({B,po,rr,L})=>{x.save();x.translate(X,Y);x.scale(s,s);x.rotate(Math.sin(V.t*3)*.05);const f=Math.cos(a)<0?-1:1;x.scale(f,1);B(po('M-34 4L34 4Q28 24 14 24L-16 24Q-28 24 -34 4Z'),'#ff8f5a',4.500);L('M0 4L0 -40',INK,6);B(po('M4 -38Q32 -20 28 -4L4 -4Z'),'#fff6e4',4);B(po('M-4 -32Q-22 -18 -20 -6L-4 -6Z'),'#ffd166',4);x.restore()});
const thing=(q,X,Y,s,t)=>{const u=s/100;if(q.k==='skala')put(x,'nat:balvan',X,Y+26*u,u*1.05);else if(q.k==='perla'){const y=Y+Math.sin(t*3+q.p)*4*u;x.fillStyle=INK;x.beginPath();x.arc(X,y,22*u,0,TAU);x.fill();x.fillStyle='#fdf3ff';x.beginPath();x.arc(X,y,17*u,0,TAU);x.fill();x.fillStyle='#ffc2e6';x.beginPath();x.arc(X+4*u,y+5*u,10*u,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(X-6*u,y-6*u,5*u,0,TAU);x.fill()}else if(q.k==='truhla')put(x,'nat:truhla',X,Y+24*u,u*(.95+.05*Math.sin(t*4)));else{x.save();x.translate(X,Y);x.rotate(-t*1.6);for(let i=0;i<3;i++){x.rotate(TAU/3);x.strokeStyle=i%2?'#ffffffb0':'#1f6f9ab0';x.lineWidth=8*u;x.lineCap='round';x.beginPath();x.arc(10*u,0,46*u,.2,2.300);x.stroke();x.beginPath();x.arc(6*u,0,24*u,.5,2.600);x.stroke()}x.restore()}};
function water(t,ox,oy,s){const{W,H}=V,bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#4fb7d6');bg.addColorStop(1,'#2f86b8');x.fillStyle=bg;x.fillRect(0,0,W,H);x.strokeStyle='#fff';x.lineCap='round';x.lineWidth=Math.max(1.500,s*.045);for(let i=-1;i<Math.ceil(W/s)+1;i++)for(let j=-1;j<Math.ceil(H/s)+1;j++){const a=Math.floor(i+ox),b=Math.floor(j+oy),h=Math.abs(Math.sin(a*127.1+b*311.7)*43758.5)%1;x.globalAlpha=.1+.18*Math.max(0,Math.sin(t*.8+h*6));const X=(a+h*.7-ox)*s,Y=(b+(h*7%1)*.7-oy)*s,l=(.14+h*.14)*s;x.beginPath();x.moveTo(X-l,Y);x.quadraticCurveTo(X-l*.5,Y-l*.5,X,Y);x.quadraticCurveTo(X+l*.5,Y-l*.5,X+l,Y);x.stroke()}x.globalAlpha=1}
let last=0;
function sail(dt,t){const b=g.b,M=g.maps[g.rd],G=got();let vx=0,vy=0;if(g.dr){const dx=g.dr[0]-V.W/2,dy=g.dr[1]-V.H*.52,d=Math.hypot(dx,dy);if(d>16){const v=Math.min(1,d/90)*1.75;vx=dx/d*v;vy=dy/d*v}}
  b.vx=lerp(b.vx||0,vx,Math.min(1,dt*2.6));b.vy=lerp(b.vy||0,vy,Math.min(1,dt*2.6));
  for(const q of M){const dx=b.x-q.x,dy=b.y-q.y,d=Math.hypot(dx,dy)||.01;if(q.k==='vir'){if(d<1.7){const f=(1.7-d)*1.150;b.vx+=(-dx/d*.55-dy/d)*f*dt*2.4;b.vy+=(-dy/d*.55+dx/d)*f*dt*2.4}}else if(q.k==='skala'){if(d<.78){b.x=q.x+dx/d*.8;b.y=q.y+dy/d*.8;b.vx=dx/d*2.2;b.vy=dy/d*2.2;if(t>g.hurt){g.hurt=t+.8;snd('bump');buzz(45);g.sh=1;fx.burst(V.W/2,V.H*.52,14,['#fff','#bff0f5'],{up:1,v:300,k:'ci',s:13})}}}else if(d<.72&&!G.has(g.rd*100+q.i)){g.mine.push(g.rd*100+q.i);live({mh:g.mine})}}
  b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<.4||b.x>MW-.4)b.vx*=-.6;if(b.y<.4||b.y>MH-.4)b.vy*=-.6;b.x=clamp(b.x,.4,MW-.4);b.y=clamp(b.y,.4,MH-.4);if(Math.hypot(b.vx,b.vy)>.15)b.a=Math.atan2(b.vy,b.vx);
  if(T()-last>140){last=T();live({mb:[b.x,b.y,b.a,g.rd].map(v=>Math.round(v*100)/100)})}}
export function fogDraw(dt){
  const{W,H}=V,t=(T()-g.start)/1000,[ph,pt]=phase(t),top=Math.max(12,V.safe||0),rd=ph===1?1:ph===.5?(pt>GAP/2?1:0):0;if(rd!==g.rd){g.rd=rd;g.b={x:MW/2,y:MH-1.4,a:-1.57,vx:0,vy:0};g.dr=null;g.buoy=null;live({mb:null,fb:null});snd('swap');buzz([30,40,30])}
  const H0=helm(),M=g.maps[g.rd],G=got(),run=t>=0&&ph!==.5&&pt<RT,m=mp().mb;screen();
  /* nové úlovky ohlásí obě strany */
  for(const k of G)if(!g.seen.has(k)){g.seen.add(k);const q=g.maps[Math.floor(k/100)]?.[k%100];if(!q||Math.floor(k/100)!==g.rd)continue;snd(q.k==='truhla'?'fan':'coins');buzz(20);const s=g.scr?.(q.x,q.y)||[W/2,H/2];fx.burst(s[0],s[1],18,['#fff','#ffc2e6','#ffe27a'],{v:280,s:10});fx.text(s[0],s[1]-30,q.k==='truhla'?'Truhla! +4':'Perla!','#ffe27a',28)}
  if(H0){if(run)sail(dt,t);const b=g.b,s=Math.min(W,H*.62)/(R0*2*1.120),cx=W/2,cy=H*.52,ox=b.x-cx/s,oy=b.y-cy/s;g.scr=(X,Y)=>[(X-ox)*s,(Y-oy)*s];
    g.sh=Math.max(0,(g.sh||0)-dt*2);if(g.sh&&!V.calm)x.translate((Math.random()-.5)*14*g.sh,(Math.random()-.5)*14*g.sh);water(t,ox,oy,s);
    x.fillStyle='#ffe9b8';for(const[a,b2,c,d]of[[-9,-9,9,MH+18],[MW,-9,9,MH+18],[-9,-9,MW+18,9],[-9,MH,MW+18,9]]){const[X,Y]=g.scr(a,b2);x.fillRect(X,Y,c*s,d*s)}
    for(const q of M){if(G.has(g.rd*100+q.i))continue;const[X,Y]=g.scr(q.x,q.y);if(Math.hypot(X-cx,Y-cy)<s*3)thing(q,X,Y,s,t)}
    if(Math.hypot(b.vx||0,b.vy||0)>.5&&Math.random()<.5)fx.burst(cx-Math.cos(b.a)*26,cy+16-Math.sin(b.a)*20,1,['#ffffffb0'],{v:40,g:0,k:'ci',s:13,l:.9});boat(cx,cy,b.a,s/120);
    /* mlha s dírou kolem lodi */
    const fr=s*R0,gr=x.createRadialGradient(cx,cy,fr*.55,cx,cy,fr*1.050);gr.addColorStop(0,'#e9f3f800');gr.addColorStop(.7,'#e9f3f8b0');gr.addColorStop(1,'#e9f3f8');x.fillStyle=gr;x.fillRect(-20,-20,W+40,H+40);for(let i=0;i<9;i++){const a=i/9*TAU+t*.09,r=fr*(1.12+.1*Math.sin(t*.7+i*2));x.fillStyle=i%2?'#ffffff':'#dbe9f1';x.globalAlpha=.75;x.beginPath();x.ellipse(cx+Math.cos(a)*r*1.05,cy+Math.sin(a)*r*1.05,fr*.36,fr*.24,0,0,TAU);x.fill()}x.globalAlpha=1;
    /* bójka od navigátora prosvítá mlhou */
    const f=mp().fb;if(Array.isArray(f)&&f.every(Number.isFinite)&&f[3]===g.rd&&T()-f[2]<7000&&T()-f[2]>-3000){if(f[2]!==g.lf){g.lf=f[2];snd('ding')}const[X,Y]=g.scr(f[0],f[1]),d=Math.hypot(X-cx,Y-cy),k=Math.min(1,(fr*.98)/Math.max(1,d)),bx=cx+(X-cx)*k,by=cy+(Y-cy)*k,p=1+.12*Math.sin(t*9);const gg=x.createRadialGradient(bx,by,0,bx,by,60);gg.addColorStop(0,'#ff8a5acc');gg.addColorStop(1,'#ff8a5a00');x.fillStyle=gg;x.fillRect(bx-60,by-60,120,120);if(k<1){x.save();x.translate(bx,by);x.rotate(Math.atan2(Y-cy,X-cx));x.scale(p,p);x.fillStyle=INK;x.beginPath();x.moveTo(26,0);x.lineTo(-14,-22);x.lineTo(-6,0);x.lineTo(-14,22);x.fill();x.fillStyle='#ff7a4a';x.beginPath();x.moveTo(17,0);x.lineTo(-8,-13);x.lineTo(-2,0);x.lineTo(-8,13);x.fill();x.restore()}else buoy(bx,by,t,1)}
    if(run&&!g.dr&&(b.vx||0)**2+(b.vy||0)**2<.02){hand(cx+Math.sin(t*2)*60,cy+70,.8)}
  }else{const b=box();water(t,0,0,b.s);g.scr=(X,Y)=>[b.x+X*b.s,b.y+Y*b.s];x.fillStyle=INK;x.beginPath();x.roundRect(b.x-9,b.y-9,b.s*MW+18,b.s*MH+18,22);x.fill();x.fillStyle='#ffe9b8';x.beginPath();x.roundRect(b.x-5,b.y-5,b.s*MW+10,b.s*MH+10,18);x.fill();x.save();x.beginPath();x.roundRect(b.x+3,b.y+3,b.s*MW-6,b.s*MH-6,14);x.clip();x.fillStyle='#6cc9e2';x.fillRect(b.x,b.y,b.s*MW,b.s*MH);x.strokeStyle='#ffffff38';x.lineWidth=2;for(let i=1;i<3;i++){x.beginPath();x.moveTo(b.x+i*b.s*MW/3,b.y);x.lineTo(b.x+i*b.s*MW/3,b.y+b.s*MH);x.stroke()}for(let i=1;i<4;i++){x.beginPath();x.moveTo(b.x,b.y+i*b.s*MH/4);x.lineTo(b.x+b.s*MW,b.y+i*b.s*MH/4);x.stroke()}
    for(const q of M)if(!G.has(g.rd*100+q.i)){const[X,Y]=g.scr(q.x,q.y);thing(q,X,Y,b.s,t)}
    if(Array.isArray(m)&&m.every(Number.isFinite)&&m[3]===g.rd){const q=g.nb||={x:m[0],y:m[1]};if(Math.hypot(q.x-m[0],q.y-m[1])>3){q.x=m[0];q.y=m[1]}q.x=lerp(q.x,m[0],Math.min(1,dt*5));q.y=lerp(q.y,m[1],Math.min(1,dt*5));q.a=m[2]}else g.nb={x:MW/2,y:MH-1.4,a:-1.57};const[X,Y]=g.scr(g.nb.x,g.nb.y);x.strokeStyle='#fff';x.lineWidth=3;x.setLineDash([7,6]);x.lineDashOffset=-t*14;x.beginPath();x.arc(X,Y,b.s*R0*.8,0,TAU);x.stroke();x.setLineDash([]);boat(X,Y,g.nb.a,b.s/85);
    if(g.buoy&&g.buoy.r===g.rd&&T()-g.buoy.t<7000){const[a,c]=g.scr(g.buoy.x,g.buoy.y);buoy(a,c,t,.8)}x.restore();
    if(run&&pt<9)text('Raď nahlas a ťuknutím shoď bójku',W/2,b.y+b.s*MH+32,18)}
  fx.draw(dt);screen();
  const n=[...G].reduce((s,k)=>s+(g.maps[Math.floor(k/100)]?.[k%100]?.k==='truhla'?4:1),0);x.fillStyle=INK;x.beginPath();x.roundRect(60,top+3,W-120,22,11);x.fill();x.fillStyle='#ffffff30';x.beginPath();x.roundRect(64,top+7,W-128,14,7);x.fill();if(t>0&&ph!==.5){x.fillStyle='#ffc2e6';x.beginPath();x.roundRect(64,top+7,Math.max(14,(W-128)*clamp(1-pt/RT,0,1)),14,7);x.fill()}text('Perly '+n,W/2,top+46,24);
  if(t<0){const c=Math.ceil(-t);if(c<=3){if(g.cd!==c){g.cd=c;snd('count')}text(String(c),W/2,H*.42,110,'#ffd166')}}
  if(t<0||ph===.5){text(H0?'Řídíš loď!':'Máš mapu!',W/2,H*.27,38,'#ffe27a');text(H0?'Táhni prstem a poslouchej parťáka':'Popisuj, kudy plout k perlám',W/2,H*.32,19)}
  if(t>RT*2+GAP+.5&&!g.over){g.over=1;g.done({type:'fog',n})}
}
function buoy(X,Y,t,s){withCtx(x,({B,po,el,rr})=>{x.save();x.translate(X,Y+Math.sin(t*4)*3);x.scale(s,s);x.rotate(Math.sin(t*3)*.12);B(po('M-15 8L15 8L9 -20L-9 -20Z'),'#ff7a4a',4);B(rr(-13,-9,26,8,2),'#fff',2.500);B(el(0,-26,7),'#ffe27a',3.500);x.restore()})}
export function fogDown(sx,sy){const t=(T()-g.start)/1000;if(t<0)return;if(helm()){g.dr=[sx,sy];return}const b=box(),X=(sx-b.x)/b.s,Y=(sy-b.y)/b.s;if(X<0||Y<0||X>MW||Y>MH)return;g.buoy={x:X,y:Y,t:T(),r:g.rd};live({fb:[X,Y,Math.round(T()),g.rd].map(v=>Math.round(v*100)/100)});snd('pop',4);buzz(12);fx.ring(sx,sy,'#ff7a4a',46)}
export const fogState=()=>g&&{...g,helm:helm()};
export const fogMove=(sx,sy)=>{if(g?.dr)g.dr=[sx,sy]},fogUp=()=>{if(g)g.dr=null};
