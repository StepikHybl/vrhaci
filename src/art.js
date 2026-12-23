// Veškerá grafika: vektorové tvary, jeden směr světla, jeden obrys. 100 jednotek = 1 políčko, bod [0,0] stojí na zemi.
import {TAU,rng,season,PKIND} from './data.js';
export const INK='#4a3558',CREAM='#fff6e4',FONT='"Titan One",Rubik,system-ui,sans-serif';
export const SE=season();
let q=null,PX=1;const cache=new Map();
const el=(x,y,a,b=a,r=0)=>{const p=new Path2D;p.ellipse(x,y,a,b,r,0,TAU);return p};
const rr=(x,y,w,h,r)=>{const p=new Path2D;p.roundRect(x,y,w,h,r);return p};
const po=d=>new Path2D(d);
const add=(...a)=>{const p=new Path2D;for(const b of a)p.addPath(b);return p};
const poly=(...a)=>{const p=new Path2D;for(let i=0;i<a.length;i+=2)i?p.lineTo(a[i],a[i+1]):p.moveTo(a[0],a[1]);p.closePath();return p};
const lg=(y0,y1,a,b)=>{const g=q.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
/* tvar s obrysem, stínem vpravo dole a odleskem vlevo nahoře */
function B(p,fill,o=4,sh=.17,d=6){
  if(o){q.strokeStyle=INK;q.lineWidth=o*2;q.lineJoin=q.lineCap='round';q.stroke(p)}
  q.fillStyle=fill;q.fill(p);
  if(sh){q.save();q.clip(p);const h=new Path2D;h.rect(-600,-600,1200,1200);h.addPath(p,new DOMMatrix().translate(-d,-d));q.globalAlpha=sh;q.fillStyle='#43207a';q.fill(h,'evenodd');
    const l=new Path2D;l.rect(-600,-600,1200,1200);l.addPath(p,new DOMMatrix().translate(d*.6,d*.6));q.globalAlpha=sh*1.9;q.fillStyle='#fff';q.fill(l,'evenodd');q.restore()}
}
const F=(p,c,a=1)=>{q.globalAlpha=a;q.fillStyle=c;q.fill(p);q.globalAlpha=1};
const L=(d,c,w,a=1)=>{q.globalAlpha=a;q.strokeStyle=c;q.lineWidth=w;q.lineCap=q.lineJoin='round';q.stroke(typeof d==='string'?po(d):d);q.globalAlpha=1};
const ground=(w,h=w*.3,x=0,y=0)=>F(el(x+4,y+1,w,h),'#2b1b52',.2);
const eyes=(x,y,d,r=5,blink)=>{for(const s of[-1,1]){if(blink)L(`M${x+s*d-r} ${y}Q${x+s*d} ${y+r*.9} ${x+s*d+r} ${y}`,INK,3);else{F(el(x+s*d,y,r,r*1.15),'#2d1d3d');F(el(x+s*d-r*.3,y-r*.42,r*.38),'#fff')}}};
const cheeks=(x,y,d,c='#ff8fa3')=>{for(const s of[-1,1])F(el(x+s*d,y,6.500,4.200),c,.6)};
const W=SE.s==='winter',AU=SE.s==='autumn',SP=SE.s==='spring';
const LEAF=W?['#5f9e86','#4c8a74']:AU?['#f0953a','#d9702c']:SP?['#8ad46f','#5fb85a']:['#6fc257','#4ba04a'];
const cap=(p)=>{if(W){q.save();q.clip(p);F(p,'#fff',0);q.restore()}};
/* sníh na horní hraně tvaru */
const snow=(p,dy=13,c='#fff')=>{if(!W)return;q.save();q.clip(p);const h=new Path2D;h.rect(-600,-600,1200,1200);h.addPath(p,new DOMMatrix().translate(0,dy));q.fillStyle=c;q.fill(h,'evenodd');q.restore()};

/* ---------- postavičky ---------- */
const CR={
  liska:{c:'#ff8a3d',b:'#fff3e2',ear:'tri',in:'#5a3a4a',tail:'#ff8a3d',muz:1},zajic:{c:'#f3e7da',b:'#fff',ear:'long',in:'#ffb3c4'},medved:{c:'#a9744f',b:'#e8c39c',ear:'round',in:'#d49a72',muz:2},
  kocka:{c:'#8d8aa8',b:'#f4f1fb',ear:'tri',in:'#ffb3c4',wh:1,str:1},panda:{c:'#fff',b:'#fff',ear:'round',ec:'#4b3d5c',in:'#4b3d5c',patch:1,limb:'#4b3d5c'},zaba:{c:'#7ccf5f',b:'#e6f7c0',ear:'eye'},
  prase:{c:'#ffb1c1',b:'#ffd3dc',ear:'flop',in:'#ff94aa',snout:1},mys:{c:'#b9b4c7',b:'#efecf6',ear:'big',in:'#ffb3c4'},sova:{c:'#a07ad0',b:'#f0e3ff',ear:'tuft',beak:1},jezek:{c:'#f1d3ae',b:'#fbe9d2',ear:'spike'},
  vlk:{c:'#7a8aa8',b:'#eef2fa',ear:'tri',in:'#4a5670',tail:'#7a8aa8',muz:1},jezevec:{c:'#4f4a5c',b:'#fff',ear:'round',in:'#fff',badger:1},myval:{c:'#9aa0b4',b:'#e9ebf3',ear:'tri',in:'#5d6276',mask:1,tail:'#9aa0b4'}
};
function head(k,o={}){
  const c=CR[k],b=o.blink;
  if(c.ear==='tri')for(const s of[-1,1]){B(poly(s*14,-116,s*36,-148,s*40,-100),c.c);F(poly(s*22,-116,s*34,-138,s*36,-108),c.in)}
  if(c.ear==='long')for(const s of[-1,1]){B(el(s*15,-146,9.500,31,s*.14),c.c);F(el(s*15,-144,4.500,22,s*.14),c.in)}
  if(c.ear==='round')for(const s of[-1,1]){B(el(s*30,-122,14),c.ec||c.c);F(el(s*30,-121,7),c.in)}
  if(c.ear==='big')for(const s of[-1,1]){B(el(s*36,-122,22),c.c);F(el(s*36,-121,14),c.in)}
  if(c.ear==='flop')for(const s of[-1,1])B(poly(s*14,-118,s*38,-132,s*42,-102),c.in);
  if(c.ear==='tuft')for(const s of[-1,1])B(poly(s*12,-118,s*36,-138,s*38,-102),c.c);
  if(c.ear==='spike'){const p=new Path2D;for(let i=0;i<=18;i++){const a=Math.PI*1.02+i/18*Math.PI*.96,r=i%2?56:44;p.lineTo(Math.cos(a)*r,-86+Math.sin(a)*r)}p.closePath();B(p,'#8a6248')}
  if(c.ear==='eye')for(const s of[-1,1])B(el(s*21,-116,15),c.c);
  const h=el(0,-88,43,36);B(h,c.c,4,.15);q.save();q.clip(h);
  if(c.muz===1){F(el(-30,-66,30,22),c.b);F(el(30,-66,30,22),c.b);F(el(0,-62,18,14),c.b)}
  if(c.muz===2)F(el(0,-74,19,14),c.b);
  if(c.str){L('M0 -124L0 -112M-11 -122L-9 -112M11 -122L9 -112','#6f6b8c',4)}
  if(c.patch)for(const s of[-1,1])F(el(s*18,-90,12,14,s*.4),'#4b3d5c');
  if(c.mask){F(po('M-46 -98Q0 -84 46 -98L46 -80Q22 -66 0 -78Q-22 -66 -46 -80Z'),'#4d5168');F(el(0,-68,16,11),c.b)}
  if(c.badger){F(po('M-9 -126L9 -126L15 -50L-15 -50Z'),'#fff');F(po('M-46 -100Q-34 -70 -24 -56L-50 -50Z'),'#fff');F(po('M46 -100Q34 -70 24 -56L50 -50Z'),'#fff')}
  if(k==='sova')for(const s of[-1,1])F(el(s*17,-90,18),c.b);
  if(k==='zaba')F(el(0,-70,34,17),c.b);
  if(k==='jezek')F(el(0,-76,33,24),c.b);
  q.restore();
  if(c.ear==='eye'){for(const s of[-1,1]){F(el(s*21,-116,10),'#fff');if(b)L(`M${s*21-8} -116Q${s*21} -110 ${s*21+8} -116`,INK,3);else{F(el(s*20,-115,6),'#2d1d3d');F(el(s*20-2,-118,2.2),'#fff')}}L('M-13 -78Q0 -68 13 -78',INK,3.2)}
  else{const y=k==='sova'?-90:-88;if(c.patch&&!b)for(const s of[-1,1])F(el(s*18,y,6.500),'#fff');eyes(0,y,c.patch?18:18,c.patch?4.600:5.4,b);
    if(c.snout){B(el(0,-74,14,10),c.in,3,.1);for(const s of[-1,1])F(el(s*5,-74,2.400,3.4),INK)}
    else if(c.beak)B(poly(-7,-82,7,-82,0,-70),'#ffb03b',3,.1);
    else{F(po('M-6 -78Q0 -82 6 -78Q4 -71 0 -71Q-4 -71 -6 -78Z'),k==='zajic'?'#ff8fa3':'#3a2547');L('M0 -71Q-1 -65 -8 -65M0 -71Q1 -65 8 -65',INK,2.6)}
    if(c.wh)for(const s of[-1,1])L(`M${s*24} -73L${s*46} -77M${s*24} -69L${s*45} -67`,INK,1.800,.7)}
  cheeks(0,-74,30)
}
function critter(k,col,o={}){
  const c=CR[k];ground(26,8);
  if(c.tail){B(po('M16 -20Q52 -14 48 -44Q44 -62 32 -54Q38 -36 14 -32Z'),c.tail);q.save();q.clip(po('M16 -20Q52 -14 48 -44Q44 -62 32 -54Q38 -36 14 -32Z'));if(k==='myval'){L('M34 -20L46 -28M36 -34L54 -36M34 -48L50 -50','#5d6276',6)}else F(el(40,-54,16,10),c.b);q.restore()}
  const lb=c.limb||c.c;for(const s of[-1,1])B(el(s*12,-6,9,7),lb);
  const by=po('M-21 -14Q-25 -52 0 -54Q25 -52 21 -14Q0 -4 -21 -14Z');B(by,col||c.c);
  if(!col){q.save();q.clip(by);F(el(0,-24,13,18),c.b);q.restore()}else{L('M-9 -52Q0 -44 9 -52',c.c,6);F(el(0,-32,2.6),'#fff',.8);F(el(0,-21,2.6),'#fff',.8)}
  const up=o.up;for(const s of[-1,1])B(up?el(s*29,-58,7,13,s*.5):el(s*23,-33,7,13,s*-.35),lb);
  if(W&&o.scarf!==0){B(rr(-22,-58,44,11,5),'#e8505b',3);B(rr(8,-52,10,20,4),'#e8505b',3)}
  head(k,o);
  if(SE.xmas&&o.hat){const p=po('M-32 -116Q-20 -164 24 -158Q34 -152 30 -142Q20 -146 32 -114Z');B(p,'#e8505b');B(rr(-36,-122,72,13,6.500),'#fff',3.500);B(el(29,-146,8),'#fff',3.5)}
}

/* ---------- hospodářská zvířata ---------- */
const FARM={
  slepice(b){ground(24,7);L('M-7 -6L-9 0M7 -6L9 0','#f09a2c',5);B(po('M-30 -30Q-46 -46 -34 -54Q-22 -46 -18 -40Z'),'#fff');const p=po('M-30 -26Q-30 -6 0 -5Q30 -6 28 -36Q26 -74 4 -74Q-16 -74 -16 -50Q-28 -46 -30 -26Z');B(p,'#fffaf0');B(po('M-4 -36Q-20 -36 -20 -22Q-8 -14 4 -22Q6 -34 -4 -36Z'),'#ffe9cf',3);B(add(el(-1,-76,6),el(8,-80,7),el(17,-75,6)),'#f0525f',3);eyes(8,-56,9,3.900,b);B(poly(4,-50,18,-50,11,-42),'#ffb03b',3,.1);B(el(11,-37,4,6),'#f0525f',2.5,0);cheeks(9,-48,16)},
  krava(b){ground(40,11);for(const x of[-24,-8,12,26])B(rr(x-6,-20,12,20,5),'#fff8f0');B(po('M-40 -46Q-54 -34 -50 -18'),'#0000',2,0);L('M-40 -50Q-54 -40 -50 -20',INK,5);const p=rr(-42,-68,84,54,26);B(p,'#fffaf2');q.save();q.clip(p);F(el(-22,-58,17,14),'#5b4a6b');F(el(14,-20,18,10),'#5b4a6b');F(el(-34,-24,10,8),'#5b4a6b');q.restore();
    q.save();q.translate(20,-52);for(const s of[-1,1]){B(po(`M${s*18} -30Q${s*26} -44 ${s*22} -48Q${s*14} -44 ${s*12} -32Z`),'#f6dfae',3);B(el(s*34,-20,12,7,s*.3),'#fffaf2')}const h=rr(-26,-36,52,50,22);B(h,'#fffaf2');q.save();q.clip(h);F(el(18,-26,14,16),'#5b4a6b');q.restore();eyes(0,-16,13,4.500,b);B(rr(-20,-6,40,22,11),'#ffb7c5',3);for(const s of[-1,1])F(el(s*8,4,2.6,3.6),INK);q.restore()},
  ovce(b){ground(34,10);for(const x of[-18,-6,8,20])B(rr(x-5,-16,10,16,4),'#5b4a6b');const a=[];for(let i=0;i<9;i++){const t=i/9*TAU;a.push(el(Math.cos(t)*24,-38+Math.sin(t)*15,15))}a.push(el(0,-38,30,20));const p=add(...a);q.strokeStyle=INK;q.lineWidth=8;q.stroke(p);F(p,'#fffdf7');F(add(el(-8,-30,11,6),el(14,-42,10,6)),'#e8def0',.9);
    q.save();q.translate(16,-48);for(const s of[-1,1])B(el(s*19,-2,9,5.5,s*.4),'#6d5a7e',3);B(el(0,0,16,18),'#6d5a7e');B(add(el(-8,-16,8),el(2,-19,9),el(10,-15,7)),'#fffdf7',3,.08);for(const s of[-1,1])F(el(s*6,-2,4.4,5),'#fff');eyes(0,-1,6,2.900,b);F(el(0,9,4,2.6),'#ffb7c5');q.restore()},
  vcela(b,w){const f=w?.5:-.3;for(const s of[-1,1])B(el(s*11-2,-66,9,15,s*.6+f*s*.4),'#dff4ff',2.500,.08);const p=el(0,-44,21,16);B(p,'#ffd23f');q.save();q.clip(p);F(rr(-7,-62,7,40,0),INK);F(rr(8,-62,7,40,0),INK);q.restore();eyes(-12,-46,5,2.800,b);L('M-14 -59Q-18 -68 -23 -67M-8 -60Q-9 -70 -14 -72',INK,2.6);cheeks(-12,-40,9)},
  kacena(b){ground(22,6);const p=po('M-30 -20Q-36 -34 -26 -34Q-14 -30 -4 -32Q-4 -36 -4 -44Q-4 -62 13 -62Q30 -62 28 -44Q28 -38 24 -34Q32 -22 22 -10Q0 0 -18 -8Q-28 -12 -30 -20Z');B(p,'#ffe26a');B(po('M-16 -24Q-4 -32 8 -22Q0 -10 -12 -14Z'),'#ffd23f',3);B(po('M24 -48Q42 -50 40 -43Q36 -38 24 -40Z'),'#ff9f43',3);eyes(15,-49,6,3.4,b);cheeks(16,-41,11)},
  tucnak(b){ground(20,6);for(const s of[-1,1])B(el(s*10,-3,9,4.500),'#ffa93b',3);const p=po('M-23 -22Q-24 -72 0 -72Q24 -72 23 -22Q18 -2 0 -2Q-18 -2 -23 -22Z');B(p,'#4d5a80');q.save();q.clip(p);F(po('M0 -56Q-18 -66 -16 -44Q-20 -8 0 -4Q20 -8 16 -44Q18 -66 0 -56Z'),'#fff');q.restore();for(const s of[-1,1])B(el(s*23,-32,6,15,s*-.25),'#4d5a80',3);eyes(0,-49,8,3.900,b);B(poly(-6,-43,6,-43,0,-35),'#ffa93b',2.500,.1);cheeks(0,-39,13)}
};

/* ---------- mazlíček: z boku, hlava natočená k nám. pose 0/1 běh, 2 sedí, 3 spí; st = úroveň 1–5 ---------- */
function pet(k,ci,st,pose,b){
  const c=PKIND[k].cs[ci]||PKIND[k].cs[0],bl=PKIND[k].b,z=.62+st*.055,run=pose===1,sit=pose===2,zz=pose===3;ground(30*z+4,9*z);q.save();q.scale(z,z);
  const hx=zz?26:22,hy=zz?-24:sit?-66:-60,dark='#43207a';
  /* ocas */
  if(k==='pes')B(po(zz?'M-34 -14Q-52 -10 -44 0Q-30 4 -20 -4Z':run?'M-30 -34Q-54 -40 -60 -58Q-46 -58 -40 -50Q-32 -46 -24 -42Z':'M-28 -34Q-46 -48 -44 -68Q-32 -64 -30 -54Q-28 -46 -20 -42Z'),c);
  else if(k==='kotatko'){const d=zz?'M-30 -8Q-52 2 -20 2Q8 4 14 -2':run?'M-28 -34Q-52 -44 -58 -66Q-60 -78 -50 -80':'M-28 -30Q-54 -30 -50 -56Q-48 -72 -36 -72';L(d,INK,17);L(d,c,9)}
  else{B(po(zz?'M-30 -16Q-56 -14 -60 2Q-36 6 -18 -4Z':'M-26 -38Q-50 -34 -66 -14L-56 -12Q-40 -10 -20 -18Z'),c);B(poly(-66,-24,-78,-10,-58,-6),'#ffb347',3)}
  /* křídla dráčka */
  if(k==='dracek'&&!zz)B(po(run?'M-10 -44Q-22 -84 -46 -84Q-42 -70 -48 -62Q-36 -62 -34 -52Q-24 -54 -4 -38Z':'M-10 -44Q-30 -72 -52 -62Q-44 -54 -48 -44Q-36 -46 -32 -38Q-22 -42 -4 -36Z'),'#ffcf7a',3.500);
  const leg=(x,y,h,r=0)=>{q.save();q.translate(x,y);q.rotate(r);B(rr(-7,0,14,h,6),c,3.500);q.restore()};
  if(zz){B(po('M-38 -14Q-36 -42 -4 -42Q34 -42 36 -14Q30 2 -2 2Q-34 2 -38 -14Z'),c)}
  else if(sit){B(po('M-30 -8Q-34 -34 -12 -46Q6 -56 24 -46Q32 -30 24 -4Q0 4 -30 -8Z'),c);F(el(16,-28,9,17),bl,.95);leg(8,-22,22);leg(20,-22,22);B(el(-18,-6,16,9),c,3.500)}
  else{leg(-22,-24,run?20:24,run?.55:.05);leg(14,-24,run?20:24,run?-.55:-.05);B(po('M-34 -34Q-34 -50 -14 -50L16 -52Q32 -50 30 -32Q28 -16 8 -16L-16 -15Q-34 -16 -34 -34Z'),c);q.save();q.clip(po('M-34 -34Q-34 -50 -14 -50L16 -52Q32 -50 30 -32Q28 -16 8 -16L-16 -15Q-34 -16 -34 -34Z'));F(el(0,-14,24,9),bl,.9);if(k==='pes')F(el(-18,-46,13,11),dark,.22);if(k==='kotatko')for(const x of[-22,-10,2])F(rr(x,-54,5,18,3),dark,.2);q.restore();leg(-12,-22,run?20:23,run?-.6:0);leg(24,-22,run?20:23,run?.5:0)}
  if(k==='dracek'&&!zz)for(const[x,y]of[[-22,-50],[-8,-53],[4,-53]])B(poly(x-6,y+4,x,y-9,x+6,y+4),'#ffb347',2.500,.1);
  /* obojek a výbava podle úrovně */
  if(!zz){B(rr(hx-19,hy+17,36,10,5),st>=3?'#4cc9f0':'#f0525f',3);if(st>=3)B(po(`M${hx-14} ${hy+24}L${hx+14} ${hy+24}L${hx} ${hy+42}Z`),'#4cc9f0',3);else B(el(hx,hy+30,5.500),'#ffd166',2.500)}
  q.translate(hx,hy);if(zz)q.rotate(.12);
  if(k==='pes'){}else if(k==='kotatko')for(const s of[-1,1]){B(poly(s*7,-19,s*22,-41,s*26,-9),c);F(poly(s*12,-20,s*21,-33,s*23,-14),'#ffb3c4')}
  else for(const s of[-1,1])B(po(`M${s*8} -20Q${s*8} -36 ${s*17} -40Q${s*21} -30 ${s*19} -15Z`),'#ffcf7a',3.500);
  const h=el(0,0,28,24);B(h,c);q.save();q.clip(h);if(k==='pes'){F(el(12,-4,12,13),dark,.2);F(el(0,13,17,13),bl)}else if(k==='kotatko'){F(el(0,14,18,12),bl);for(const x of[-7,0,7])F(rr(x-1.800,-26,3.600,11,2),dark,.3)}else F(el(0,13,20,12),bl);q.restore();
  if(k==='pes')for(const s of[-1,1])B(po(`M${s*17} -21Q${s*36} -24 ${s*36} -2Q${s*34} 14 ${s*26} 11Q${s*19} 2 ${s*17} -8Z`),c==='#f4e6d2'?'#c98f5c':'#7a4f38',3.500);
  eyes(0,-2,10,5,b||zz);
  if(k==='dracek'){for(const s of[-1,1])F(el(s*4,7,1.800),INK);L('M-7 13Q0 18 7 13',INK,2.6)}else{F(po('M-5 5Q0 2 5 5Q4 11 0 11Q-4 11 -5 5Z'),k==='kotatko'?'#ff8fa3':'#3a2547');L('M0 11Q-1 15 -6 15M0 11Q1 15 6 15',INK,2.4);if(k==='pes'&&pose<2)B(po('M-4 15Q0 27 4 15Z'),'#ff8fa3',2,0)}
  if(k==='kotatko')for(const s of[-1,1])L(`M${s*17} 7L${s*34} 4M${s*17} 11L${s*33} 13`,INK,1.600,.7);
  cheeks(0,8,19);
  if(st>=5)B(po('M-14 -21L-17 -39L-8 -31L0 -43L8 -31L17 -39L14 -21Q0 -26 -14 -21Z'),'#ffd23f',3);
  else if(SE.xmas&&k!=='dracek')for(const s of[-1,1]){L(`M${s*10} -22L${s*15} -42M${s*13} -33L${s*24} -38`,INK,8.500);L(`M${s*10} -22L${s*15} -42M${s*13} -33L${s*24} -38`,'#a9744f',4)}
  q.restore()
}
/* hlava mazlíčka zezadu, když se veze v autě */
function petBack(k,ci){const c=PKIND[k].cs[ci]||PKIND[k].cs[0];if(k==='kotatko')for(const s of[-1,1])B(poly(s*7,-19,s*22,-41,s*26,-9),c);if(k==='dracek')for(const s of[-1,1])B(po(`M${s*8} -20Q${s*8} -36 ${s*17} -40Q${s*21} -30 ${s*19} -15Z`),'#ffcf7a',3.500);B(el(0,0,28,24),c);if(k==='pes')for(const s of[-1,1])B(po(`M${s*17} -21Q${s*38} -24 ${s*38} -2Q${s*36} 14 ${s*28} 11Q${s*19} 2 ${s*17} -8Z`),c==='#f4e6d2'?'#c98f5c':'#7a4f38',3.500);if(k==='dracek')for(const y of[-20,-6,8])B(poly(-6,y+5,0,y-7,6,y+5),'#ffb347',2.500,.1);if(k==='kotatko')for(const y of[-14,-5])L(`M-10 ${y}Q0 ${y+4} 10 ${y}`,'#43207a',3,.3)}

/* ---------- plodiny, fáze 0 až 3 ---------- */
const sprout=(x,y,s=1)=>{L(`M${x} ${y}L${x} ${y-9*s}`,'#4ba04a',4*s);B(el(x-6*s,y-12*s,7*s,4*s,.5),'#8ee06a',2.200,.1);B(el(x+6*s,y-12*s,7*s,4*s,-.5),'#7fd45c',2.200,.1)};
const CROP={
  mrkev(f){for(const[x,y]of[[-24,-8],[22,-6],[-2,14]]){if(f===0){F(el(x,y,6,3.500),'#7a4a34');sprout(x,y,.6);continue}const h=[0,14,24,30][f];if(f===3)B(po(`M${x-10} ${y-3}Q${x} ${y-13} ${x+10} ${y-3}Q${x+8} ${y+5} ${x} ${y+5}Q${x-8} ${y+5} ${x-10} ${y-3}Z`),'#ff8f3c',3);for(const a of[-.55,0,.55])B(el(x+Math.sin(a)*h*.6,y-6-Math.cos(a)*h*.6,4.500,h*.5,a),a?'#63c256':'#7ed968',2.400,.12)}},
  psenice(f){for(const[x,y]of[[-28,-4],[-10,-10],[10,-6],[28,-2],[-18,14],[2,16],[20,14]]){if(f===0){sprout(x,y,.5);continue}const h=[0,20,34,42][f],c=f===3?'#f2c14e':'#8fd062';L(`M${x} ${y}Q${x+2} ${y-h*.5} ${x} ${y-h}`,INK,6);L(`M${x} ${y}Q${x+2} ${y-h*.5} ${x} ${y-h}`,f===3?'#d99e2e':'#5fae48',3);if(f>1){B(el(x,y-h-2,5.500,12),c,2.500,.12);L(`M${x-4} ${y-h+3}L${x} ${y-h}L${x+4} ${y-h+3}M${x-4} ${y-h-4}L${x} ${y-h-7}L${x+4} ${y-h-4}`,f===3?'#c98a1e':'#5fae48',1.600)}}},
  jahody(f){for(const[x,y]of[[-20,-2],[21,0],[0,16]]){if(f===0){sprout(x,y,.6);continue}const r=[0,10,15,17][f];B(add(el(x-r*.7,y-r*.7,r*.75,r*.6),el(x+r*.7,y-r*.7,r*.75,r*.6),el(x,y-r*1.2,r*.8,r*.65)),'#58b750',3);if(f===2)for(const s of[-1,1])F(el(x+s*8,y-8,4),'#fff');if(f===3)for(const[a,b]of[[-11,-6],[10,-8],[0,2]])straw(x+a,y+b,.42)}},
  dyne(f){if(f===0)return sprout(0,4,.9);L('M-34 8Q-14 -6 2 8T34 6','#4ba04a',5);B(el(-26,-2,12,8,.4),'#63c256',3);B(el(26,-4,12,8,-.4),'#63c256',3);if(f===1){F(el(4,2,7,6),'#ffd23f')}else pump(0,8,f===2?.55:.95)},
  kakao(f){if(f===0)return sprout(0,6,.9);const h=[0,22,38,46][f];L(`M0 14L0 ${14-h}`,INK,12);L(`M0 14L0 ${14-h}`,'#8a5a3c',6);for(const a of[-1.1,-.4,.4,1.1])B(el(Math.sin(a)*h*.5,14-h-Math.cos(a)*h*.22,h*.36,h*.17,a*.5),a>0?'#4fae52':'#6cc862',3,.12);if(f===3)for(const[a,b]of[[-11,-6],[11,-2],[1,-18]])B(el(a,b,6.500,10,a*.02),'#b5562c',3)}
};
const straw=(x,y,s)=>{q.save();q.translate(x,y);q.scale(s,s);B(po('M-20 -14Q0 -26 20 -14Q24 6 0 26Q-24 6 -20 -14Z'),'#f2394f',4/s*.8);for(const[a,b]of[[-9,-6],[8,-7],[0,2],[-7,9],[7,8]])F(el(a,b,1.800,2.8),'#ffe08a');B(po('M-18 -14L-8 -24L0 -17L8 -24L18 -14L6 -10L0 -6L-6 -10Z'),'#63c256',2.500/s*.8,.1);q.restore()};
const pump=(x,y,s)=>{q.save();q.translate(x,y);q.scale(s,s);B(add(el(-15,-18,16,19),el(15,-18,16,19),el(0,-18,17,21)),'#ff9636',4);F(add(el(-15,-18,16,19),el(15,-18,16,19)),'#ff9636');B(el(0,-18,13,21),'#ffa84f',0,.12);L('M-13 -34Q-22 -18 -13 -1M13 -34Q22 -18 13 -1','#d9702c',2.500);B(po('M-4 -36L-7 -50L3 -50L5 -36Z'),'#5a9e48',3);q.restore()};

/* ---------- budovy ---------- */
const door=(x,w,h,c)=>{B(po(`M${x-w/2} 0L${x-w/2} ${-h+w/2}Q${x-w/2} ${-h} ${x} ${-h}Q${x+w/2} ${-h} ${x+w/2} ${-h+w/2}L${x+w/2} 0Z`),c,3.500);F(el(x+w*.27,-h*.42,2.8),'#ffe08a')};
const win=(x,y,w,h,lit)=>{B(rr(x-w/2,y-h/2,w,h,5),lit?'#ffe27a':'#aee3f5',3.500,.12);L(`M${x} ${y-h/2}L${x} ${y+h/2}M${x-w/2} ${y}L${x+w/2} ${y}`,INK,2.500);B(rr(x-w/2-3,y+h/2-1,w+6,6,3),CREAM,2.500,.1)};
const roof=(w,y,h,c,c2,ov=12)=>{const p=po(`M${-w/2-ov} ${y}Q${-w/2+2} ${y-h*.55} ${-w*.24} ${y-h}L${w*.24} ${y-h}Q${w/2-2} ${y-h*.55} ${w/2+ov} ${y}Q0 ${y+7} ${-w/2-ov} ${y}Z`);B(p,c,4.500);q.save();q.clip(p);for(let r=0;r<4;r++)for(let i=-7;i<8;i++)L(`M${i*18+(r%2?9:0)-9} ${y-h+r*h/4+h*.12}q9 9 18 0`,c2,3,.7);q.restore();snow(p,h*.36);return p};
const wall=(w,h,c)=>{const p=po(`M${-w/2+3} 0L${-w/2} ${-h}L${w/2} ${-h}L${w/2-3} 0Q0 5 ${-w/2+3} 0Z`);B(p,c,4.500);return p};
const planks=(p,h,c)=>{q.save();q.clip(p);for(let y=-12;y>-h;y-=13)L(`M-120 ${y}L120 ${y}`,c,2,.5);q.restore()};
const sign=(x,y,ic)=>{B(el(x,y,19),CREAM,4);q.save();q.translate(x,y);q.scale(.52,.52);icon(ic);q.restore()};
const BLD={
  stodola(l){ground(92,20);planks(wall(150,88,'#e8574f'),88,'#b23a3c');const p=po('M-88 -84Q-82 -112 -52 -128L0 -152L52 -128Q82 -112 88 -84Q0 -74 -88 -84Z');B(p,'#7a4a6b',5);snow(p,22);B(po('M-26 0L-26 -52L26 -52L26 0Z'),'#fff3e0',4);L('M-26 0L26 -52M26 0L-26 -52M0 0L0 -52','#e8574f',5);L('M-26 0L-26 -52L26 -52L26 0',INK,4);win(0,-104,26,22,l);for(const x of[-54,54])win(x,-46,24,24,l)},
  garaz(l){ground(78,18);wall(130,74,'#79c7e3');roof(130,-70,44,'#ff9f43','#e07f22');B(rr(-44,-54,88,54,9),'#fff6e4',4);for(const y of[-42,-29,-16])L(`M-40 ${y}L40 ${y}`,'#d8c5b0',3);F(rr(-14,-10,28,5,2.5),INK);B(rr(-34,-90,68,20,8),CREAM,3.500);for(let i=0;i<10;i++)F(rr(-28+(i%5)*11.200,-87+(i>4?7:0),5.600,7,0),(i+(i>4))%2?INK:'#fff0');win(56,-40,16,20,l)},
  kurnik(l){ground(60,15);for(const x of[-34,34])B(rr(x-5,-22,10,22,3),'#a9744f');q.save();q.translate(0,-16);planks(wall(92,52,'#ffd98a'),52,'#d9a347');roof(92,-48,42,'#f0525f','#c93a4a');door(-14,26,34,'#7a4a3c');win(22,-28,22,20,l);q.restore();B(po('M-28 -16L-2 -16L-10 6L-36 6Z'),'#c08a5a',3.500);L('M-26 -9L-6 -9M-29 -2L-9 -2',INK,2.500);B(el(0,-112,12),'#fffaf0',3.500);F(el(0,-111,5,7),'#ffd98a')},
  pekarna(l){ground(82,19);B(rr(34,-150,24,54,6),'#c97b5a',4);if(W)B(rr(31,-156,30,11,5),'#fff',3);wall(136,82,'#fff0d2');roof(136,-78,58,'#e07a5f','#b9543f');door(-34,34,52,'#a9744f');B(rr(-4,-58,62,36,7),l?'#ffe27a':'#aee3f5',4,.12);for(const x of[10,27,44])B(el(x,-27,9,6.500),'#e0a050',2.500);B(po('M-10 -58L64 -58L70 -44Q61 -36 52 -44Q43 -36 34 -44Q25 -36 16 -44Q7 -36 -16 -44Z'),'#fff',3.500);q.save();q.clip(po('M-10 -58L64 -58L70 -44Q61 -36 52 -44Q43 -36 34 -44Q25 -36 16 -44Q7 -36 -16 -44Z'));for(const x of[-10,16,42])F(rr(x,-62,12,30,0),'#ff8fa3');q.restore();sign(-34,-72,'chleb')},
  chlev(l){ground(98,21);planks(wall(166,80,'#8fc7a8'),80,'#5f9e80');const p=po('M-98 -76Q-88 -110 -56 -128L56 -128Q88 -110 98 -76Q0 -66 -98 -76Z');B(p,'#b5653f',5);q.save();q.clip(p);for(let i=-5;i<6;i++)L(`M${i*20} -130L${i*24} -66`,'#8f4a2c',3,.6);q.restore();snow(p,20);B(rr(-30,-56,60,56,6),'#5b4a6b',4);L('M-30 -28L30 -28',INK,4);B(rr(-30,-26,60,26,3),'#fff3e0',3.500);L('M-28 -2L28 -24M28 -2L-28 -24','#8fc7a8',4);for(const x of[-56,56])win(x,-42,26,24,l);sign(0,-88,'mleko')},
  zmrz(l){ground(70,17);wall(116,74,'#ffd0e0');roof(116,-70,38,'#8fe0e8','#5fbccb');door(-30,30,46,'#ff8fc7');B(rr(-4,-54,54,32,7),l?'#ffe27a':'#d3f2fb',4,.12);B(rr(-8,-24,62,9,4),CREAM,3.500);q.save();q.translate(0,-104);q.scale(1.150,1.15);icon('zmrzlina');q.restore()},
  vcelin(l){ground(64,16);for(const[x,c]of[[-42,'#ffe08a'],[0,'#9fdcf0'],[42,'#ffb3c4']]){B(rr(x-16,-8,6,10,2),'#a9744f',3);B(rr(x+10,-8,6,10,2),'#a9744f',3);B(rr(x-19,-34,38,27,5),c,4);B(rr(x-17,-58,34,25,5),c,4);B(rr(x-22,-68,44,12,5),W?'#fff':'#a9744f',4);F(rr(x-8,-17,16,5,2.500),INK)}},
  ovcin(l){ground(88,20);planks(wall(148,72,'#c7a6e0'),72,'#9a74bb');roof(148,-68,54,'#6d8fd1','#4a6bb0');B(rr(-28,-50,56,50,8),'#5b4a6b',4);B(rr(-28,-22,56,22,3),'#fff3e0',3.500);L('M-10 -22L-10 0M10 -22L10 0',INK,3);for(const x of[-52,52])win(x,-38,24,22,l);sign(0,-84,'vlna')},
  pletarna(l){ground(72,17);wall(118,76,'#ffe3b8');roof(118,-72,50,'#b388ff','#8a5fd6');door(26,32,48,'#e8505b');win(-28,-38,34,30,l);q.save();q.translate(0,-112);q.scale(.9,.9);icon('vlna');q.restore();L('M-20 -138L10 -92M20 -138L-10 -92',INK,7);L('M-20 -138L10 -92M20 -138L-10 -92','#ffd166',3.500)},
  kuchyne(l){ground(78,18);B(rr(-58,-140,22,50,6),'#8a7a9b',4);wall(128,78,'#ffcf9e');roof(128,-74,54,'#7a9e4a','#58782f');door(32,32,50,'#8a5a3c');B(po('M-50 -22L-46 -58Q-18 -66 8 -58L12 -22Z'),l?'#ffe27a':'#aee3f5',4,.12);L('M-20 -62L-20 -22',INK,3);sign(32,-70,'polevka')},
  cokoladovna(l){ground(80,19);B(rr(36,-146,22,60,6),'#e8574f',4);B(rr(33,-150,28,10,4),CREAM,3);const w=wall(134,84,'#8a5a44');q.save();q.clip(w);for(let y=-84;y<0;y+=21)for(let x=-68;x<68;x+=27)L(rr(x,y,27,21,4),'#6b4032',3,.6);q.restore();const p=po('M-80 -80Q-66 -118 0 -122Q66 -118 80 -80Q72 -66 60 -74Q50 -58 38 -74Q24 -54 10 -74Q-4 -58 -18 -74Q-34 -56 -46 -74Q-62 -62 -80 -80Z');B(p,'#fff3e0',4.500);door(-28,34,52,'#ffb3c4');win(28,-40,34,28,l);sign(0,-98,'cokolada')},
  majak(l){ground(66,18);B(el(0,-4,58,16),'#b9b4c7',4);const p=po('M-40 -6L-27 -196L27 -196L40 -6Q0 6 -40 -6Z');B(p,'#fffaf2',5);q.save();q.clip(p);for(const y of[-172,-106,-40])F(po(`M-60 ${y}L60 ${y}L60 ${y+32}Q0 ${y+42} -60 ${y+32}Z`),'#f0525f');q.restore();L(p,INK,0);door(0,26,40,'#6d5a7e');win(0,-82,18,20,l);win(0,-146,16,18,l);B(rr(-38,-206,76,13,5),'#6d5a7e',4);B(rr(-22,-244,44,40,5),l?'#fff3a0':'#bfe9f7',4,.12);L('M-8 -244L-8 -206M8 -244L8 -206',INK,3);B(po('M-32 -242Q-18 -268 0 -274Q18 -268 32 -242Z'),'#f0525f',4.500);B(el(0,-278,6),'#ffd166',3.5)},
  kolotoc(l){ground(92,24);B(el(0,-6,92,24),'#ffb3c4',5);B(el(0,-13,84,20),'#fff3e0',4);B(rr(-9,-128,18,118,5),'#ffd166',4);for(let y=-116;y<-20;y+=22)L(`M-8 ${y}L8 ${y-12}`,'#f0525f',5)},
  truhlice(){ground(52,14);B(po('M-46 2Q-52 -14 -34 -16L36 -16Q54 -12 46 4Q0 16 -46 2Z'),'#e8c27a',4);B(rr(-34,-46,68,42,6),'#a9744f',5);B(po('M-37 -44Q-36 -84 0 -86Q36 -84 37 -44Z'),'#c98f5c',5);L('M-37 -44L37 -44',INK,5);for(const x of[-23,23])L(`M${x} -80L${x} -6`,'#ffd166',7);B(rr(-9,-54,18,19,4),'#ffd166',4);F(el(0,-45,3),INK);L('M50 -2L62 -74',INK,8);L('M50 -2L62 -74','#a9744f',4);B(po('M52 -4Q44 10 52 20Q62 18 62 2Z'),'#b9b4c7',4)},
  nastenka(){ground(44,10);for(const x of[-34,34])B(rr(x-5,-74,10,76,4),'#a9744f');B(rr(-46,-88,92,58,7),'#d9a066',4.500);B(po('M-54 -86Q0 -114 54 -86L50 -78Q0 -102 -50 -78Z'),W?'#fff':'#e8574f',4);for(const[x,c,r]of[[-26,'#fff6e4',-.06],[2,'#ffe08a',.04],[28,'#d3f2fb',-.03]]){q.save();q.translate(x,-57);q.rotate(r);B(rr(-11,-15,22,28,3),c,2.500,.08);L('M-6 -5L6 -5M-6 1L6 1M-6 7L2 7',INK,1.800,.6);F(el(0,-12,3),'#f0525f');q.restore()}},
  molo(l){for(const x of[-52,52])for(const y of[-6,30,64])B(rr(x-5,y-10,10,26,4),'#8a5a3c',3.500);B(rr(-58,-16,116,82,5),'#c98f5c',4.500);for(let y=-4;y<66;y+=12)L(`M-56 ${y}L56 ${y}`,'#9a6238',2.500,.7);B(rr(-52,-78,50,64,4),'#79c7e3',4);const p=poly(-60,-74,-27,-104,6,-74);B(p,'#f0525f',4);snow(p,9);door(-27,22,38,'#fff3e0');L('M34 60L60 -40',INK,8);L('M34 60L60 -40','#a9744f',4);L('M60 -40Q80 0 84 44',INK,1.8);B(el(84,48,6),'#f0525f',3)}
};

/* ---------- příroda ---------- */
const trunk=(w,h,c='#a9744f')=>B(po(`M${-w} 0Q${-w*.6} ${-h*.5} ${-w*.7} ${-h}L${w*.7} ${-h}Q${w*.6} ${-h*.5} ${w} 0Q0 5 ${-w} 0Z`),c,4);
const NAT={
  strom(v=0){ground(36,11);trunk(10,42);const a=add(el(-24,-62,27,24),el(24,-62,27,24),el(0,-86,31,28),el(0,-58,27,22));q.strokeStyle=INK;q.lineWidth=9;q.stroke(a);F(a,LEAF[1]);F(add(el(-26,-66,22,19),el(18,-68,22,19),el(-3,-91,26,22)),LEAF[0]);if(SP)for(const[x,y]of[[-30,-66],[-8,-96],[16,-84],[28,-60],[-4,-62]])F(el(x,y,5),'#ffc2d8');else if(!W&&!AU)for(const[x,y]of[[-24,-58],[12,-88],[26,-62]])B(el(x,y,6.500),'#f0525f',2.500);if(W){F(add(el(-28,-78,18,9),el(0,-108,24,10),el(28,-77,17,8)),'#fff');if(SE.xmas&&v)for(const[x,y,c]of[[-28,-58,'#ffd166'],[-6,-78,'#f0525f'],[20,-68,'#4cc9f0'],[4,-52,'#7bd389'],[34,-54,'#ffd166']])F(el(x,y,4.500),c)}},
  ker(){ground(24,7);const a=add(el(-15,-15,16,14),el(15,-15,16,14),el(0,-26,18,16));q.strokeStyle=INK;q.lineWidth=8;q.stroke(a);F(a,LEAF[1]);F(add(el(-16,-19,12,10),el(11,-20,13,10),el(-2,-30,14,11)),LEAF[0]);if(W)F(add(el(-1,-38,13,5),el(-20,-26,8,4)),'#fff');else for(const[x,y]of[[-14,-14],[8,-28],[16,-12]])F(el(x,y,3.4),AU?'#ffe08a':'#ff8fa3')},
  borovice(sn=W){ground(30,9);trunk(8,24);for(const[y,w,h]of[[-18,40,42],[-44,33,40],[-70,25,42]]){const p=po(`M${-w} ${y}Q${-w*.4} ${y-h*.5} 0 ${y-h}Q${w*.4} ${y-h*.5} ${w} ${y}Q0 ${y+10} ${-w} ${y}Z`);B(p,sn?'#4f8f80':'#3f9e6a',4.500);if(sn){q.save();q.clip(p);F(po(`M${-w} ${y-h}L${w} ${y-h}L${w*.7} ${y-h*.38}Q${w*.3} ${y-h*.2} 0 ${y-h*.42}Q${-w*.3} ${y-h*.2} ${-w*.7} ${y-h*.38}Z`),'#fff');q.restore()}}},
  smrkbily(){NAT.borovice(true)},
  palma(){ground(28,8);const p=po('M-9 0Q-14 -40 4 -82L14 -80Q2 -40 10 0Z');B(p,'#c98f5c',4);q.save();q.clip(p);for(let y=-10;y>-80;y-=13)L(`M-20 ${y}L20 ${y-4}`,'#9a6238',3,.7);q.restore();q.save();q.translate(9,-84);for(const a of[-2.7,-2,-1.150,-.35,.3])  {q.save();q.rotate(a);B(po('M0 0Q24 -20 54 4Q28 -2 0 0Z'),'#5cc26a',4,.14);q.restore()}for(const[x,y]of[[-5,5],[6,6]])B(el(x,y,7),'#8a5a3c',3);q.restore()},
  podzim(){ground(34,10);trunk(10,42,'#8a5a4a');const a=add(el(-22,-62,26,23),el(22,-62,26,23),el(0,-86,30,26));q.strokeStyle=INK;q.lineWidth=9;q.stroke(a);F(a,'#e0702c');F(add(el(-24,-66,20,17),el(17,-68,20,17),el(-3,-91,24,20)),'#ff9d42');if(W)F(add(el(-26,-78,16,7),el(0,-107,22,9),el(27,-77,15,7)),'#fff')},
  kvetstrom(){ground(34,10);trunk(9,44,'#8a6a8f');const a=add(el(-22,-64,25,22),el(22,-64,25,22),el(0,-88,29,25));q.strokeStyle=INK;q.lineWidth=9;q.stroke(a);F(a,'#d98be8');F(add(el(-24,-68,19,16),el(17,-70,19,16),el(-3,-93,23,19)),'#f3b6ff');for(const[x,y]of[[-28,-62],[-6,-96],[18,-82],[26,-62],[2,-68]])F(el(x,y,3.600),'#fff6c9')},
  kra(){B(po('M-34 0L-26 -24L-4 -34L20 -26L36 -4L14 8L-18 8Z'),'#d9f4ff',4);L('M-26 -24L-6 -14L20 -26M-6 -14L-4 6','#9fd6ee',3)},
  sopka(){ground(150,30);const p=po('M-150 4Q-86 -30 -52 -146Q0 -132 52 -146Q86 -30 150 4Q0 22 -150 4Z');B(p,'#7a5a78',5.500,.17,10);q.save();q.clip(p);F(po('M-54 -150L54 -150L50 -118Q36 -96 28 -118Q16 -56 4 -112Q-10 -84 -20 -116Q-34 -92 -50 -122Z'),'#ff7a3c');F(po('M-50 -150L50 -150L46 -130Q20 -116 4 -128Q-20 -116 -46 -130Z'),'#ffd166');for(const[x,y]of[[-80,-26],[60,-44],[96,-14],[-30,-44]])F(el(x,y,13,6),'#5f4561',.7);q.restore();B(el(0,-143,49,11),'#ffb347',4,0);F(el(0,-142,34,6),'#fff3a0')},
  kamen(){ground(30,9);B(po('M-28 0Q-36 -20 -18 -30Q0 -44 18 -30Q36 -18 28 0Q0 8 -28 0Z'),'#b9b4c7',4);F(el(-8,-25,9,5,-.3),'#fff',.5);if(W)F(el(0,-33,17,6),'#fff')},
  balvan(){ground(48,13);B(po('M-46 0Q-58 -34 -30 -52Q0 -76 32 -50Q58 -30 46 0Q0 12 -46 0Z'),'#9d97b0',5,.17,9);L('M-10 -50L2 -30L-6 -14M22 -40L16 -26','#6f6985',3.500);if(W)F(el(0,-58,28,8),'#fff')},
  parez(){ground(26,8);B(po('M-22 2Q-20 -16 -18 -24L18 -24Q20 -14 24 2Q0 9 -22 2Z'),'#a9744f',4);B(el(0,-24,18,8),'#f0cd9a',3.500,.08);L(el(0,-24,10,4.200),'#b9854f',2)},
  trs(){for(const[x,a,h]of[[-9,-.4,22],[0,0,30],[9,.4,22],[-4,-.2,26]])B(el(x,-h/2,4,h/2,a),W?'#a9cdbd':'#5fb85a',2.500,.1)},
  bedna(){ground(26,8);B(rr(-22,-36,44,38,4),'#d9a066',4);L('M-20 -34L20 0M20 -34L-20 0','#a9744f',5);L(rr(-22,-36,44,38,4),INK,4)},
  truhla(){ground(30,9);B(rr(-26,-26,52,28,5),'#a9744f',4);B(po('M-28 -26Q-26 -48 0 -48Q26 -48 28 -26Z'),'#c98f5c',4);L('M-28 -26L28 -26',INK,4);for(const x of[-17,17])L(`M${x} -44L${x} 0`,'#ffd166',5);B(rr(-6,-31,12,13,3),'#ffd166',3)}
};

/* ---------- ozdoby ---------- */
const flower=(x,y,c,m='#ffd166',s=1)=>{L(`M${x} ${y}L${x} ${y-14*s}`,'#4ba04a',3.500);const a=[];for(let i=0;i<5;i++){const t=i/5*TAU-1.570;a.push(el(x+Math.cos(t)*5.500*s,y-18*s+Math.sin(t)*5.500*s,4.500*s))}const p=add(...a);q.strokeStyle=INK;q.lineWidth=4.500;q.stroke(p);F(p,c);F(el(x,y-18*s,3.6*s),m)};
const bed=f=>{F(el(0,4,42,17),'#2b1b52',.12);f()};
const DEC={
  cesta(){},plot(){},
  kvet1(){bed(()=>{for(const[x,y,c]of[[-24,2,'#f0525f'],[0,-4,'#ffb347'],[24,2,'#ff8fc7'],[-12,14,'#ff8fc7'],[13,14,'#f0525f']]){L(`M${x} ${y}L${x} ${y-14}`,'#4ba04a',4);B(po(`M${x-8} ${y-26}L${x-3} ${y-20}L${x} ${y-28}L${x+3} ${y-20}L${x+8} ${y-26}Q${x+9} ${y-10} ${x} ${y-10}Q${x-9} ${y-10} ${x-8} ${y-26}Z`),c,2.800)}})},
  kvet2(){bed(()=>{for(const[x,y]of[[-24,2],[0,-4],[24,2],[-12,15],[13,15]])flower(x,y,'#fff','#ffb03b',1.150)})},
  vlcimak(){bed(()=>{for(const[x,y]of[[-22,2],[3,-3],[25,4],[-8,15],[15,17]])flower(x,y,'#f0394f','#3a2547',1.2)})},
  ker(){NAT.ker()},strom(){NAT.strom()},
  lampa(l){ground(16,5);B(rr(-4,-72,8,74,3),'#6d5a7e',3.500);B(rr(-10,-4,20,7,3),'#6d5a7e',3.500);B(po('M-14 -72L-10 -96L10 -96L14 -72Z'),l?'#fff3a0':'#ffe9b0',3.500,.1);B(po('M-15 -95Q0 -112 15 -95Z'),'#6d5a7e',3.500)},
  lavicka(){ground(40,10);for(const x of[-30,30])B(rr(x-4,-18,8,20,3),'#6d5a7e',3);B(rr(-40,-46,80,11,5),'#d9a066',3.500);B(rr(-40,-32,80,9,4),'#d9a066',3.500);B(rr(-42,-22,84,11,5),'#c98f5c',3.5)},
  strasak(){ground(18,6);B(rr(-4,-60,8,62,3),'#a9744f',3);B(rr(-36,-54,72,8,4),'#a9744f',3);B(po('M-20 -58L20 -58L24 -22L-24 -22Z'),'#5b7cfa',4);F(rr(2,-44,11,11,2),'#ffd166');for(const s of[-1,1])L(`M${s*36} -50l${s*8} -6M${s*36} -50l${s*9} 1M${s*36} -50l${s*7} 7`,'#ffd166',3.500);B(el(0,-76,19,17),'#ffe3b8',4);eyes(0,-77,7,3);L('M-7 -69Q0 -64 7 -69',INK,2.5);B(po('M-28 -86Q0 -96 28 -86Q16 -90 13 -110L-13 -110Q-16 -90 -28 -86Z'),'#d9a347',4)},
  piknik(){const p=poly(-44,-6,30,-22,46,14,-30,30);B(p,'#fff',4,.08);q.save();q.clip(p);q.transform(.98,-.2,.2,.95,0,0);for(let i=-3;i<4;i++){F(rr(i*20-5,-60,10,120,0),'#f0525f',.55);F(rr(-80,i*20-5,160,10,0),'#f0525f',.55)}q.restore();B(po('M-6 -2Q-6 -22 14 -22Q34 -22 34 -2L30 12L-2 12Z'),'#d9a066',3.500);L('M-2 -4Q14 -38 30 -4',INK,7);L('M-2 -4Q14 -38 30 -4','#c98f5c',3);q.save();q.translate(-20,12);q.scale(.45,.45);icon('jahody');q.restore()},
  mlyn(){ground(28,9);B(po('M-22 0L-14 -78L14 -78L22 0Q0 6 -22 0Z'),'#fff3e0',4);door(0,16,28,'#e8574f');B(po('M-20 -76Q0 -112 20 -76Z'),'#e8574f',4)},
  slunecnik(){ground(34,10);B(rr(-3,-86,6,88,2),CREAM,3);const p=po('M-50 -62Q-42 -100 0 -102Q42 -100 50 -62Q38 -70 25 -62Q12 -70 0 -62Q-12 -70 -25 -62Q-38 -70 -50 -62Z');B(p,'#fff',4);q.save();q.clip(p);F(po('M0 -104L-25 -56L-52 -56L-52 -104Z'),'#4cc9f0');F(po('M0 -104L25 -56L0 -56Z'),'#4cc9f0');q.restore();L(p,INK,2);B(rr(12,-12,36,8,4),'#ffd166',3)},
  hrad(){ground(36,10);const c='#f2d08a';for(const x of[-24,24]){B(rr(x-11,-42,22,44,3),c,3.500);B(poly(x-14,-40,x,-60,x+14,-40),'#e8b85f',3.500)}B(rr(-16,-32,32,34,3),c,3.500);B(rr(-9,-58,18,28,3),c,3.500);B(poly(-13,-56,0,-76,13,-56),'#e8b85f',3.500);F(po('M-6 2L-6 -10Q0 -18 6 -10L6 2Z'),'#a9744f');L('M0 -76L0 -92',INK,3);B(poly(0,-92,15,-87,0,-82),'#f0525f',2.500)},
  clun(){ground(46,11);const p=po('M-50 -24Q0 -10 50 -24Q42 4 0 6Q-42 4 -50 -24Z');B(p,'#e8574f',4);q.save();q.clip(p);F(po('M-60 -12Q0 4 60 -12L60 -4Q0 12 -60 -4Z'),'#fff');q.restore();B(rr(-3,-86,6,66,2),'#a9744f',3);B(po('M6 -84Q46 -62 38 -28L6 -28Z'),CREAM,3.5)},
  studna(){ground(34,11);B(rr(-28,-34,56,36,8),'#b9b4c7',4);L('M-28 -16L28 -16M-10 -34L-10 -16M12 -34L12 -16M0 -16L0 0','#8d87a3',2.500);B(el(0,-34,28,9),'#5b7cfa',4,.1);for(const x of[-24,24])B(rr(x-3,-80,6,48,2),'#a9744f',3);const p=poly(-38,-74,0,-104,38,-74);B(p,'#e8574f',4);snow(p,9);L('M0 -76L0 -52',INK,2);B(rr(-7,-54,14,12,3),'#c98f5c',3)},
  seno(){ground(32,9);B(rr(-32,-38,64,40,10),'#f2c14e',4);for(const y of[-28,-18,-8])L(`M-26 ${y}q14 -5 26 0t26 0`,'#d99e2e',2.500);for(const x of[-14,14])L(`M${x} -38L${x} 2`,'#e8574f',4)},
  houpacka(){ground(42,10);for(const s of[-1,1])L(`M${s*40} 0L${s*28} -92`,INK,13);for(const s of[-1,1])L(`M${s*40} 0L${s*28} -92`,'#c98f5c',6);B(rr(-36,-98,72,9,4),'#c98f5c',3.500);L('M-14 -90L-14 -24M14 -90L14 -24',INK,3);B(rr(-19,-26,38,8,4),'#f0525f',3)},
  houby(){for(const[x,y,s]of[[-16,2,1],[14,8,.8],[4,-8,.6]]){q.save();q.translate(x,y);q.scale(s,s);B(rr(-7,-20,14,22,5),CREAM,3.500);B(po('M-22 -16Q-20 -42 0 -42Q20 -42 22 -16Q0 -10 -22 -16Z'),'#f0394f',4);for(const[a,b]of[[-10,-26],[4,-34],[12,-22]])F(el(a,b,3.800),'#fff');q.restore()}},
  snehulak(){ground(28,9);B(el(0,-20,26,22),'#fff',4,.13);B(el(0,-54,19,17),'#fff',4,.13);B(el(0,-82,15,14),'#fff',4,.13);eyes(0,-85,5.500,2.600);B(poly(0,-82,16,-78,0,-76),'#ff8f3c',2.500,0);for(const y of[-60,-50])F(el(0,y,2.6),INK);B(rr(-17,-72,34,8,4),'#e8505b',3);B(rr(-14,-112,28,18,3),'#4d5a80',3.500);B(rr(-20,-97,40,6,3),'#4d5a80',3);L('M-18 -56L-36 -68M18 -56L36 -66',INK,4)},
  iglu(){ground(50,13);const p=po('M-50 0Q-50 -60 0 -62Q50 -60 50 0Q0 8 -50 0Z');B(p,'#eaf8ff',4.500);q.save();q.clip(p);L('M-50 -20L50 -20M-46 -40L46 -40M-24 -40L-24 -20M0 -62L0 -40M24 -40L24 -20M-36 -20L-36 0M36 -20L36 0','#a9d9ee',3);q.restore();B(po('M-19 3L-19 -16Q-17 -34 0 -34Q17 -34 19 -16L19 3Z'),'#5b7cfa',4)},
  kasna(){ground(46,14);B(po('M-46 -22L46 -22Q42 4 0 6Q-42 4 -46 -22Z'),'#c7c1d6',4.500);B(el(0,-22,46,13),'#7fd8f0',4,.1);B(rr(-6,-56,12,34,4),'#c7c1d6',3.500);B(el(0,-56,22,7),'#7fd8f0',3.500,.1);L('M0 -60Q-3 -86 -18 -60M0 -60Q3 -86 18 -60M0 -60L0 -82','#d9f6ff',4.500)},
  dalekohled(){ground(22,7);L('M0 -44L-18 0M0 -44L18 0M0 -44L0 2',INK,9);L('M0 -44L-18 0M0 -44L18 0M0 -44L0 2','#a9744f',4);q.save();q.translate(0,-50);q.rotate(-.5);B(rr(-26,-9,38,18,5),'#5b7cfa',4);B(rr(10,-12,22,24,5),'#ffd166',4);q.restore()},
  altan(){ground(60,17);B(el(0,-4,58,17),'#fff3e0',4);for(const x of[-46,-18,18,46])B(rr(x-4,-72,8,68,3),'#fff',3.500);const p=po('M-64 -68Q-36 -104 0 -122Q36 -104 64 -68Q0 -56 -64 -68Z');B(p,'#ff8fc7',4.500);snow(p,14);B(el(0,-124,6),'#ffd166',3);for(const x of[-46,-15,16,47])F(el(x,-64,4.500),'#ff8fa3')},
  dynka(l){ground(30,9);pump(0,2,1.250);const c=l?'#fff3a0':'#6b2f1c';F(poly(-16,-28,-5,-28,-10,-18),c);F(poly(16,-28,5,-28,10,-18),c);F(po('M-17 -13L-9 -9L-4 -13L2 -9L8 -13L17 -13Q8 2 0 1Q-10 2 -17 -13Z'),c)},
  ohniste(l){ground(32,10);for(let i=0;i<8;i++){const t=i/8*TAU;B(el(Math.cos(t)*26,Math.sin(t)*10,8,6),'#b9b4c7',3)}L('M-15 -2L15 -10M15 -2L-15 -10',INK,12);L('M-15 -2L15 -10M15 -2L-15 -10','#a9744f',6);B(po('M-15 -8Q-18 -30 -5 -42Q-4 -32 2 -30Q2 -46 9 -56Q20 -34 16 -10Q0 -2 -15 -8Z'),'#ff8f3c',3.500,0);F(po('M-7 -9Q-7 -22 0 -30Q9 -20 8 -9Q0 -5 -7 -9Z'),'#ffe27a')},
  stan(){ground(48,13);B(poly(-50,0,0,-70,50,0),'#7bd389',4.500);B(po('M-20 2Q-6 -30 0 -68Q6 -30 20 2Z'),'#4a3558',3.500,0);B(po('M0 -68Q-8 -28 -26 2L-12 2Q-2 -26 0 -68Z'),'#a6e8b0',3);L('M0 -70L0 -86',INK,3);B(poly(0,-86,16,-80,0,-74),'#ffd166',2.500)},
  balon(){ground(30,9);B(rr(-17,-28,34,26,6),'#c98f5c',4);L('M-15 -28L-30 -66M15 -28L30 -66',INK,3);const p=po('M-14 -52Q-54 -82 -52 -122Q-48 -166 0 -168Q48 -166 52 -122Q54 -82 14 -52Z');B(p,'#f0525f',5);q.save();q.clip(p);F(po('M-14 -50Q-26 -110 0 -170Q26 -110 14 -50Z'),'#ffd166');F(po('M-60 -50L-32 -56Q-52 -110 -24 -164L-70 -160Z'),'#4cc9f0');F(po('M60 -50L32 -56Q52 -110 24 -164L70 -160Z'),'#4cc9f0');q.restore()},
  totem(){ground(26,9);for(const[y,c,f]of[[0,'#8d87a3',0],[-40,'#a59fba',1],[-78,'#8d87a3',2]]){B(rr(-22,y-42,44,44,9),c,4);for(const s of[-1,1])F(el(s*9,y-25,5,f===1?3:5),f===2?'#ffd166':'#4a3558');L(f===1?`M-9 ${y-11}L9 ${y-11}`:`M-9 ${y-13}Q0 ${y-6} 9 ${y-13}`,'#4a3558',3.500)}B(po('M-22 -118Q-34 -136 -16 -138Q0 -152 16 -138Q34 -136 22 -118Z'),'#ff7a3c',4)},
  cokofont(){ground(40,12);B(po('M-42 -18L42 -18Q38 4 0 6Q-38 4 -42 -18Z'),'#ffd166',4);B(el(0,-18,42,11),'#7a4a34',4,.1);B(rr(-6,-44,12,28,4),'#ffd166',3);B(el(0,-44,26,8),'#7a4a34',3.500,.1);B(rr(-5,-66,10,22,4),'#ffd166',3);B(el(0,-66,14,5),'#7a4a34',3.500,.1);for(const x of[-24,-10,8,24])L(`M${x} -40L${x*1.300} -18`,'#7a4a34',5);q.save();q.translate(0,-76);q.scale(.4,.4);icon('jahody');q.restore()},
  srdce(){ground(54,12);const p=po('M-46 0L-46 -48Q-54 -96 -22 -100Q-6 -102 0 -86Q6 -102 22 -100Q54 -96 46 -48L46 0');L(p,INK,19);L(p,'#ff8fa3',11);L('M-46 -48Q-54 -96 -22 -100','#ffd3dc',4);for(const[x,y]of[[-46,-24],[46,-24],[-42,-78],[42,-78],[0,-86]])flower(x,y+18,'#fff','#ffd166',.9)},
  duha(){for(const[r,c]of[[70,'#f0525f'],[60,'#ff9f43'],[50,'#ffd166'],[40,'#7bd389'],[30,'#4cc9f0'],[20,'#b388ff']]){if(r===70)L(`M${-r} 0A${r} ${r*1.2} 0 0 1 ${r} 0`,INK,19);L(`M${-r} 0A${r} ${r*1.2} 0 0 1 ${r} 0`,c,11)}for(const s of[-1,1])B(add(el(s*62,-6,15),el(s*44,-4,17),el(s*28,-3,13)),'#fff',3.500,.08)},
  stromek(l){ground(34,10);trunk(8,16);for(const[y,w,h]of[[-12,42,40],[-38,34,38],[-62,25,40]])B(po(`M${-w} ${y}Q${-w*.4} ${y-h*.5} 0 ${y-h}Q${w*.4} ${y-h*.5} ${w} ${y}Q0 ${y+10} ${-w} ${y}Z`),'#3f9e6a',4.500);for(const[x,y,c]of[[-24,-16,'#f0525f'],[2,-14,'#ffd166'],[24,-18,'#4cc9f0'],[-14,-42,'#ffd166'],[14,-44,'#f0525f'],[0,-68,'#4cc9f0']])B(el(x,y,5.500),c,2.500,.1);const s=new Path2D;for(let i=0;i<10;i++){const r=i%2?6:14,a=i/10*TAU-1.570;s.lineTo(Math.cos(a)*r,-104+Math.sin(a)*r)}s.closePath();B(s,'#ffe04a',3,.1)},
  schranka(l){ground(24,8);B(rr(-5,-44,10,48,3),'#a9744f');B(po('M-28 -44L-28 -70Q-28 -88 -8 -88L12 -88Q30 -88 30 -70L30 -44Z'),'#f0525f',4.500);B(po('M-28 -44L-28 -70Q-28 -88 -12 -88Q4 -88 4 -70L4 -44Z'),'#ff7f88',4);F(rr(-20,-70,16,5,2),INK);if(l){B(rr(24,-104,6,34,2),'#ffd166',3);B(rr(28,-106,20,13,2),'#ffd166',3)}else B(rr(20,-66,22,7,2),'#ffd166',3);if(W)F(po('M-26 -80Q0 -98 28 -80Q30 -90 12 -92L-8 -92Q-24 -92 -26 -80Z'),'#fff')},
  skritek(){ground(20,6);for(const s of[-1,1])B(el(s*9,-4,8,5),'#8a5a3c',3);B(po('M-17 -8Q-20 -34 0 -36Q20 -34 17 -8Q0 0 -17 -8Z'),'#4fb06a');B(rr(-17,-18,34,6,2),'#8a5a3c',2.500);B(el(0,-42,19,16),'#ffd9b8');for(const s of[-1,1])B(el(s*20,-42,6,5),'#ffd9b8',3);B(po('M-19 -38Q-16 -12 0 -8Q16 -12 19 -38Q10 -30 0 -32Q-10 -30 -19 -38Z'),'#fff',3);eyes(0,-44,7,3.200);B(el(0,-37,4.500),'#ff9f8a',2.500,.1);B(po('M-22 -48Q-12 -92 10 -96Q4 -84 22 -48Q0 -58 -22 -48Z'),'#f0525f')},
  bedynka(){ground(40,11);B(rr(-38,-46,76,48,6),'#d9a066');for(const y of[-31,-16])L(`M-36 ${y}L36 ${y}`,'#a9744f',4);B(rr(-42,-52,84,12,5),'#c98f5c');F(el(-13,-28,10,7),INK);F(el(13,-28,10,7),INK);for(const s of[-1,1]){F(el(s*13-3,-28,2.6,3.200),'#fff');F(el(s*13+4,-28,2.6,3.200),'#fff')}L('M-30 -58Q-20 -74 0 -70Q20 -74 30 -58','#7fd45c',6);if(W)F(po('M-42 -46Q0 -58 42 -46Q44 -56 34 -57L-34 -57Q-44 -56 -42 -46Z'),'#fff')},
  bouda(){ground(42,12);B(po('M-34 2L-34 -40L0 -66L34 -40L34 2Z'),'#ffcf7a');B(po('M-17 2L-17 -22Q0 -44 17 -22L17 2Z'),INK,3,0);const r=po('M-46 -36L0 -76L46 -36L38 -26L0 -58L-38 -26Z');B(r,'#f0525f');snow(r,9);B(rr(-14,-16,28,10,5),'#ff8fc7',2.500);q.save();q.translate(0,-49);q.scale(.26,.26);ICO.srdce();q.restore()},
  vitrina(){ground(46,12);B(rr(-46,-84,92,86,8),'#a9744f');F(rr(-39,-77,78,34,4),'#ffe9c4');F(rr(-39,-37,78,32,4),'#ffe9c4');B(rr(-52,-94,104,14,6),'#c98f5c');if(W)F(po('M-52 -86Q0 -102 52 -86Q54 -98 42 -99L-42 -99Q-54 -98 -52 -86Z'),'#fff')},
  darky(){ground(34,9);for(const[x,y,w,h,c,r]of[[-16,0,34,30,'#e8505b','#ffd166'],[17,4,28,22,'#4cc9f0','#fff'],[4,10,22,16,'#7bd389','#e8505b']]){B(rr(x-w/2,y-h,w,h,4),c,3.500);F(rr(x-3,y-h,6,h,0),r);B(add(el(x-6,y-h-4,6,4,.4),el(x+6,y-h-4,6,4,-.4)),r,2.500,0)}},
  stanek(){ground(40,11);B(rr(-34,-40,68,42,6),'#ff8fc7',4);for(const x of[-22,0,22])F(rr(x-5,-38,10,38,0),'#fff',.7);for(const x of[-32,32])B(rr(x-3,-92,6,54,2),'#fff',3);const p=po('M-44 -88L-32 -112L32 -112L44 -88Q33 -78 22 -88Q11 -78 0 -88Q-11 -78 -22 -88Q-33 -78 -44 -88Z');B(p,'#4cc9f0',4);q.save();q.clip(p);for(const x of[-22,10])F(rr(x,-116,13,40,0),'#fff');q.restore();for(const[x,c]of[[-15,'#ffc2e0'],[13,'#bfe9ff']]){L(`M${x} -40L${x} -52`,'#fff',4);B(add(el(x-5,-62,9),el(x+5,-62,9),el(x,-69,9)),c,3,.1)}},
  houpkun(){ground(38,9);L('M-38 -6Q0 12 38 -6',INK,10);L('M-38 -6Q0 12 38 -6','#f0525f',5);for(const x of[-18,18])B(rr(x-5,-30,10,30,4),'#fff3e0',3);B(po('M-28 -28Q-30 -50 -6 -48L10 -48Q14 -76 30 -80Q46 -76 48 -60L40 -54Q32 -58 28 -46Q28 -26 18 -26Z'),'#fff3e0',4);B(po('M12 -50Q8 -76 26 -82Q20 -66 22 -50Z'),'#b388ff',3);B(po('M-28 -38Q-46 -40 -42 -18Q-34 -24 -26 -30Z'),'#b388ff',3);F(el(35,-66,3),INK);B(rr(-14,-54,22,9,4),'#f0525f',3)},
  vlajka(){ground(16,5);B(rr(-4,-116,8,118,3),'#a9744f',3.500);B(po('M4 -112Q28 -122 50 -110L46 -66Q28 -76 4 -66Z'),'#4a3558',4);F(el(27,-94,10,9),'#fff');F(rr(21,-88,12,8,3),'#fff');F(el(23,-94,2.6),'#4a3558');F(el(31,-94,2.6),'#4a3558')},
  sane(){ground(46,9);L('M-44 0L34 0Q50 0 46 -16',INK,9);L('M-44 0L34 0Q50 0 46 -16','#ffd166',4);B(po('M-42 -12L-46 -50Q-34 -52 -32 -36L20 -30Q36 -30 38 -46Q48 -30 34 -10Z'),'#e8505b',4)}
};
/* plůtek a cestička se napojují na sousedy: m = bity S V J Z */
function fence(m){const c=W?'#f4f0fa':'#fff3e0';const bar=(a,b,x,y)=>{L(`M${a} ${b}L${x} ${y}`,INK,10);L(`M${a} ${b}L${x} ${y}`,c,4.500)};if(m&1){bar(0,-26,0,-76)}if(m&2){bar(0,-28,50,-28);bar(0,-13,50,-13)}if(m&8){bar(-50,-28,0,-28);bar(-50,-13,0,-13)}if(m&4)bar(0,-20,0,30);ground(9,4);B(po('M-7 0L-7 -36L0 -44L7 -36L7 0Z'),c,3.500)}
function path(m){const c=W?'#d9d2e0':'#e8d3a8',d=W?'#bdb3cc':'#cfb383',p=add(rr(-34,-84,68,68,24));if(m&1)p.addPath(rr(-30,-101,60,60,0));if(m&4)p.addPath(rr(-30,-60,60,61,0));if(m&2)p.addPath(rr(0,-80,51,60,0));if(m&8)p.addPath(rr(-51,-80,51,60,0));F(p,d);const i=add(rr(-28,-79,56,57,20));if(m&1)i.addPath(rr(-24,-101,48,60,0));if(m&4)i.addPath(rr(-24,-60,48,61,0));if(m&2)i.addPath(rr(0,-75,51,49,0));if(m&8)i.addPath(rr(-51,-75,51,49,0));F(i,c);for(const[x,y]of[[-12,-62],[12,-50],[-6,-36]])F(el(x,y,8,5.500),d,.75)}

/* ---------- ikony, střed [0,0], velikost asi 60 ---------- */
const ICO={
  mrkev(){q.save();q.rotate(.5);for(const a of[-.5,0,.5])B(el(Math.sin(a)*13,-28-Math.cos(a)*5,5,13,a),'#63c256',3);B(po('M-15 -18Q0 -28 15 -18Q12 14 0 32Q-12 14 -15 -18Z'),'#ff8f3c');L('M-9 -6L0 -4M10 2L2 3M-6 9L0 10','#d9662a',3);q.restore()},
  psenice(){for(const a of[-.42,0,.42]){q.save();q.translate(0,30);q.rotate(a);L('M0 0L0 -40',INK,7);L('M0 0L0 -40','#d99e2e',3.500);B(el(0,-46,8,17),'#f2c14e',3);L('M-6 -40L0 -45L6 -40M-6 -50L0 -55L6 -50','#c98a1e',2);q.restore()}B(rr(-13,2,26,9,4),'#e8574f',3)},
  jahody(){straw(0,3,1.250)},dyne(){pump(0,28,1.250)},
  kakao(){q.save();q.rotate(.6);B(el(0,0,19,29),'#b5562c');L('M-8 -24Q-14 0 -8 24M8 -24Q14 0 8 24M0 -28L0 28','#8a3f1e',2.500);q.restore();B(el(17,17,9,7),'#6b4032',3)},
  vejce(){B(po('M0 -29Q23 -10 21 8Q18 28 0 28Q-18 28 -21 8Q-23 -10 0 -29Z'),'#fff6e6')},
  mleko(){B(po('M-13 -20L-13 -32L13 -32L13 -20Q21 -12 21 -2L21 26Q21 31 16 31L-16 31Q-21 31 -21 26L-21 -2Q-21 -12 -13 -20Z'),'#fff');F(rr(-17,-1,34,22,3),'#9fdcf0');F(el(-5,8,7,5),INK,.8);F(el(9,14,5,4),INK,.8);B(rr(-15,-36,30,9,4),'#5b7cfa',3)},
  med(){B(rr(-22,-18,44,48,11),'#ffb52e');F(rr(-22,-18,44,14,0),'#ffd166',.7);B(rr(-25,-29,50,13,5),'#e8574f',3.500);B(po('M0 -2L10 4L10 16L0 22L-10 16L-10 4Z'),CREAM,3,.08)},
  vlna(){B(el(0,2,27),'#ff8fc7');L('M-22 -8Q0 -24 22 -4M-26 6Q0 -12 25 10M-20 18Q2 2 18 20M-8 -22Q18 -8 16 18','#d9609c',3.500)},
  ryba(){B(po('M20 0L36 -16Q32 0 36 16Z'),'#ff9f43');const p=po('M-32 2Q-16 -24 10 -18Q24 -12 26 0Q24 14 10 20Q-16 24 -32 2Z');B(p,'#ffb75e');q.save();q.clip(p);F(po('M-6 -24Q4 0 -6 24L6 24Q16 0 6 -24Z'),'#fff',.8);q.restore();F(el(-17,-2,4.400),INK);F(el(-18,-3.500,1.600),'#fff')},
  chleb(){B(po('M-30 8Q-36 -20 0 -22Q36 -20 30 8Q30 22 0 22Q-30 22 -30 8Z'),'#dc9a4c');L('M-14 -14Q-8 -4 -14 6M2 -16Q8 -5 2 6M18 -13Q23 -4 17 5','#fbe0b0',5)},
  kolac(){B(po('M-32 2L32 2L25 28L-25 28Z'),'#e0a860');for(const x of[-16,0,16])L(`M${x} 4L${x*.85} 26`,'#b9803f',2.500);B(po('M-36 4Q-32 -16 0 -18Q32 -16 36 4Q26 12 18 4Q9 12 0 4Q-9 12 -18 4Q-26 12 -36 4Z'),'#fff3e6',3.500);for(const x of[-17,1,18])straw(x,-15,.5)},
  zmrzlina(){B(poly(-17,2,17,2,0,38),'#e8b068');L('M-9 4L5 28M9 4L-5 28','#b9803f',2.500);B(add(el(-11,-6,15),el(11,-6,15)),'#ffd0e0');F(add(el(-11,-6,15),el(11,-6,15)),'#ffd0e0');B(el(0,-20,16),'#ff8fa3');straw(4,-37,.42)},
  medovnik(){B(po('M-32 -6L22 -24Q32 -22 32 -12L32 -4L-32 8Z'),'#ffd98a',3.500);B(po('M-32 6L32 -6L32 20Q32 26 26 26L-28 28Q-32 28 -32 22Z'),'#c98743',4);F(po('M-30 11L30 1L30 6L-30 16Z'),'#fff0d2');F(po('M-30 21L30 13L30 18L-30 25Z'),'#fff0d2');B(el(16,-24,8),'#ff6b7d',3);F(po('M-14 -10Q-10 -14 -6 -12L-8 -2Q-11 0 -13 -3Z'),'#ffb52e')},
  polevka(){B(po('M-34 -4L34 -4Q30 28 0 28Q-30 28 -34 -4Z'),'#79c7e3');B(el(0,-5,34,11),'#ff9636',3.500,.1);F(el(-8,-6,9,3),'#ffd9a8');F(el(10,-3,6,2),'#7bd389');L('M-10 -24q-6 -7 0 -14M6 -24q-6 -7 0 -14','#fff',4,.9)},
  svetr(){B(po('M-14 -26Q0 -16 14 -26L34 -10L26 8L19 3L19 28L-19 28L-19 3L-26 8L-34 -10Z'),'#e8505b');F(po('M-18 -2L18 -2L18 8L-18 8Z'),'#fff');for(const x of[-12,0,12])F(poly(x-5,3,x,-2,x+5,3,x,8),'#5b7cfa')},
  cokolada(){B(rr(-22,-30,44,56,5),'#7a4a34');for(let y=0;y<3;y++)for(let i=0;i<2;i++)B(rr(-17+i*18,-25+y*17,16,14,3),'#94604a',0,.2);B(po('M-25 4L25 4L25 30Q0 34 -25 30Z'),'#5b7cfa',3.500);F(po('M-25 4l8 6l8 -6l9 6l9 -6l8 6l8 -6v5h-50z'),'#dfe6ff')},
  sushi(){B(el(0,8,34,17),'#fff',4);B(rr(-23,-6,24,17,7),'#fff8ee',3);B(rr(-25,-13,28,12,6),'#ff8f6b',3);B(el(16,2,11,10),'#4a3558',3,0);F(el(16,0,8,6.500),'#fff');F(el(16,0,3.500),'#ff8f3c')},
  mince(){B(el(0,0,28),'#ffc93c');L(el(0,0,19),'#e09a12',4);F(po('M-3 -12L5 -12L5 12L-1 12L-1 -6L-6 -4L-6 -9Z'),'#e09a12')},
  srdce(){B(po('M0 28Q-34 4 -28 -14Q-20 -32 0 -14Q20 -32 28 -14Q34 4 0 28Z'),'#ff5a76')},
  hvezda(){const s=new Path2D;for(let i=0;i<10;i++){const r=i%2?13:30,a=i/10*TAU-1.570;s.lineTo(Math.cos(a)*r,2+Math.sin(a)*r)}s.closePath();B(s,'#ffd23f')},
  auto(){B(po('M-32 14Q-36 -4 -22 -6Q-16 -24 2 -24Q18 -24 24 -6Q36 -4 32 14Z'),'#f0525f');B(po('M-14 -7Q-10 -17 1 -17L1 -7Z'),'#bfe9f7',3);B(po('M7 -17Q14 -16 17 -7L7 -7Z'),'#bfe9f7',3);for(const x of[-18,18]){B(el(x,15,9),'#4a3558',3);F(el(x,15,4),'#e8e2f0')}},
  mesic(){B(po('M8 -28Q-26 -24 -26 4Q-24 30 6 29Q20 28 26 16Q0 20 -4 -4Q-4 -20 8 -28Z'),'#ffe27a')},
  vez(){B(rr(-17,-14,34,42,4),'#b9b4c7');B(po('M-23 -12L-23 -28L-13 -28L-13 -22L-5 -22L-5 -28L5 -28L5 -22L13 -22L13 -28L23 -28L23 -12Z'),'#d3cfe0',3.500);F(po('M-6 28L-6 14Q0 6 6 14L6 28Z'),INK);F(rr(-4,-4,8,9,3),INK)},
  prut(){L('M-26 26L18 -26',INK,10);L('M-26 26L18 -26','#c98f5c',5);L('M18 -26Q30 -8 24 10',INK,2.5);B(el(24,14,7),'#f0525f',3)},
  stetec(){q.save();q.rotate(.7);B(rr(-5,-34,10,38,4),'#d9a066',3.500);B(rr(-9,0,18,12,3),'#c7c1d6',3.500);B(po('M-9 12L9 12Q12 26 0 36Q-12 26 -9 12Z'),'#ff8fc7',3.5);q.restore()},
  mapa(){B(po('M-30 -20L-10 -28L10 -20L30 -28L30 20L10 28L-10 20L-30 28Z'),'#ffe9c4');L('M-10 -28L-10 20M10 -20L10 28','#c98f5c',2.500);L('M-20 10Q-6 -12 4 4T22 -10','#f0525f',3.500);F(el(22,-10,4.500),'#f0525f')},
  kniha(){B(rr(-27,-28,54,56,7),'#b388ff');F(rr(-21,-28,6,56,0),'#8a5fd6');q.save();q.translate(4,0);q.scale(.55,.55);ICO.hvezda();q.restore()},
  dopis(){B(rr(-30,-19,60,42,5),'#fff6e4');L('M-28 -16L0 7L28 -16',INK,3.500);q.save();q.translate(0,8);q.scale(.36,.36);ICO.srdce();q.restore()},
  foto(){B(rr(-30,-16,60,40,8),'#7fa8ff');B(rr(-12,-26,24,12,4),'#7fa8ff',3.500);B(el(0,4,14),'#fff6e4');F(el(0,4,8),INK);F(el(-3,1,3),'#fff');F(el(21,-8,3.500),'#ffe27a')},
  darek(){B(rr(-24,-10,48,38,4),'#ff8fc7');B(rr(-28,-20,56,14,4),'#ff8fc7',3.500);F(rr(-5,-20,10,48,0),'#ffd166');B(add(el(-11,-26,11,7,.4),el(11,-26,11,7,-.4)),'#ffd166',3)},
  pohar(c='#ffd23f'){L('M-17 -20Q-32 -20 -28 -6Q-24 4 -12 4M17 -20Q32 -20 28 -6Q24 4 12 4',INK,12);L('M-17 -20Q-32 -20 -28 -6Q-24 4 -12 4M17 -20Q32 -20 28 -6Q24 4 12 4',c,5);B(rr(-4,6,8,14,2),c,3.500);B(rr(-15,17,30,11,4),'#a9744f',3.500);B(po('M-19 -28L19 -28Q20 6 0 10Q-20 6 -19 -28Z'),c);q.save();q.translate(0,-11);q.scale(.28,.28);ICO.hvezda();q.restore()},
  pohar1(){ICO.pohar('#ffd23f')},pohar2(){ICO.pohar('#d9dde8')},pohar3(){ICO.pohar('#e0935a')},
  slunce(){for(let i=0;i<8;i++){q.save();q.rotate(i/8*TAU);B(poly(-6,-20,0,-33,6,-20),'#ffb347',3,.1);q.restore()}B(el(0,0,18),'#ffd23f')},
  dest(){B(add(el(-11,-8,14,12),el(8,-13,16,14),el(17,-4,11,10),rr(-22,-8,46,14,7)),'#dfeaf6');for(const[x,y]of[[-14,14],[1,20],[15,13]])B(po(`M${x} ${y-6}Q${x+6} ${y+4} ${x} ${y+7}Q${x-6} ${y+4} ${x} ${y-6}Z`),'#4cc9f0',2.500,.1)},
  vanice(){B(add(el(-11,-10,14,12),el(8,-15,16,14),el(17,-6,11,10),rr(-22,-10,46,14,7)),'#eef4fb');for(const[x,y]of[[-15,15],[0,21],[15,14]])B(el(x,y,4.500),'#fff',2.500,0)},
  micek(){B(el(0,0,24),'#ff6b6b');L('M-20 -10Q0 2 20 -10M-20 12Q0 0 20 12','#fff',4)},
  granule(){B(po('M-28 -2L28 -2L22 22L-22 22Z'),'#4cc9f0');B(add(el(-12,-6,10,7),el(3,-10,11,8),el(14,-5,9,6)),'#a9744f',3)},
  perla(){B(po('M-32 6Q-34 -26 0 -28Q34 -26 32 6Q20 12 0 12Q-20 12 -32 6Z'),'#ff9fc0');L('M-18 4L-12 -20M0 6L0 -24M18 4L12 -20','#d9688f',3);B(po('M-32 8Q-18 28 0 28Q18 28 32 8Q18 16 0 16Q-18 16 -32 8Z'),'#ffc2d6');B(el(0,6,12),'#fff');F(el(3,9,7),'#ffd9f0');F(el(-4,2,3.500),'#fff')},
  zamek(){L('M-13 -4L-13 -14Q-13 -28 0 -28Q13 -28 13 -14L13 -4',INK,14);L('M-13 -4L-13 -14Q-13 -28 0 -28Q13 -28 13 -14L13 -4','#c7c1d6',7);B(rr(-22,-6,44,34,8),'#ffc93c');F(el(0,8,5),INK);F(rr(-2.500,8,5,12,2),INK)},
  lup(){B(poly(-22,-26,20,0,-22,26),'#7bd389')},
  zidle(){}
};
function icon(k){(ICO[k]||ICO.hvezda)()}

/* ---------- auto zezadu ---------- */
function rider(a,steer,t,dx,z){q.save();q.translate(dx+steer*3,t?-58:-54);q.scale(z,z);q.translate(0,42);q.rotate(steer*.08);const k=CR[a]||CR.liska;
  if(k.ear==='tri'||k.ear==='tuft'||k.ear==='flop')for(const s of[-1,1])B(poly(s*12,-116,s*34,-146,s*39,-98),k.c);if(k.ear==='long')for(const s of[-1,1])B(el(s*15,-144,9.500,30,s*.14-steer*.12),k.c);if(k.ear==='round')for(const s of[-1,1])B(el(s*30,-120,14),k.ec||k.c);if(k.ear==='big')for(const s of[-1,1])B(el(s*36,-120,22),k.c);if(k.ear==='eye')for(const s of[-1,1])B(el(s*21,-116,15),k.c);
  const h=el(0,-88,42,35);B(h,k.c);if(k.ear==='spike'){const p=new Path2D;for(let i=0;i<=22;i++){const a=i/22*TAU,r=i%2?50:40;p.lineTo(Math.cos(a)*r,-88+Math.sin(a)*r*.85)}p.closePath();B(p,'#8a6248')}if(k.badger){q.save();q.clip(h);F(rr(-9,-126,18,80,0),'#fff');q.restore()}
  if(SE.xmas&&o_hat){B(po('M-30 -112Q-14 -152 22 -146Q30 -140 26 -132Q18 -134 30 -110Z'),'#e8505b');B(rr(-34,-118,68,12,6),'#fff',3.500);B(el(26,-134,7),'#fff',3)}q.restore()}
let o_hat=0;
export function drawCar(ctx,car,anim,o={}){
  q=ctx;const c=car.c||'#ff6b6b',t=car.b===1,d='#43207a',steer=o.steer||0;
  F(el(0,2,70,15),'#2b1b52',.25);
  const wy=t?-20:-15,wr=t?26:19;
  for(const s of[-1,1]){q.save();q.translate(s*(t?52:49),wy+(s*steer>0?1.500:-1.500));B(rr(-13,-wr,26,wr*2,10),'#4a3558',4.500,.1);for(let i=-2;i<3;i++)F(rr(-13,i*9-2+(anim*9%9),26,3,1),'#2d1d3d',.8);q.restore()}
  if(t){B(rr(-36,-46,72,34,9),c,5);B(rr(-46,-74,92,34,13),c,5);for(const s of[-1,1])B(po(`M${s*34} -56Q${s*72} -62 ${s*70} -34L${s*56} -34Q${s*52} -46 ${s*34} -46Z`),c,4.5)}
  else B(po('M-52 -14Q-64 -44 -42 -62Q-20 -76 0 -76Q20 -76 42 -62Q64 -44 52 -14Q0 -4 -52 -14Z'),c,5,.17,8);
  /* řidič, případně spolujezdec a mazlíček */
  o_hat=!!o.hat;if(car.p){const[k,ci]=car.p.split('.');q.save();q.translate(car.a2?0:(car.a==='zajic'?41:43),(t?-74:-70)-(car.a2?16:0));q.scale(.62,.62);petBack(k,+ci);q.restore()}
  if(car.a2){rider(car.a2,steer,t,25,.64);rider(car.a,steer,t,-25,.64)}else rider(car.a,steer,t,car.p?-9:0,.8);
  if(t){const p=rr(-46,-62,92,26,9);B(p,c,5);B(rr(-22,-40,44,20,6),'#fff3e0',3.500);for(const s of[-1,1])B(el(s*36,-50,7.500),'#ff4a4a',3)}
  else{const p=po('M-54 -14Q-60 -40 -46 -50Q0 -60 46 -50Q60 -40 54 -14Q0 -4 -54 -14Z');B(p,c,5,.17,8);if(car.b===0){q.save();q.clip(p);for(const[x,y,r]of[[-30,-40,7],[30,-40,7],[-14,-22,5],[14,-22,5]])F(el(x,y,r),INK,.85);q.restore()}for(const s of[-1,1])B(el(s*40,-32,8,9),'#ff4a4a',3.500);B(rr(-19,-24,38,14,5),'#fff',3)}
  const y=t?-50:-41;q.save();q.translate(0,y);q.scale(.34,.34);sticker(car.s||0);q.restore();
  B(rr(-58,-15,116,10,5),'#d9d4e6',3.500);
  if(o.turbo)for(const s of[-1,1]){const l=26+Math.random()*22;F(po(`M${s*26-9} -8Q${s*26} ${l*1.500} ${s*26+9} -8Z`),'#ff8f3c');F(po(`M${s*26-5} -8Q${s*26} ${l*.8} ${s*26+5} -8Z`),'#fff3a0')}
}
function sticker(i){if(i===1)ICO.srdce();else if(i===2)ICO.hvezda();else if(i===3)B(poly(6,-34,-18,4,-3,4,-8,34,18,-6,3,-6),'#ffe04a');else if(i===4)flower(0,26,'#fff','#ffb03b',2);else if(i===5){F(rr(-40,-14,80,9,0),'#fff');F(rr(-40,4,80,9,0),'#fff')}else if(i===6)for(const[x,y]of[[-44,-8],[-16,14],[14,-12],[42,10]])F(el(x,y,9),'#fff');else if(i===7)ICO.mrkev()}

/* ---------- mezipaměť spritů ---------- */
const SIZE={sopka:[330,190,165],majak:[150,300,75],kolotoc:[210,170,105],truhlice:[150,110,72],stanek:[110,130,55],houpkun:[110,100,52],vlajka:[90,130,25],balon:[130,190,65],altan:[150,150,75],duha:[170,130,85],stodola:[210,180,105],chlev:[220,160,110],ovcin:[200,150,100],vitrina:[120,120,60],molo:[200,190,90,110],pekarna:[190,180,95],kuchyne:[180,170,90],cokoladovna:[190,180,95],garaz:[180,140,90],zmrz:[160,170,80],pletarna:[160,170,80],vcelin:[160,100,80],kurnik:[130,150,65],nastenka:[130,130,65],kvetstrom:[130,140,65],strom:[130,140,65],podzim:[130,140,65],balvan:[130,90,65]};
const DRAW={
  cr:(a)=>critter(a[1],a[2]&&a[2]!=='-'?a[2]:null,{blink:a[3]==='1',hat:1,up:a[4]==='1'}),fa:a=>FARM[a[1]](a[2]==='1',a[3]==='1'),crop:a=>CROP[a[1]](+a[2]),bl:a=>BLD[a[1]](a[2]==='1'),
  pe:a=>pet(a[1],+a[2],+a[3],+a[4],a[5]==='1'),nat:a=>NAT[a[1]](a[2]?+a[2]:undefined),de:a=>DEC[a[1]](a[2]==='1'),fence:a=>fence(+a[1]),path:a=>path(+a[1]),ic:a=>icon(a[1]),st:a=>sticker(+a[1])
};
export function setScale(px){if(Math.abs(px-PX)>.01){PX=px;cache.clear()}}
export function sprite(key,scale=1){
  const ck=scale===1?key:key+'@'+scale;let s=cache.get(ck);if(s)return s;
  const a=key.split(':'),z=SIZE[a[1]];let w=140,h=205,ox=70,oy=null;if(a[0]==='fa'){w=170;h=130;ox=80}if(a[0]==='pe'){w=196;h=150;ox=108}if(a[0]==='crop'){w=130;h=120;ox=65}
  if(a[0]==='ic'||a[0]==='st'){w=h=90;ox=45;oy=45}else if(a[0]==='fence'||a[0]==='path'){w=112;h=150;ox=56;oy=108}else if(z){w=z[0]+16;h=z[1]+16;ox=z[2]+8;oy=z[3]?z[3]+8:null}
  if(oy==null)oy=h-(a[0]==='crop'||a[0]==='de'?38:z?20:22);
  const c=document.createElement('canvas'),k=PX*scale;c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const old=q;q=c.getContext('2d');q.scale(k,k);q.translate(ox,oy);(DRAW[a[0]])(a);q=old;
  if(cache.size>520)cache.clear();s={c,w,h,ox,oy};cache.set(ck,s);return s
}
/* nakreslí sprit v souřadnicích, kde 100 jednotek = 1 políčko */
export function put(ctx,key,x,y,s=1,sx=1){const p=sprite(key);if(s===1&&sx===1)ctx.drawImage(p.c,x-p.ox,y-p.oy,p.w,p.h);else{ctx.save();ctx.translate(x,y);ctx.scale(s*sx,s);ctx.drawImage(p.c,-p.ox,-p.oy,p.w,p.h);ctx.restore()}}
/* ikona pro HTML */
const urls=new Map();
export function iconURL(key,px=96){const k=key+px;if(urls.has(k))return urls.get(k);const a=key.split(':'),c=document.createElement('canvas');c.width=c.height=px;const old=q;q=c.getContext('2d');
  const ic=a[0]==='ic'||a[0]==='st',z=SIZE[a[1]],h=z?Math.max(z[0],z[1])+14:a[0]==='cr'?190:a[0]==='pe'?128:a[0]==='fa'?112:a[0]==='fence'||a[0]==='path'?112:132,s=px/(ic?84:h);q.scale(s,s);if(ic)q.translate(42,42);else if(a[0]==='path')q.translate(h/2,h/2+50);else q.translate(h/2+(a[0]==='pe'?10:0),h-(z?18:12));if(a[0]==='crx'){}DRAW[a[0]](a);q=old;const u=c.toDataURL();urls.set(k,u);return u}
export function faceURL(k,px=96){const id='face'+k+px;if(urls.has(id))return urls.get(id);const c=document.createElement('canvas');c.width=c.height=px;const old=q;q=c.getContext('2d');const s=px/118;q.scale(s,s);q.translate(59,150);const long=CR[k].ear==='long';if(long){q.translate(0,-2);q.scale(.8,.8);q.translate(0,8)}head(k,{});q=old;const u=c.toDataURL();urls.set(id,u);return u}
export function carURL(car,px=150){const id='car'+JSON.stringify(car)+px;if(urls.has(id))return urls.get(id);const c=document.createElement('canvas');c.width=px;c.height=px;const old=q,x=c.getContext('2d');const s=px/170;x.scale(s,s);x.translate(85,152);drawCar(x,car,0);q=old;const u=c.toDataURL();urls.set(id,u);return u}
export const drawHead=(ctx,k,o)=>{const old=q;q=ctx;head(k,o);q=old};
export function withCtx(ctx,f){const old=q;q=ctx;f({B,F,L,el,rr,po,add,poly,eyes,cheeks,ground,straw,pump,icon,CR});q=old}
export const KEYS={CR:Object.keys(CR),FARM:Object.keys(FARM),CROP:Object.keys(CROP),BLD:Object.keys(BLD),NAT:Object.keys(NAT),DEC:Object.keys(DEC),ICO:Object.keys(ICO)};
