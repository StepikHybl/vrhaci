import qrcode from 'qrcode-generator';
import {openRoom,newCode} from './net.js';
import {level,TWISTS,TAU,HP,norm,dist} from './levels.js';
import {snd,buzz,wake,setMute} from './audio.js';
import {S,INK,CREAM,FONT,KNIVES,WORLDS,reset,knife,drawKnife,apple,bomb,plate,wheel,cracks,backdrop,sheet} from './draw.js';

const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=$('c'),x=cv.getContext('2d');
const FLY=90,MAXL=3,now=()=>performance.timeOrigin+performance.now();
const num=v=>typeof v==='number'&&isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const store={get(k){try{return+localStorage.getItem('vrhaci-'+k)||0}catch{return 0}},set(k,v){try{localStorage.setItem('vrhaci-'+k,v)}catch{}}};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const NAMES=['Rychlá Kudla','Klidná Ruka','Mistr Meloun','Tichá Čepel','Ostrý Hrot','Baron Nůž','Divoká Vidlička','Kapitán Kunai','Bystrá Sova','Zlatá Trefa','Strýc Sekera','Paní Přesná','Kulový Blesk','Lesní Šíp','Šílený Kuchař','Železná Lžíce','Děda Švih','Teta Břitva'];

/* ---------- stav ---------- */
let mode='menu',g=null,mine=[],mineKey='',th=null,thN=0,cool=0,gold=false,goldSeen=0,toSeen=0,off=0,offT=0,seen=new Set(),seenKey='';
let room=null,creator=true,isHost=true,mate=null,mateGone=0,full=false,openedAt=0,myName=pick(NAMES),agRun=0,leftRun=0,lastPub='',pings=[],pingId=0,pingAt=0,pingSent=0,lastPo=0,po=null;
let skin=clamp(store.get('skin'),0,KNIVES.length-1),shown=skin,digits='';const demo=now();
const duo=()=>mode==='play',T=()=>now()+(duo()&&!isHost?off:0),key=()=>g?g.run+':'+g.lv:'';
const mateP=()=>mate?.presence||{};
const mateName=()=>typeof mateP().nm==='string'?mateP().nm.slice(0,20):'Parťák';
const mateSkin=()=>{const s=mateP().sk;return num(s)?clamp(Math.floor(s),0,KNIVES.length-1):0};
const cleanEv=e=>Array.isArray(e)?e.slice(0,40).filter(q=>Array.isArray(q)&&q.length>=6&&q.every(num)):[];
const mateEv=()=>duo()&&mateP().k===key()?cleanEv(mateP().ev):[];

/* Všechny hody v levelu v jednom seznamu. Skóre, životy i souhra se z něj jen dopočítají,
   takže se telefony nemůžou rozejít. Hod: [id, 0 zásah | 1 nůž | 2 bomba | 3 plát, úhel, čas, jablko, zlatý] */
function fold(){
  const L=level(g.run,g.lv,g.duo),all=[...mine.map(e=>({e,me:1})),...mateEv().map(e=>({e,me:0}))].sort((a,b)=>a.e[3]-b.e[3]);
  let score=g.score,lives=g.lives,chain=0,prev=null,hits=0,ch6=0,mx=g.mx;const st=g.st.map(s=>[...s]),kn=[],eaten=new Set();
  for(const{e,me}of all){
    const slot=(me?isHost:!isHost)?0:1;
    if(e[1]>0){lives--;chain=0;prev=null;st[slot][2]++;continue}
    const linked=prev&&(g.duo?prev.me!==me&&e[3]-prev.e[3]<1500:e[3]-prev.e[3]<750);
    chain=linked?chain+1:1;mx=Math.max(mx,chain);if(chain%6===0)ch6++;prev={e,me};
    hits++;score+=Math.min(chain,9);st[slot][0]++;kn.push({a:e[2],me,gold:e[5]});
    if(e[4]>=0&&e[4]<L.ap.length&&!eaten.has(e[4])){eaten.add(e[4]);st[slot][1]++;if(L.ap[e[4]][1]){lives=Math.min(MAXL,lives+1);score+=10}else score+=5}
  }
  const el=Math.max(0,(g.ph?g.pt:T())-g.start),to=L.lim?Math.floor(el/L.lim):0;
  return{L,all,score,lives:Math.max(0,lives-to),chain,last:prev?prev.e[3]:0,hits,left:Math.max(0,L.n-hits),kn,eaten,st,ch6,mx,to,el}
}
function newRun(two,delay){g={run:1+Math.floor(Math.random()*1e6),lv:1,start:Math.round(T()+delay),score:0,lives:MAXL,duo:two?1:0,ph:0,pt:0,mx:0,st:[[0,0,0],[0,0,0]]};enter()}
function enter(){mine=[];mineKey=key();th=null;goldSeen=toSeen=0;$('over').hidden=true;if(g.lv===1)gold=false}
function hostTick(){
  if(!g||(duo()&&!isHost))return;const f=fold(),t=T();
  if(g.ph===0){if(f.lives<=0){g.ph=2;g.pt=Math.round(t)}else if(f.hits>=f.L.n){g.ph=1;g.pt=Math.round(t)}}
  else if(g.ph===1&&t-g.pt>1150){
    const b=f.L.boss,lv=g.lv+1,nx=level(g.run,lv,g.duo),slow=nx.boss?1700:nx.tw.size?1350:650;
    g={...g,lv,score:f.score+(b?25:5),lives:Math.min(MAXL,Math.max(1,f.lives)+(b?1:0)),st:f.st,mx:f.mx,ph:0,pt:0,start:Math.round(t+slow)};enter()
  }else if(g.ph===2&&duo()&&mateP().ag===g.run&&t-g.pt>400)newRun(true,1600)
}
const side=()=>duo()&&!isHost?-1:1;
/* místo dopadu na kole; počítá i s kolem, které ujíždí do stran */
const landing=(L,at)=>{const s=(at-g.start)/1000,a=Math.acos(-L.dx(s)*side());return norm(a-L.rot(s)-(side()<0?Math.PI:0))};
function throwKnife(){
  if(!g||g.ph||th||(mode!=='solo'&&mode!=='play'))return;const t=T();if(t<g.start||now()<cool)return;
  const f=fold();if(f.left<=0||f.lives<=0)return;
  th={n:++thN,at:t+FLY,gold};cool=now()+FLY+70;snd('whoosh');pub()
}
function resolve(){
  if(!th||T()<th.at)return;const h=th;th=null;const f=fold(),L=f.L;if(g.ph||f.left<=0)return;
  const a=landing(L,h.at),e=[h.n*2+(isHost?0:1),0,+a.toFixed(4),Math.round(h.at),-1,0];
  if(!h.gold)e[1]=L.plates.some(p=>dist(a,p[0])<p[1]+.02)?3:L.bombs.some(b=>dist(a,b)<L.apg)?2:[...L.pre,...f.kn.map(k=>k.a)].some(b=>dist(a,b)<L.gap)?1:0;
  if(!e[1]){e[4]=L.ap.findIndex((b,j)=>!f.eaten.has(j)&&dist(a,b[0])<L.apg);if(h.gold){e[5]=1;gold=false}}
  mine.push(e);pub()
}

/* ---------- propojení: posílá se vždy celý stav, takže výpadek nic nerozbije ---------- */
function pub(){
  if(!room)return;const p=duo();
  const s={nm:myName,sk:skin,c:creator?1:null,w:mate?.peer||null,ok:pings.length>=3?1:null,g:p&&isHost&&g?g:null,k:p&&g?key():null,ev:p&&g?mine:null,
    th:p&&th?[th.n,Math.round(th.at),th.gold?1:0]:null,pi:pingId||null,po,ag:agRun||null};
  const j=JSON.stringify(s);if(j===lastPub)return;lastPub=j;room.presence(s)
}
function sync(){
  if(!room)return;const me=room.me,all=room.peers().filter(p=>!p.presence.by&&!!p.presence.nm);
  if(mate){
    const m=all.find(p=>p.peer===mate.peer);
    if(m&&!(m.presence.w&&m.presence.w!==me)){mate=m;mateGone=0}
    else if(!mateGone)mateGone=now()-(room.peers().some(p=>p.peer===mate.peer)?3900:0)
  }
  if(!mate){
    const c=all.filter(p=>creator?!p.presence.c:p.presence.c),ok=c.find(p=>!p.presence.w||p.presence.w===me);full=!ok&&c.length>0;
    if(ok){mate=ok;mateGone=0;pings=[];off=offT=0;lastPo=pingId;po=null;
      if(!creator&&mateName()===myName)myName=pick(NAMES.filter(n=>n!==myName));
      snd('join');buzz([15,40,15]);if(mode==='solo'){mode='lobby';g=null;th=null}
      if(mode==='lobby')note(creator?mateName()+' je tady':'Jsi v lobby')}
  }
  if(mate){
    const p=mate.presence;
    if(num(p.pi)&&(!po||po[0]!==p.pi))po=[p.pi,Math.round(now())];
    if(Array.isArray(p.po)&&p.po.every(num)&&p.po[0]===pingId&&lastPo!==pingId){
      lastPo=pingId;const t=now(),rtt=t-pingSent;pings.push([rtt,p.po[1]+rtt/2-t]);if(pings.length>12)pings.shift();
      offT=pings.reduce((a,b)=>b[0]<a[0]?b:a)[1];if(pings.length<5||Math.abs(offT-off)>400)off=offT
    }
    if(!creator){
      if(p.g&&p.w===me&&pings.length>=3&&p.g.run!==leftRun){if(mode==='lobby')startPlay();if(duo())takeState(p.g)}
      else if(duo()&&!p.g&&!mateGone){g=null;mode='lobby'}
    }
  }
  pub();ui()
}
function takeState(n){
  if(![n.run,n.lv,n.start,n.score,n.lives,n.ph,n.pt,n.mx].every(num)||!Array.isArray(n.st)||n.lv<1||n.lv>9999)return;
  const st=[0,1].map(i=>[0,1,2].map(j=>num(n.st[i]?.[j])?n.st[i][j]:0));
  g={run:Math.floor(n.run),lv:Math.floor(n.lv),start:n.start,score:n.score,lives:n.lives,ph:n.ph,pt:n.pt,mx:n.mx,duo:1,st};if(mineKey!==key())enter()
}
function startPlay(){mode='play';isHost=creator;g=null;mine=[];mineKey='';th=null;agRun=0;$('over').hidden=true;snd('clear');buzz([20,40,20])}
function linkTick(){
  if(!room)return;
  if(mate&&mateGone&&now()-mateGone>4000){const n=mateName();mate=null;mateGone=0;po=null;pings=[];if(mode==='play'){g=null;mode='lobby'}note(n+': odchod ze hry');sync()}
  if(mate&&now()-pingAt>(lastPo===pingId?(pings.length<6?60:900):1500)){pingAt=now();pingId++;pingSent=now();pub()}
}
function closeRoom(){if(room){const r=room;r.on(()=>{});r.presence({by:1,w:null,g:null});setTimeout(r.close,300)}room=null;mate=null;mateGone=0;po=null;pings=[];full=false;lastPub='';leftRun=0}
function enterLobby(create,code){
  closeRoom();creator=isHost=create;mode='lobby';g=null;openedAt=now();room=openRoom(code);room.on(sync);
  const link=location.href.split('#')[0]+'#'+code,q=qrcode(0,'M');q.addData(link);q.make();
  $('qr').innerHTML=q.createSvgTag({cellSize:4,margin:4,scalable:true}).replace(/fill="black"/g,`fill="${INK}"`).replace(/fill="white"/g,`fill="${CREAM}"`);
  pub();ui()
}
let lock=null;
async function grab(){try{lock=await navigator.wakeLock?.request('screen')}catch{}}
function gesture(){wake();grab();if(matchMedia('(pointer:coarse)').matches&&!document.fullscreenElement)try{document.documentElement.requestFullscreen?.({navigationUI:'hide'})?.catch?.(()=>{})}catch{}}

/* ---------- kreslení ---------- */
let cx,cy,tipY;
function size(){S.W=cv.clientWidth;S.H=cv.clientHeight;S.D=Math.min(devicePixelRatio||1,2.5);cv.width=S.W*S.D;cv.height=S.H*S.D;
  const R=S.R=Math.min(S.W*.3,S.H*.155);S.LN=R*1.1;cx=S.W/2;cy=S.H*.46;tipY=Math.min(S.H*.79,cy+R+S.LN*1.55);reset();if(mode==='menu')preview()}
const bits=[],falls=[],pops=[],rings=[];let burst=null,shake=0,kick=0,flash=0;
function spark(px,py,n,cs,sp=260){for(let i=0;i<n&&bits.length<170;i++){const a=Math.random()*TAU,v=sp*(.3+Math.random());bits.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,c:cs[i%cs.length],s:3+Math.random()*5,a:Math.random()*3,w:(Math.random()-.5)*20,t:.65})}}
const pop=(s,px,py,c,z=26)=>pops.push({s,x:px,y:py,c,z,t:0});
/* reakce na hody, které právě přibyly, ať už moje nebo parťákovy */
function react(f,ox,wy){
  const{R,LN}=S;
  if(seenKey!==key()){seenKey=key();seen=new Set();if(f.L.boss)snd('boss')}
  for(const{e,me}of f.all){const id=(me?'m':'p')+e[0];if(seen.has(id))continue;seen.add(id);
    const s=me?1:-1,px=cx,py=cy+s*wy;
    if(e[1]>0){falls.push({x:px,y:py+s*10,vx:(Math.random()-.5)*340,vy:s>0?220:-260,a:s>0?0:Math.PI,w:12*(Math.random()<.5?-1:1),k:me?'me':'mate',sk:me?skin:mateSkin(),t:0});
      snd(['','miss','bomb','plate'][e[1]]||'miss');buzz(me?[40,30,90]:[25,30,25]);shake=calm?0:e[1]===2?1.6:1;flash=1;
      spark(px,py,e[1]===2?30:12,e[1]===2?['#ff7a1f','#ffe66b','#35101a']:['#fff','#ffc83d'],e[1]===2?460:280);pop(['','Au!','Bum!','Cink!'][e[1]]||'Au!',cx,cy+s*(R+LN*.95),CREAM,30)}
    else{kick=s;snd(me?'hit':'mate',Math.min(f.chain,9));if(me)buzz(14);spark(px,py,7,['#f3cf8e','#9c6036',CREAM],200);rings.push({x:px,y:py,t:0,c:me?'#ffc83d':'#6fd3ff'});
      if(e[4]>=0&&e[4]<f.L.ap.length){const big=f.L.ap[e[4]][1];snd(big?'life':'apple');spark(px,py,16,big?['#ffe04a','#fff3a0']:['#8ecb34','#e3f6a8','#f7ead0'],340);pop(big?'+ život':'+5',px+R*.6,py+s*20,big?'#ffe04a':'#c9f07a',30);
        if(me){const n=store.get('apples')+1;store.set('apples',n);const u=KNIVES.find(k=>k.c===n);if(u){pop('Nový nůž: '+u.n,cx,cy-R*1.5,'#ffe04a',24);snd('life')}}}}
  }
  if(f.ch6>goldSeen){goldSeen=f.ch6;if(!gold){gold=true;snd('gold');buzz([10,30,10,30,30]);pop('Zlatý nůž!',cx,cy+R+LN*.98,'#ffe04a',29)}}
  if(f.to>toSeen){toSeen=f.to;snd('miss');buzz([60,40,60]);flash=1;shake=calm?0:1;pop('Čas vypršel!',cx,cy,'#ff9a7a',30)}
}
let prevPh='';
function breakUp(f,rot){
  burst={t:0,rot,s:wheel(f.L.skin,f.L.hue),z:f.L.rs,p:[],k:[...f.L.pre.map(a=>[a,'pre',0]),...f.kn.map(k=>[k.a,k.gold?'gold':k.me?'me':'mate',k.me?skin:mateSkin()])].map(([a,k,s])=>({a:a+rot,k,s,w:(Math.random()-.5)*14}))};
  for(let i=0;i<8;i++)burst.p.push({a:i/8*TAU,w:(Math.random()-.5)*6,v:190+Math.random()*190});
  snd('break');snd('clear');buzz([30,20,60]);shake=calm?0:1.4;spark(cx,cy,44,['#f3cf8e','#d9483b',CREAM,'#ffc83d'],460);rings.push({x:cx,y:cy,t:0,c:CREAM,big:1});
  if(f.L.boss)pop('Boss padl!',cx,cy,'#ffe04a',40);else pop(pick(['Paráda!','Čistá práce!','Rozsekáno!','Bravo!','Přesně tak!','Nářez!']),cx,cy,CREAM,38)
}
function text(s,px,py,z,c,al=1){x.globalAlpha=al;x.font=`${z}px ${FONT}`;const w=x.measureText(s).width,m=S.W*.92;if(w>m){z*=m/w;x.font=`${z}px ${FONT}`}x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=z*.24;x.strokeStyle=INK;x.strokeText(s,px,py+z*.06);x.fillStyle=c;x.fillText(s,px,py);x.globalAlpha=1}
function ambient(kind,t){
  const{W,H}=S;for(let i=0;i<24;i++){const a=i*137.5%97/97,b=i*71.3%89/89,s=.5+i%5/5;
    if(kind==='snow'){x.fillStyle='#fff';x.globalAlpha=.75;x.beginPath();x.arc((a*W+Math.sin(t*.7+i)*22+W)%W,(b*H+t*34*s)%H,1.4+s*2,0,TAU);x.fill()}
    else if(kind==='star'){x.fillStyle='#fff';x.globalAlpha=.25+.75*Math.abs(Math.sin(t*1.3+i*2));x.beginPath();x.arc(a*W,b*H*.6,1.5+s,0,TAU);x.fill()}
    else if(kind==='fly'){x.fillStyle='#fbf59a';x.globalAlpha=.3+.6*Math.abs(Math.sin(t*1.7+i));x.beginPath();x.arc(a*W+Math.sin(t*.6+i)*30,H*(.35+b*.6)+Math.cos(t*.5+i*2)*24,1.6+s*1.3,0,TAU);x.fill()}
    else if(kind==='bubble'){x.strokeStyle='#fff';x.lineWidth=1.4;x.globalAlpha=.4;x.beginPath();x.arc(a*W+Math.sin(t+i)*8,H-(b*H+t*24*s)%H,2+s*4,0,TAU);x.stroke()}
    else{x.fillStyle='#ffe9b8';x.globalAlpha=.16+.2*s;x.beginPath();x.arc((a*W+t*9*s)%W,(b*H+Math.sin(t*.4+i)*20+H)%H,1+s*1.8,0,TAU);x.fill()}
  }x.globalAlpha=1
}
const EMPTY={kn:[{a:.4,me:1},{a:2.2,me:0},{a:3.6,me:1},{a:5.1,me:0}],eaten:new Set()};
let last=now(),tickN=9;
function frame(){
  requestAnimationFrame(frame);const n=now(),dt=Math.min(.05,(n-last)/1000);last=n;
  if(cv.clientWidth!==S.W||cv.clientHeight!==S.H)size();
  if(duo()&&!isHost)off+=(offT-off)*Math.min(1,dt*2);
  if(g){resolve();hostTick()}linkTick();
  const{W,H,D,R,LN}=S,live=g&&(mode==='play'||mode==='solo'),flip=live&&side()<0?Math.PI:0;
  let f,rot=0,t=0,s=0,L;
  if(live){t=T();f=fold();L=f.L;s=Math.max(0,((g.ph?g.pt:t)-g.start)/1000);rot=L.rot(s)+flip}else{L=level(7,1,0);f={...EMPTY,L,hits:0};rot=(n-demo)/900}
  const wcy=live?cy:H*.27,Rr=R*L.rs,ox=live?L.dx(s)*Rr*side():0,wy=Rr*Math.sqrt(1-(ox/Rr)**2),world=live?L.world:0;
  x.setTransform(D,0,0,D,0,0);x.drawImage(backdrop(world,wcy),0,0,W,H);ambient(WORLDS[world].fx,n/1000%1e5);
  if(live){react(f,ox,wy);const k=key()+g.ph;if(k!==prevPh){prevPh=k;if(g.ph===1)breakUp(f,rot);if(g.ph===2){snd('over');endScreen(f)}}}
  let ty=0;if(shake>0){shake-=dt*3.5;x.translate((Math.random()-.5)*11*shake,(Math.random()-.5)*11*shake)}
  if(kick){ty=-kick*6;kick*=Math.pow(.0001,dt);if(Math.abs(kick)<.05)kick=0}
  const play=live&&g.ph===0,gone=live&&g.ph===1,appear=play?clamp(1-(g.start-t-(g.lv===1&&g.duo?2700:120))/260,0,1):1;
  if(L.tw.has('slide')&&live&&appear>0&&!gone){x.strokeStyle=INK;x.lineCap='round';x.lineWidth=11;x.beginPath();x.moveTo(cx-Rr*1.05,wcy);x.lineTo(cx+Rr*1.05,wcy);x.stroke();x.strokeStyle='#d9a441';x.lineWidth=5;x.stroke()}
  if(play&&f.chain>=5&&t-f.last<(g.duo?1500:750)){const q=R*(1.5+.08*Math.sin(n/60)),gr=x.createRadialGradient(cx+ox,wcy,R*.8,cx+ox,wcy,q);gr.addColorStop(0,'#ffb01fd0');gr.addColorStop(.5,'#ff5a1f80');gr.addColorStop(1,'#ff5a1f00');x.fillStyle=gr;x.beginPath();x.arc(cx+ox,wcy,q,0,TAU);x.fill();if(Math.random()<.5)spark(cx+ox+(Math.random()-.5)*R*1.6,wcy-R*.6,1,['#ffb01f','#ff7a1f'],120)}
  x.save();x.translate(cx+ox,wcy+ty);
  if(!gone&&appear>0){
    const sc=appear<1?appear*(1+.25*Math.sin(appear*Math.PI)):1;x.scale(sc,sc);
    x.fillStyle='#1a051050';x.beginPath();x.arc(R*.06,R*.13,Rr*1.05,0,TAU);x.fill();
    const put=(a,k,sk)=>{x.save();x.rotate(a+rot-HP);x.translate(0,Rr-LN*.3);drawKnife(x,k,sk);x.restore()};
    for(const a of L.pre)put(a,'pre',0);
    for(const k of f.kn)put(k.a,k.gold?'gold':k.me?'me':'mate',live&&!k.me?mateSkin():skin);
    L.ap.forEach((a,i)=>{if(f.eaten.has(i))return;x.save();x.rotate(a[0]+rot+HP);x.drawImage(apple(a[1]),-R*.23,-Rr-R*.39,R*.46,R*.52);x.restore()});
    for(const b of L.bombs){x.save();x.rotate(b+rot+HP);x.drawImage(bomb(),-R*.25,-Rr-R*.41,R*.5,R*.56);x.restore()}
    x.save();x.rotate(rot);x.scale(L.rs,L.rs);x.drawImage(wheel(L.skin,L.hue),-R*1.03,-R*1.03,R*2.06,R*2.06);
    const cr=live?Math.floor(f.hits/L.n*4):0;if(cr>0)x.drawImage(cracks(g.run+g.lv,cr),-R,-R,R*2,R*2);
    for(const p of L.plates){x.save();x.rotate(p[0]);plate(x,p[1]);x.restore()}x.restore();
    const lg=x.createLinearGradient(-Rr*.7,-Rr*.7,Rr*.7,Rr*.7);lg.addColorStop(0,'#ffffff42');lg.addColorStop(.42,'#ffffff00');lg.addColorStop(1,'#35101a66');x.fillStyle=lg;x.beginPath();x.arc(0,0,Rr,0,TAU);x.fill()
  }
  x.restore();
  if(play&&L.lim&&t>g.start){const u=1-f.el%L.lim/L.lim,q=Math.min(R+LN*.86,W/2-9);x.lineCap='round';x.lineWidth=11;x.strokeStyle=INK+'90';x.beginPath();x.arc(cx,cy,q,0,TAU);x.stroke();x.lineWidth=6;x.strokeStyle=u<.3?'#ff5a4d':'#ffe04a';x.beginPath();x.arc(cx,cy,q,-HP,-HP+TAU*u);x.stroke()}
  if(play&&L.tw.has('dark')){const al=clamp(Math.sin(s*2.3-1.4)*4,0,1)*.93;if(al>0){x.globalAlpha=al;x.fillStyle='#0d0509';x.fillRect(-20,-20,W+40,H+40);x.globalAlpha=1}}
  if(burst){burst.t+=dt;const b=burst,u=b.t;if(u>1.1)burst=null;else{
    for(const p of b.p){const m=p.a+Math.PI/8;x.save();x.globalAlpha=Math.min(1,(1.1-u)*3);x.translate(cx+Math.cos(m)*p.v*u,cy+Math.sin(m)*p.v*u+640*u*u);x.rotate(p.w*u);x.scale(b.z,b.z);x.beginPath();x.moveTo(0,0);x.arc(0,0,R*1.04,p.a,p.a+TAU/8);x.closePath();x.clip();x.save();x.rotate(b.rot);x.drawImage(b.s,-R*1.03,-R*1.03,R*2.06,R*2.06);x.restore();x.strokeStyle=INK;x.lineWidth=5;x.stroke();x.restore()}
    for(const k of b.k){const r=R+430*u;x.save();x.globalAlpha=Math.min(1,(1.1-u)*3);x.translate(cx+Math.cos(k.a)*r,cy+Math.sin(k.a)*r+500*u*u);x.rotate(k.a-HP+k.w*u);x.translate(0,-LN*.3);drawKnife(x,k.k,k.s);x.restore()}}}
  if(live){
    const hit=wy-LN*.3,mp=mateP(),mt=Array.isArray(mp.th)&&mp.th.every(num)&&duo()?mp.th:null;
    const streak=(col)=>{const q=x.createLinearGradient(0,LN,0,LN*2.7);q.addColorStop(0,col+'b0');q.addColorStop(1,col+'00');x.fillStyle=q;x.fillRect(-LN*.075,LN*.9,LN*.15,LN*1.8)};
    x.save();x.translate(cx,0);
    if(th){const u=clamp(1-(th.at-t)/FLY,0,1);x.translate(0,tipY+(cy+hit-tipY)*u);streak(th.gold?'#ffe04a':'#ffc83d');drawKnife(x,th.gold?'gold':'me',skin)}
    else if(play&&f.left>0&&f.lives>0){const u=clamp(1-(cool-n)/90,0,1);x.translate(0,tipY+(1-u)*46);x.globalAlpha=u;if(gold){x.fillStyle='#ffe04a50';x.beginPath();x.ellipse(0,LN*.5,LN*.34,LN*.68,0,0,TAU);x.fill()}drawKnife(x,gold?'gold':'me',skin)}
    x.restore();
    if(duo()){const mtip=2*cy-tipY,u=mt?1-(mt[1]-t)/FLY:-1;x.save();x.translate(cx,0);
      if(mt&&u<2.5){x.translate(0,mtip+(cy-hit-mtip)*clamp(u,0,1));x.rotate(Math.PI);if(u<=1){streak('#6fd3ff');drawKnife(x,mt[2]?'gold':'mate',mateSkin())}}
      else if(play&&f.left>0){x.translate(0,mtip);x.rotate(Math.PI);drawKnife(x,'mate',mateSkin())}x.restore()}
    const st=Math.min(19,H*.4/L.n),z=LN*.27;for(let i=0;i<L.n;i++){x.save();x.translate(14,H*.9-i*st);x.rotate(-HP);x.globalAlpha=i<f.left?1:.22;x.translate(0,z);x.rotate(Math.PI);x.translate(0,-z*0);drawKnife(x,i<f.left?'me':'pre',i<f.left?skin:0,.27);x.restore()}
    text(String(f.left),26,H*.9+25,19,CREAM);
    const age=t-f.last,win=g.duo?1500:750;
    if(play&&f.chain>1&&age<win){const u=1-age/win;text((g.duo?'Souhra ×':'Série ×')+Math.min(f.chain,9),cx,cy,24+Math.min(f.chain,9)*2,f.chain>5?'#ffe04a':CREAM);
      x.lineCap='round';x.lineWidth=9;x.strokeStyle=INK;x.beginPath();x.moveTo(cx-R*.5,cy+32);x.lineTo(cx+R*.5,cy+32);x.stroke();x.lineWidth=5;x.strokeStyle='#ffc83d';x.beginPath();x.moveTo(cx-R*.5,cy+32);x.lineTo(cx-R*.5+R*u,cy+32);x.stroke()}
    const w=g.start-t;
    if(play&&w>0){const c=Math.ceil(w/1000),tw=[...L.tw].map(k=>TWISTS[k]).join('  ');
      if(g.lv===1&&g.duo&&w<3200){text(String(c),cx,cy,84,'#ffc83d');text('Házíš zdola, parťák shora',cx,cy+R*1.35,21,CREAM);if(tickN!==c){tickN=c;snd('tick')}}
      else if(w>150){text(L.boss?'Boss: '+L.boss.n:'Kolo '+g.lv,cx,cy,40,L.boss?'#ffe04a':CREAM);if(tw)text(tw,cx,cy+46,21,'#ffb48a')
        if(g.lv>1&&g.lv%5===1&&L.world)text(WORLDS[L.world].n,cx,cy-52,21,'#ffe9b8')}}
  }
  for(let i=rings.length;i--;){const q=rings[i];q.t+=dt*3;if(q.t>1){rings.splice(i,1);continue}x.globalAlpha=(1-q.t)*.8;x.strokeStyle=q.c;x.lineWidth=6*(1-q.t);x.beginPath();x.arc(q.x,q.y,(q.big?R*.6:8)+q.t*(q.big?R*2:42),0,TAU);x.stroke()}x.globalAlpha=1;
  for(let i=falls.length;i--;){const q=falls[i];q.t+=dt;q.vy+=1500*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=q.w*dt;if(q.y>H+LN*1.2||q.t>2){falls.splice(i,1);continue}x.save();x.translate(q.x,q.y);x.rotate(q.a);x.translate(0,-LN*.5);drawKnife(x,q.k,q.sk);x.restore()}
  for(let i=bits.length;i--;){const q=bits[i];q.t-=dt;if(q.t<=0){bits.splice(i,1);continue}q.vy+=900*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=q.w*dt;x.save();x.globalAlpha=Math.min(1,q.t*4);x.fillStyle=q.c;x.translate(q.x,q.y);x.rotate(q.a);x.fillRect(-q.s/2,-q.s*.3,q.s,q.s*.6);x.restore()}
  for(let i=pops.length;i--;){const q=pops[i];q.t+=dt;if(q.t>.95){pops.splice(i,1);continue}const b=q.t<.12?.6+q.t/.12*.5:1.1-Math.min(.1,(q.t-.12)*.8);text(q.s,q.x,q.y-q.t*34,q.z*b,q.c,Math.min(1,(.95-q.t)*4))}
  if(flash>0){flash-=dt*4;x.globalAlpha=Math.max(0,flash*.35);x.fillStyle='#ff2d2d';x.fillRect(-20,-20,W+40,H+40);x.globalAlpha=1}
  hud(f,live)
}

/* ---------- obrazovky ---------- */
let hs='',us='',noteT=0;
const heart=o=>`<svg viewBox="0 0 24 24"><path d="M12 21C4 15 2 11 2 8a5 5 0 0110-1.500A5 5 0 0122 8c0 3-2 7-10 13z" fill="${o?'#ff4f5e':'#0006'}" stroke="#35101a" stroke-width="2"/></svg>`;
function hud(f,live){
  const s=live?[f.score,f.lives,g.lv,mode,!!mateGone,mateName()].join():'';if(s===hs)return;hs=s;$('hud').hidden=$('bquit').hidden=!live;if(!live)return;
  $('score').textContent=f.score;$('lvl').textContent=f.L.boss?f.L.boss.n:'Kolo '+g.lv;
  $('lives').innerHTML=[0,1,2].map(i=>heart(i<f.lives)).join('');$('who').textContent=duo()?(mateGone?'Výpadek…':mateName()):'Trénink'
}
function note(s){$('note').textContent=s;$('note').classList.add('on');clearTimeout(noteT);noteT=setTimeout(()=>$('note').classList.remove('on'),2400)}
function endScreen(f){
  const two=!!g.duo,k=two?'duo':'solo',best=store.get(k),rec=f.score>best;if(rec)store.set(k,f.score);
  $('os').textContent=f.score;$('ot').textContent=rec&&best?'Nový rekord!':'Konec představení';
  $('or').textContent=`Konec v kole ${g.lv}`+(best?`, ${two?'týmový ':''}rekord ${Math.max(best,f.score)}`:'');
  const m=isHost?0:1,A=f.st[m],B=f.st[1-m],rows=[['',two?myName:'Ty',two?mateName():''],['Zásahy',A[0],B[0]],['Jablka',A[1],B[1]],['Pokažené',A[2],B[2]],[two?'Souhra':'Série','×'+f.mx,'']];
  $('stats').replaceChildren(...rows.flatMap(r=>r.map((v,i)=>{const e=document.createElement('span');if(i)e.className=i===1?'a':'b';e.textContent=two||i<2?v:'';return e})));
  $('bagain').textContent='Ještě jednou';$('bleave').textContent=two?'Zpět do lobby':'Do menu';
  const run=g.run;setTimeout(()=>{if(g&&g.run===run&&g.ph===2)$('over').hidden=false},750)
}
function preview(){
  const c=$('kcv'),apples=store.get('apples'),k=KNIVES[shown],open=apples>=k.c;c.width=150*S.D;c.height=44*S.D;const q=c.getContext('2d');q.scale(S.D,S.D);q.translate(4,22);q.rotate(-HP);q.globalAlpha=open?1:.35;
  const im=knife('me',shown),z=142/(S.LN*1.08);q.drawImage(im,-S.LN*.28*z,0,S.LN*.56*z,142);
  $('kname').textContent=open?k.n:`${k.n}: ještě ${k.c-apples} jablek`
}
function ui(){
  const st=room&&(room.online()?1:0),wait=now()-openedAt;
  const s=[mode,shown,store.get('apples'),digits,room?.code,creator,mate?.peer,mateName(),mateP().ok,full,st,mate&&room?.direct(mate.peer),wait>8000,wait>12000,myName].join('|');if(s===us)return;us=s;
  for(const[id,m]of[['menu','menu'],['join','join'],['lobby','lobby']])$(id).hidden=mode!==m;if(mode!=='play'&&mode!=='solo')$('over').hidden=true;
  if(mode==='menu'){preview();const a=store.get('solo'),d=store.get('duo'),j=store.get('apples');$('rec').textContent=[d&&'Ve dvou '+d,a&&'Sám '+a,j&&'Jablka '+j].filter(Boolean).join('  ·  ')}
  if(mode==='join'){[...$('boxes').children].forEach((b,i)=>{b.textContent=digits[i]||'';b.className=i===digits.length?'on':''});$('bjoin').hidden=digits.length<5}
  if(mode==='lobby'&&room){
    $('lcode').textContent=room.code;$('invite').hidden=!creator||!!mate;$('bwait').hidden=!creator||!!mate;$('bstart').hidden=!creator;$('bstart').disabled=!mate||!mateP().ok;
    $('lhint').textContent=full&&!mate?'Tahle hra už je plná (2/2).':creator?(mate?'Jste oba tady, můžeš spustit hru.':!st&&wait>8000?'Nejde se připojit. Zkontroluj internet v telefonu.':'Druhý ať dá Zadat kód a napíše tohle číslo.')
      :mate?`Hru spustí ${mateName()}.`:!st&&wait>8000?'Nejde se připojit. Zkontroluj internet v telefonu.':wait>12000?'Hru s tímhle kódem nevidím. Zkontroluj číslo a jestli má druhý pořád otevřené lobby.':'Připojuji se…';
    const li=(n,c,t)=>{const e=document.createElement('li'),a=document.createElement('span'),b=document.createElement('small');if(!n)e.className='e';e.style.setProperty('--c',c);a.textContent=n||'Volné místo';b.textContent=t;e.append(a,b);return e};
    const mineLi=li(myName,'var(--me)','Ty'),other=mate?li(mateName(),'var(--mate)',!mateP().ok&&creator?'Připojuje se':room.direct(mate.peer)?'Přímo po Wi‑Fi':'Přes internet'):li('','','');
    $('slots').replaceChildren(...(creator?[mineLi,other]:[other,mineLi]))
  }
}
function toMenu(){closeRoom();mode='menu';g=null;th=null;burst=null;mine=[];mineKey='';gold=false;digits='';shown=skin;ui()}
function solo(){gesture();mode='solo';isHost=true;th=null;newRun(false,900);ui()}
const tap=(id,fn)=>$(id).addEventListener('click',e=>{e.stopPropagation();wake();fn()});
tap('bmulti',()=>{gesture();enterLobby(true,newCode())});
tap('bcode',()=>{gesture();digits='';mode='join';ui()});
tap('bsolo',()=>{closeRoom();solo()});tap('bwait',solo);
tap('bback',toMenu);tap('bjback',toMenu);
tap('bstart',()=>{if(!mate||!mateP().ok)return;gesture();startPlay();newRun(true,3400);pub();ui()});
tap('bjoin',()=>{if(digits.length===5){gesture();enterLobby(false,digits)}});
tap('bshare',async()=>{const url=location.href.split('#')[0]+'#'+room.code;try{if(navigator.share)await navigator.share({title:'Vrhači nožů',text:'Kód hry: '+room.code,url});else{await navigator.clipboard.writeText(url);note('Odkaz zkopírován')}}catch{}});
const toLobby=()=>{leftRun=g?.run||0;g=null;th=null;burst=null;mode='lobby';agRun=0;pub();ui()};
tap('bquit',()=>{if(duo()&&isHost)toLobby();else if(mode==='solo'&&room){g=null;mode='lobby';ui()}else toMenu()});
tap('bleave',()=>{if(duo())toLobby();else if(room){g=null;mode='lobby';ui()}else toMenu()});
tap('bagain',()=>{if(!g)return;if(mode==='solo')newRun(false,700);else if(isHost)newRun(true,1600);else{agRun=g.run;$('bagain').textContent='Startuji…';pub()}});
const turn=d=>{shown=(shown+d+KNIVES.length)%KNIVES.length;if(store.get('apples')>=KNIVES[shown].c){skin=shown;store.set('skin',skin)}ui()};
tap('kprev',()=>turn(-1));tap('knext',()=>turn(1));
for(const k of['1','2','3','4','5','6','7','8','9','Smazat','0','⌫']){const b=document.createElement('button');b.textContent=k==='⌫'?'Zpět':k;if(k.length>1||k==='⌫')b.className='x';if(k==='⌫'){b.textContent='←';b.setAttribute('aria-label','Smazat číslici')}
  b.addEventListener('click',()=>{wake();if(k==='Smazat')digits='';else if(k==='⌫')digits=digits.slice(0,-1);else if(digits.length<5)digits+=k;buzz(8);ui();if(digits.length===5&&k.length===1&&k!=='⌫'){gesture();setTimeout(()=>{if(mode==='join'&&digits.length===5)enterLobby(false,digits)},220)}});$('pad').append(b)}
let mute=!!store.get('mute');const muted=()=>{setMute(mute);$('snd').setAttribute('d',mute?'M17 9l5 6M22 9l-5 6':'M17 9a4 4 0 010 6M19.5 6a8 8 0 010 12')};
tap('bmute',()=>{mute=!mute;store.set('mute',mute?1:0);muted();snd('hit')});muted();
cv.addEventListener('pointerdown',e=>{e.preventDefault();wake();throwKnife()});
addEventListener('keydown',e=>{
  if(mode==='join'){if(/^\d$/.test(e.key)&&digits.length<5){digits+=e.key;ui();if(digits.length===5)enterLobby(false,digits)}else if(e.key==='Backspace'){digits=digits.slice(0,-1);ui()}}
  else if(e.code==='Space'&&!e.repeat&&g&&$('over').hidden){e.preventDefault();wake();throwKnife()}});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(g||room))grab()});
setInterval(()=>{if(document.hidden){if(g){resolve();hostTick()}linkTick()}pub();ui()},200);
const link=()=>{const h=location.hash.slice(1);if(/^\d{5}$/.test(h)){history.replaceState(null,'',location.pathname+location.search);closeRoom();g=null;digits=h;mode='join';ui()}};
addEventListener('hashchange',link);
Promise.all([document.fonts.load('30px "Titan One"','Áčďěňřťů'),document.fonts.load('700 16px Rubik','Áčďěňřťů')]).then(()=>{reset();us='';ui()},()=>{});
if(TEST)window.__t={get g(){return g},set g(v){g=v},get mode(){return mode},get isHost(){return isHost},get th(){return th},get pings(){return pings},fold,T,throwKnife,landing,dist,level,enter,FLY};
size();ui();link();frame();
