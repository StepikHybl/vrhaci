// Veškerá grafika se kreslí kódem do předem připravených obrázků, za běhu se jen skládá.
import {TAU,HP,rng} from './levels.js';
export const INK='#35101a',CREAM='#fff1d6',FONT='"Titan One",Rubik,system-ui,sans-serif';
export const S={W:0,H:0,D:1,R:0,LN:0};
let cache={},bgKey='',bg=null;
export const reset=()=>{cache={};bgKey=''};
const memo=(k,w,h,f)=>cache[k]||=sheet(w,h,f);
export function sheet(w,h,f){const c=document.createElement('canvas');c.width=Math.ceil(w*S.D);c.height=Math.ceil(h*S.D);const q=c.getContext('2d');q.scale(S.D,S.D);f(q);return c}
const grad=(q,x0,y0,x1,y1,...cs)=>{const g=q.createLinearGradient(x0,y0,x1,y1);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g};
const disc=(q,x,y,r,c)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,TAU);q.fill()};

/* ---------- nože: tvar čepele je sbírka, barva rukojeti patří hráči ---------- */
export const KNIVES=[
  {n:'Klasik',c:0,d:'M0 1C9 14 10 34 9 57L-9 57C-10 34 -9 14 0 1Z'},
  {n:'Kris',c:5,d:'M0 1C9 8 1 16 8 25C14 33 5 41 9 57L-9 57C-14 45 -2 39 -7 29C-12 19 -4 12 0 1Z'},
  {n:'Vidlička',c:15,d:'M-11 2L-7 2L-6 24L-2 24L-1.8 1L1.8 1L2 24L6 24L7 2L11 2L12 30C12 38 5 41 4 45L4 57L-4 57L-4 45C-5 41 -12 38 -12 30Z'},
  {n:'Kunai',c:30,d:'M0 1L12 34L4 46L4 57L-4 57L-4 46L-12 34Z'},
  {n:'Šíp',c:50,d:'M0 1L12 22L3.500 18L3.500 57L-3.500 57L-3.500 18L-12 22Z'},
  {n:'Meč',c:80,d:'M0 1L8 13L8 57L-8 57L-8 13Z'},
  {n:'Sekera',c:120,d:'M-4 2L4 2L4 8C12 3 19 4 23 9C25 20 21 31 22 37C15 38 8 36 4 32L4 57L-4 57Z'}
];
const COL={me:['#ffc83d','#d98c0c','#fff0b3'],mate:['#6fd3ff','#2f93cf','#d7f3ff'],pre:['#a5754c','#6e4628','#c99e74'],gold:['#ff7a3c','#c9430f','#ffd0a8']};
export function knife(kind,skin=0){
  const L=S.LN,u=L/100;
  return memo('k'+kind+skin,L*.56,L*1.08,q=>{
    q.scale(u,u);q.translate(28,2);const p=new Path2D(KNIVES[skin].d),[c,d,l]=COL[kind],g=kind==='gold';
    q.lineJoin='round';q.strokeStyle=INK;q.lineWidth=7;q.stroke(p);
    q.fillStyle=g?grad(q,-10,0,10,0,'#fff8c9','#ffe04a'):kind==='pre'?grad(q,-10,0,10,0,'#c7b8ad','#9c8b80'):grad(q,-10,0,10,0,'#ffffff','#d3dfe6');q.fill(p);
    q.save();q.clip(p);q.fillStyle=g?'#e8a911':kind==='pre'?'#7d6c62':'#93a8b5';q.fillRect(0,0,30,60);q.fillStyle='#ffffffb0';q.fillRect(-5.5,6,2.2,50);q.restore();
    const w=skin===5?19:14;
    q.fillStyle=INK;q.beginPath();q.roundRect(-w-2.5,53.500,w*2+5,11,5);q.roundRect(-9.5,58,19,42,8);q.fill();
    q.fillStyle=grad(q,0,56,0,62,'#ffe08a','#c98a1e');q.beginPath();q.roundRect(-w,56,w*2,6,3);q.fill();
    q.fillStyle=c;q.beginPath();q.roundRect(-6.500,64.500,13,32.500,5);q.fill();
    q.save();q.clip();q.fillStyle=d;q.fillRect(1.5,60,10,40);q.strokeStyle=INK+'70';q.lineWidth=2.4;for(let y=66;y<98;y+=7.5){q.beginPath();q.moveTo(-8,y+4);q.lineTo(8,y-1);q.stroke()}q.fillStyle=l;q.fillRect(-5,66,2.200,27);q.restore();
    disc(q,0,99,5.6,INK);disc(q,0,99,3.4,'#f0bd4a')
  })
}
export const drawKnife=(x,kind,skin,sc=1)=>{const L=S.LN*sc;x.drawImage(knife(kind,skin),-L*.28,-L*.02,L*.56,L*1.08)};

/* ---------- věci na kole ---------- */
export const apple=gold=>memo('ap'+gold,S.R*.46,S.R*.52,q=>{const R=S.R,m=R*.23,r=R*.165;q.translate(m,R*.3);q.lineCap='round';
  q.strokeStyle=INK;q.lineWidth=R*.05;q.beginPath();q.moveTo(0,-r*.6);q.quadraticCurveTo(0,-r*1.1,r*.25,-r*1.45);q.stroke();
  q.fillStyle=INK;q.beginPath();q.ellipse(r*.62,-r*1.12,r*.5,r*.28,-.5,0,TAU);q.fill();q.fillStyle='#4f9e2c';q.beginPath();q.ellipse(r*.62,-r*1.12,r*.36,r*.16,-.5,0,TAU);q.fill();
  q.fillStyle=INK;q.beginPath();q.arc(-r*.32,0,r*.97,0,TAU);q.arc(r*.32,0,r*.97,0,TAU);q.fill();
  q.fillStyle=gold?grad(q,-r,-r,r,r,'#fff3a0','#f2a60c'):grad(q,-r,-r,r,r,'#b6e24d','#6fae22');q.beginPath();q.arc(-r*.3,0,r*.79,0,TAU);q.arc(r*.3,0,r*.79,0,TAU);q.fill();
  q.fillStyle='#ffffffb0';q.beginPath();q.ellipse(-r*.5,-r*.3,r*.18,r*.32,.5,0,TAU);q.fill()});
export const bomb=()=>memo('bomb',S.R*.5,S.R*.56,q=>{const R=S.R,r=R*.18;q.translate(R*.25,R*.34);q.lineCap='round';
  q.strokeStyle=INK;q.lineWidth=R*.07;q.beginPath();q.moveTo(0,-r);q.quadraticCurveTo(r*.1,-r*1.6,r*.6,-r*1.5);q.stroke();q.strokeStyle='#e8c48a';q.lineWidth=R*.03;q.stroke();
  disc(q,0,0,r*1.14,'#fff1d6');disc(q,0,0,r,'#1b1420');disc(q,-r*.35,-r*.38,r*.24,'#8f8299');disc(q,r*.68,-r*1.5,r*.3,'#ff7a1f');disc(q,r*.68,-r*1.5,r*.15,'#ffe66b');
  q.strokeStyle='#ff5a4d';q.lineWidth=r*.22;q.beginPath();q.moveTo(-r*.3,-r*.05);q.lineTo(r*.3,r*.55);q.moveTo(r*.3,-r*.05);q.lineTo(-r*.3,r*.55);q.stroke()});
export const heart=()=>memo('heart',40,40,q=>{q.scale(40/24,40/24);const p=new Path2D('M12 21C4 15 2 11 2 8a5 5 0 0110-1.500A5 5 0 0122 8c0 3-2 7-10 13z');q.fillStyle='#ff4f5e';q.fill(p);q.strokeStyle=INK;q.lineWidth=1.8;q.stroke(p)});

/* ---------- kola ---------- */
const PAIRS=[['#f6d08a','#d9483b'],['#f9e8c4','#17787f'],['#f3bd42','#7c2f62'],['#f9ecd2','#2b57a6'],['#f0a35c','#fff1d6']];
const sect=(q,n,r,cs,o=0)=>{for(let i=0;i<n;i++){q.fillStyle=cs[i%cs.length];q.beginPath();q.moveTo(0,0);q.arc(0,0,r,o+i/n*TAU,o+(i+1)/n*TAU+.01);q.fill()}};
const grain=(q,r,al='38')=>{q.save();q.beginPath();q.arc(0,0,r,0,TAU);q.clip();q.strokeStyle=INK+al;q.lineWidth=2.2;for(const y of[-.55,-.18,.2,.57]){q.beginPath();q.moveTo(-r,y*r);q.lineTo(r,y*r);q.stroke()}q.lineWidth=1;for(let i=0;i<18;i++){const y=(i/18*2-1)*r+3;q.beginPath();q.moveTo(-r*.8+i*13%70,y);q.quadraticCurveTo(0,y+5,r*.6-i*9%50,y);q.stroke()}q.restore()};
const rim=(q,r,a,b,nails=12)=>{disc(q,0,0,r,INK);q.fillStyle=grad(q,-r,-r,r,r,a,b);q.beginPath();q.arc(0,0,r*.975,0,TAU);q.fill();
  if(nails)for(let i=0;i<nails;i++){const t=i/nails*TAU+.13;disc(q,Math.cos(t)*r*.925+1,Math.sin(t)*r*.925+1.5,r*.03,INK);disc(q,Math.cos(t)*r*.925,Math.sin(t)*r*.925,r*.026,'#ffe08a')}
  disc(q,0,0,r*.875,INK)};
const hub=(q,r)=>{disc(q,0,0,r*.13,INK);disc(q,0,0,r*.1,'#d9a441');disc(q,-r*.025,-r*.03,r*.045,'#ffeaa8')};
const text=(q,s,x,y,z,c)=>{q.fillStyle=c;q.font=`${z}px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.fillText(s,x,y)};
const FACE={
  stripe(q,r,[a,b]){rim(q,r,'#b06a37','#6b3a1d');sect(q,16,r*.85,[a,b]);disc(q,0,0,r*.4,INK);disc(q,0,0,r*.37,a);grain(q,r*.85);hub(q,r)},
  target(q,r,[a,b]){rim(q,r,'#b06a37','#6b3a1d');[.85,.68,.51,.34].forEach((k,i)=>disc(q,0,0,r*k,i%2?b:a));grain(q,r*.85);hub(q,r)},
  star(q,r,[a,b]){rim(q,r,'#b06a37','#6b3a1d');disc(q,0,0,r*.85,a);q.fillStyle=b;q.strokeStyle=INK;q.lineWidth=2.5;q.beginPath();for(let i=0;i<16;i++){const R=i%2?r*.38:r*.8,t=i/16*TAU;q.lineTo(Math.cos(t)*R,Math.sin(t)*R)}q.closePath();q.fill();q.stroke();disc(q,0,0,r*.27,a);grain(q,r*.85);hub(q,r)},
  log(q,r){disc(q,0,0,r,INK);const n=rng(5);q.fillStyle='#6e4526';q.beginPath();for(let i=0;i<=60;i++){const t=i/60*TAU,k=r*(.95+n()*.035);q.lineTo(Math.cos(t)*k,Math.sin(t)*k)}q.fill();disc(q,0,0,r*.87,'#8d5c34');disc(q,0,0,r*.84,'#f0c98d');
    q.strokeStyle='#b77a45';for(let k=.76;k>.05;k-=.095){q.lineWidth=1.5+n()*2.2;q.beginPath();for(let i=0;i<=40;i++){const t=i/40*TAU,z=r*k*(1+.025*Math.sin(t*3+k*9));q.lineTo(Math.cos(t)*z+r*.03,Math.sin(t)*z)}q.stroke()}
    q.strokeStyle='#8d5c34';q.lineWidth=3;for(const t of[.4,2.3,4.5]){q.beginPath();q.moveTo(Math.cos(t)*r*.84,Math.sin(t)*r*.84);q.lineTo(Math.cos(t+.05)*r*.5,Math.sin(t+.05)*r*.5);q.stroke()}},
  dart(q,r){disc(q,0,0,r,INK);disc(q,0,0,r*.97,'#241c26');const N=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];sect(q,20,r*.78,['#1c1720','#f3e2bd'],-HP-TAU/40);
    for(const k of[.78,.5]){q.save();q.beginPath();q.arc(0,0,r*k,0,TAU);q.arc(0,0,r*(k-.07),0,TAU,true);q.clip();sect(q,20,r*.8,['#d23b35','#2a8a52'],-HP-TAU/40);q.restore()}
    q.strokeStyle='#d8d8dc';q.lineWidth=1.1;for(let i=0;i<20;i++){const t=i/20*TAU-HP-TAU/40;q.beginPath();q.moveTo(Math.cos(t)*r*.12,Math.sin(t)*r*.12);q.lineTo(Math.cos(t)*r*.78,Math.sin(t)*r*.78);q.stroke()}
    N.forEach((n,i)=>{const t=i/20*TAU-HP;text(q,n,Math.cos(t)*r*.875,Math.sin(t)*r*.875,r*.115,'#fff1d6')});disc(q,0,0,r*.12,'#2a8a52');disc(q,0,0,r*.06,'#d23b35')},
  lemon(q,r){disc(q,0,0,r,INK);disc(q,0,0,r*.97,'#f7c81e');disc(q,0,0,r*.89,'#fff8d8');for(let i=0;i<9;i++){q.save();q.rotate(i/9*TAU);q.fillStyle=grad(q,0,0,r*.8,0,'#ffe96b','#fbd42a');q.beginPath();q.moveTo(r*.09,0);q.lineTo(r*.72,-r*.225);q.quadraticCurveTo(r*.88,0,r*.72,r*.225);q.closePath();q.fill();q.strokeStyle='#ffffffa0';q.lineWidth=2;q.beginPath();q.moveTo(r*.3,-r*.03);q.lineTo(r*.6,-r*.1);q.moveTo(r*.35,r*.05);q.lineTo(r*.66,r*.08);q.stroke();q.restore()}},
  wagon(q,r){disc(q,0,0,r,INK);disc(q,0,0,r*.97,'#59606b');disc(q,0,0,r*.9,INK);q.fillStyle=grad(q,-r,-r,r,r,'#c07a3e','#7a4320');q.beginPath();q.arc(0,0,r*.87,0,TAU);q.fill();disc(q,0,0,r*.66,INK);disc(q,0,0,r*.63,'#4a2413');for(let i=0;i<8;i++){q.save();q.rotate(i/8*TAU);q.fillStyle=INK;q.fillRect(0,-r*.075,r*.7,r*.15);q.fillStyle='#d18d4e';q.fillRect(0,-r*.05,r*.72,r*.1);q.fillStyle='#f0b67a';q.fillRect(0,-r*.05,r*.72,r*.03);q.restore()}disc(q,0,0,r*.27,INK);disc(q,0,0,r*.235,'#c07a3e');hub(q,r)},
  shield(q,r,[a,b]){rim(q,r,'#c9d3da','#6f7f8b',16);sect(q,4,r*.85,[b,a]);q.fillStyle='#d9e2e8';q.strokeStyle=INK;q.lineWidth=2.5;for(const o of[0,HP]){q.save();q.rotate(o);q.beginPath();q.rect(-r*.85,-r*.06,r*1.7,r*.12);q.fill();q.restore()}disc(q,0,0,r*.3,INK);q.fillStyle=grad(q,-r*.3,-r*.3,r*.3,r*.3,'#ffffff','#7d8d99');q.beginPath();q.arc(0,0,r*.265,0,TAU);q.fill()},
  cookie(q,r){disc(q,0,0,r,INK);disc(q,0,0,r*.97,'#b8743a');disc(q,0,0,r*.91,'#dba05c');const n=rng(11);for(let i=0;i<46;i++){const t=n()*TAU,k=Math.sqrt(n())*r*.85;disc(q,Math.cos(t)*k,Math.sin(t)*k,r*.016,'#b8743a')}for(let i=0;i<15;i++){const t=i*2.4,k=r*.215*Math.sqrt(i);disc(q,Math.cos(t)*k,Math.sin(t)*k,r*.088,INK);disc(q,Math.cos(t)*k-1,Math.sin(t)*k-2,r*.07,'#5b2c1c');disc(q,Math.cos(t)*k-r*.025,Math.sin(t)*k-r*.03,r*.018,'#a8674a')}},
  melon(q,r){disc(q,0,0,r,INK);disc(q,0,0,r*.975,'#2f8f3f');q.strokeStyle='#17602a';q.lineWidth=r*.05;for(let i=0;i<20;i++){const a=i/20*TAU;q.beginPath();q.moveTo(Math.cos(a)*r*.86,Math.sin(a)*r*.86);q.lineTo(Math.cos(a+.07)*r*.96,Math.sin(a+.07)*r*.96);q.stroke()}disc(q,0,0,r*.86,'#e9f6cf');const g=q.createRadialGradient(0,0,0,0,0,r*.8);g.addColorStop(0,'#ff8a85');g.addColorStop(1,'#ec3e4a');q.fillStyle=g;q.beginPath();q.arc(0,0,r*.8,0,TAU);q.fill();for(let i=0;i<22;i++){const a=i/11*TAU+(i>10?.28:0),k=i>10?r*.36:r*.62;q.save();q.rotate(a);q.fillStyle=INK;q.beginPath();q.ellipse(k,0,r*.052,r*.028,0,0,TAU);q.fill();q.fillStyle='#ffffff90';q.beginPath();q.arc(k-2,-1,1.3,0,TAU);q.fill();q.restore()}},
  clock(q,r){disc(q,0,0,r,INK);q.fillStyle=grad(q,-r,-r,r,r,'#ffe08a','#a8701a');q.beginPath();q.arc(0,0,r*.975,0,TAU);q.fill();disc(q,0,0,r*.89,INK);disc(q,0,0,r*.865,'#fff8e6');disc(q,0,0,r*.5,'#f6e7c4');q.strokeStyle=INK;for(let i=0;i<60;i++){const a=i/60*TAU;q.lineWidth=i%5?1.3:4;q.beginPath();q.moveTo(Math.cos(a)*r*.84,Math.sin(a)*r*.84);q.lineTo(Math.cos(a)*r*(i%5?.8:.77),Math.sin(a)*r*(i%5?.8:.77));q.stroke()}
    for(let i=1;i<=12;i++){const a=i/12*TAU-HP;text(q,i,Math.cos(a)*r*.64,Math.sin(a)*r*.64,r*.165,INK)}q.lineCap='round';q.lineWidth=r*.075;q.beginPath();q.moveTo(0,0);q.lineTo(-r*.25,-r*.2);q.stroke();q.lineWidth=r*.055;q.beginPath();q.moveTo(0,0);q.lineTo(r*.3,-r*.38);q.stroke();q.strokeStyle='#d9483b';q.lineWidth=r*.022;q.beginPath();q.moveTo(-r*.05,-r*.15);q.lineTo(r*.16,r*.5);q.stroke();disc(q,0,0,r*.075,'#d9483b')},
  disc(q,r){disc(q,0,0,r,'#120d14');disc(q,0,0,r*.975,'#2a212d');q.strokeStyle='#4a3d4d';q.lineWidth=1.1;for(let k=.42;k<.96;k+=.038){q.beginPath();q.arc(0,0,r*k,0,TAU);q.stroke()}for(const a of[-.9,2.24]){q.fillStyle='#ffffff20';q.beginPath();q.moveTo(0,0);q.arc(0,0,r*.96,a,a+.55);q.fill();q.fillStyle='#ffffff18';q.beginPath();q.moveTo(0,0);q.arc(0,0,r*.96,a+.15,a+.35);q.fill()}disc(q,0,0,r*.37,INK);sect(q,2,r*.35,['#ffc83d','#e8602f']);q.strokeStyle=INK;q.lineWidth=2;q.beginPath();q.arc(0,0,r*.25,0,TAU);q.stroke();text(q,'A',0,-r*.15,r*.12,INK);disc(q,0,0,r*.05,INK)},
  lucky(q,r){disc(q,0,0,r,INK);q.fillStyle=grad(q,-r,-r,r,r,'#ffe08a','#b77a1c');q.beginPath();q.arc(0,0,r*.975,0,TAU);q.fill();sect(q,12,r*.86,['#d9483b','#fff1d6','#17787f','#f3bd42']);q.strokeStyle=INK;q.lineWidth=2;for(let i=0;i<12;i++){const a=i/12*TAU;q.beginPath();q.moveTo(0,0);q.lineTo(Math.cos(a)*r*.86,Math.sin(a)*r*.86);q.stroke()}['5','10','3','20','7','50','2','15','9','30','1','99'].forEach((s,i)=>{q.save();q.rotate((i+.5)/12*TAU);q.translate(r*.66,0);q.rotate(HP);text(q,s,0,0,r*.15,i%4===1||i%4===3?INK:'#fff1d6');q.restore()});for(let i=0;i<24;i++){const a=i/24*TAU;disc(q,Math.cos(a)*r*.918,Math.sin(a)*r*.918,r*.034,i%2?'#fff':'#ff6a4d')}disc(q,0,0,r*.24,INK);disc(q,0,0,r*.205,'#ffc83d');text(q,'★',0,r*.01,r*.25,INK)},
  cog(q,r){q.fillStyle=INK;q.beginPath();for(let i=0;i<48;i++){const k=i%4<2?r:r*.88,a=(i+(i%2?.35:-.35)*(i%4<2?1:-1))/48*TAU;q.lineTo(Math.cos(a)*k,Math.sin(a)*k)}q.fill();q.save();q.scale(.965,.965);q.fillStyle=grad(q,-r,-r,r,r,'#d7e0e6','#5f7180');q.beginPath();for(let i=0;i<48;i++){const k=i%4<2?r:r*.88,a=(i+(i%2?.35:-.35)*(i%4<2?1:-1))/48*TAU;q.lineTo(Math.cos(a)*k,Math.sin(a)*k)}q.fill();q.restore();disc(q,0,0,r*.72,INK);disc(q,0,0,r*.695,'#8597a5');for(let i=0;i<6;i++){const a=i/6*TAU;disc(q,Math.cos(a)*r*.46,Math.sin(a)*r*.46,r*.155,INK);disc(q,Math.cos(a)*r*.46+2,Math.sin(a)*r*.46+3,r*.125,'#4a5966')}disc(q,0,0,r*.22,INK);disc(q,0,0,r*.19,'#e8602f');disc(q,0,0,r*.08,INK)},
  pizza(q,r){disc(q,0,0,r,INK);disc(q,0,0,r*.97,'#c97f38');disc(q,0,0,r*.92,'#e5a254');disc(q,0,0,r*.83,'#c5381f');disc(q,0,0,r*.8,'#ffcf5a');const n=rng(4);for(let i=0;i<26;i++){const t=n()*TAU,k=Math.sqrt(n())*r*.72;q.fillStyle='#ffe08c';q.beginPath();q.ellipse(Math.cos(t)*k,Math.sin(t)*k,r*.1,r*.05,t,0,TAU);q.fill()}for(let i=0;i<9;i++){const t=i*2.4+.5,k=r*.24*Math.sqrt(i+.4);disc(q,Math.cos(t)*k,Math.sin(t)*k,r*.125,'#8c2016');disc(q,Math.cos(t)*k-1,Math.sin(t)*k-1.5,r*.107,'#d9402f');disc(q,Math.cos(t)*k-r*.04,Math.sin(t)*k-r*.02,r*.017,'#ff9c7a')}for(let i=0;i<9;i++){const t=i*2.1+1.3,k=r*(.3+.42*n());q.save();q.translate(Math.cos(t)*k,Math.sin(t)*k);q.rotate(t);q.fillStyle='#3f8f35';q.beginPath();q.ellipse(0,0,r*.075,r*.03,0,0,TAU);q.fill();q.restore()}q.strokeStyle='#a8551e';q.lineWidth=2.5;for(let i=0;i<4;i++){const a=i/8*TAU;q.beginPath();q.moveTo(Math.cos(a)*r*.92,Math.sin(a)*r*.92);q.lineTo(-Math.cos(a)*r*.92,-Math.sin(a)*r*.92);q.stroke()}},
  donut(q,r){disc(q,0,0,r,INK);disc(q,0,0,r*.97,'#d8944d');q.fillStyle='#ff8fbd';q.strokeStyle='#d95f93';q.lineWidth=3;q.beginPath();for(let i=0;i<=80;i++){const t=i/80*TAU,k=r*(.86+.045*Math.sin(t*9));q.lineTo(Math.cos(t)*k,Math.sin(t)*k)}q.fill();q.stroke();const n=rng(9),cs=['#fff1d6','#6fd3ff','#ffe04a','#8ecb34','#7c2f62'];q.lineCap='round';for(let i=0;i<44;i++){const t=n()*TAU,k=r*(.4+n()*.38),a=n()*TAU;q.strokeStyle=cs[i%5];q.lineWidth=r*.036;q.beginPath();q.moveTo(Math.cos(t)*k,Math.sin(t)*k);q.lineTo(Math.cos(t)*k+Math.cos(a)*r*.07,Math.sin(t)*k+Math.sin(a)*r*.07);q.stroke()}disc(q,0,0,r*.31,'#d95f93');disc(q,0,0,r*.285,'#d8944d');disc(q,0,0,r*.24,INK);disc(q,0,0,r*.215,'#6b2a3c')},
  eye(q,r){disc(q,0,0,r,INK);const n=rng(3);disc(q,0,0,r*.97,'#2d6b3a');for(let k=3;k--;)for(let i=0;i<22;i++){const t=(i+k*.5)/22*TAU,z=r*(.7+k*.1);disc(q,Math.cos(t)*z,Math.sin(t)*z,r*.115,'#1c4a28');disc(q,Math.cos(t)*z,Math.sin(t)*z,r*.095,['#57a552','#458f48','#357a3f'][k])}disc(q,0,0,r*.66,INK);const g=q.createRadialGradient(0,0,r*.08,0,0,r*.63);g.addColorStop(0,'#fff27a');g.addColorStop(.55,'#ffb01f');g.addColorStop(1,'#d2420f');q.fillStyle=g;q.beginPath();q.arc(0,0,r*.63,0,TAU);q.fill();q.strokeStyle='#b8380c90';q.lineWidth=2;for(let i=0;i<34;i++){const t=i/34*TAU,z=.3+n()*.12;q.beginPath();q.moveTo(Math.cos(t)*r*z,Math.sin(t)*r*z);q.lineTo(Math.cos(t)*r*.61,Math.sin(t)*r*.61);q.stroke()}q.fillStyle='#180a12';q.beginPath();q.moveTo(0,-r*.58);q.quadraticCurveTo(r*.26,0,0,r*.58);q.quadraticCurveTo(-r*.26,0,0,-r*.58);q.fill();q.fillStyle='#fff';q.beginPath();q.ellipse(-r*.2,-r*.25,r*.09,r*.13,.5,0,TAU);q.fill()}
};
export const wheel=(skin,hue)=>memo('w'+skin+hue,S.R*2.06,S.R*2.06,q=>{q.translate(S.R*1.03,S.R*1.03);q.lineJoin='round';FACE[skin](q,S.R*1.02,PAIRS[hue])});
/* praskliny přibývají s každým zásahem */
export const cracks=(seed,k)=>memo('c'+seed%6+'-'+k,S.R*2,S.R*2,q=>{const R=S.R,n=rng(seed%6+20);q.translate(R,R);q.lineCap='round';q.lineJoin='round';
  for(let i=0;i<k*2+1;i++){let t=n()*TAU,z=R*.97;const pts=[[Math.cos(t)*z,Math.sin(t)*z]];for(let j=0;j<3+k;j++){z-=R*(.08+n()*.12);t+=(n()-.5)*.4;pts.push([Math.cos(t)*z,Math.sin(t)*z])}
    for(const[c,w,o]of[['#ffffff50',2,1.6],[INK+'d0',3.200,0]]){q.strokeStyle=c;q.lineWidth=w;q.beginPath();pts.forEach(p=>q.lineTo(p[0]+o,p[1]+o));q.stroke()}}});
export function plate(x,hw){const R=S.R;x.lineCap='butt';for(const[c,w,r]of[[INK,R*.21,1.005],['#8fa3b1',R*.15,1.005],['#dfe9ef',R*.045,1.04]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.arc(0,0,R*r,-hw-(c===INK?.025:0),hw+(c===INK?.025:0));x.stroke()}
  for(const a of[-hw*.7,0,hw*.7])disc(x,Math.cos(a)*R,Math.sin(a)*R,R*.024,INK)}

/* ---------- světy ---------- */
export const WORLDS=[{n:'Šapitó',c:'#b92a2c',fx:'dust'},{n:'Noční pouť',c:'#1c2358',fx:'star'},{n:'Divoký západ',c:'#e9703a',fx:'dust'},{n:'Přístav',c:'#1590a3',fx:'bubble'},{n:'Hluboký les',c:'#2b7a5a',fx:'fly'},{n:'Zimní hory',c:'#5366b8',fx:'snow'}];
const ridge=(q,W,H,y,amp,c,f)=>{q.fillStyle=c;q.beginPath();q.moveTo(0,H);for(let i=0;i<=60;i++)q.lineTo(i/60*W,y+amp*f(i/60));q.lineTo(W,H);q.fill()};
const pine=(q,x,y,h,c,sn)=>{q.fillStyle=c;for(let k=0;k<3;k++){q.beginPath();q.moveTo(x,y-h+k*h*.22);q.lineTo(x+h*(.16+k*.07),y-h*.62+k*h*.27);q.lineTo(x-h*(.16+k*.07),y-h*.62+k*h*.27);q.fill();if(sn){q.fillStyle='#ffffffd0';q.beginPath();q.moveTo(x,y-h+k*h*.22);q.lineTo(x+h*.075,y-h*.84+k*h*.23);q.lineTo(x-h*.075,y-h*.84+k*h*.23);q.fill();q.fillStyle=c}}q.fillRect(x-h*.04,y-h*.1,h*.08,h*.12)};
const tent=(q,x,y,w,a,b)=>{const h=w*.8;for(let i=0;i<6;i++){q.fillStyle=i%2?a:b;q.beginPath();q.moveTo(x,y-h);q.lineTo(x-w/2+i*w/6,y-h*.45);q.lineTo(x-w/2+(i+1)*w/6+.5,y-h*.45);q.fill();q.fillRect(x-w/2+i*w/6+w*.03,y-h*.45,w/6+.5,h*.46)}q.fillStyle=b;q.fillRect(x-1.5,y-h*1.2,3,h*.22);q.beginPath();q.moveTo(x,y-h*1.2);q.lineTo(x+w*.17,y-h*1.13);q.lineTo(x,y-h*1.06);q.fill()};
export function backdrop(i,cy){
  const{W,H,R}=S,k=[i,W,H,cy].join();if(bgKey===k)return bg;bgKey=k;const cx=W/2,m=Math.hypot(W,H);
  document.documentElement.style.setProperty('--bg',WORLDS[i].c);
  return bg=sheet(W,H,q=>{
    const sky=(...c)=>{q.fillStyle=grad(q,0,0,0,H,...c);q.fillRect(0,0,W,H)};
    const halo=(...c)=>c.forEach((a,j)=>disc(q,cx,cy,R*(2.35-j*.42),a));
    const n=rng(i+40),bunting=(cs,y0)=>{const N=Math.max(8,Math.round(W/38));q.strokeStyle=INK+'90';q.lineWidth=2;q.beginPath();q.moveTo(0,y0);q.quadraticCurveTo(cx,y0+H*.075,W,y0);q.stroke();for(let j=0;j<N;j++){const t=(j+.5)/N,y=y0+H*.075*2*t*(1-t),s=W/N*.42;q.fillStyle=cs[j%cs.length];q.beginPath();q.moveTo(t*W-s,y);q.lineTo(t*W+s,y);q.lineTo(t*W,y+s*2.3);q.fill();q.fillStyle='#0002';q.beginPath();q.moveTo(t*W,y);q.lineTo(t*W+s,y);q.lineTo(t*W,y+s*2.3);q.fill()}};
    if(i===0){
      sky('#d23a35','#b92a2c','#7d1a22');q.fillStyle='#ffffff14';for(let j=0;j<16;j++){const s=j/16*TAU;q.beginPath();q.moveTo(cx,cy);q.lineTo(cx+Math.cos(s)*m,cy+Math.sin(s)*m);q.lineTo(cx+Math.cos(s+TAU/32)*m,cy+Math.sin(s+TAU/32)*m);q.fill()}
      halo('#5c0f1a40','#5c0f1a50');
      for(const d of[-1,1]){q.fillStyle=grad(q,cx,0,cx+d*W*.1,H*.9,'#fff1d63a','#fff1d600');q.beginPath();q.moveTo(cx+d*W*.46,0);q.lineTo(cx-d*W*.1,H*.92);q.lineTo(cx-d*W*.55,H*.92);q.lineTo(cx+d*W*.4,0);q.fill()}
      for(const d of[0,1]){q.save();if(d){q.translate(W,0);q.scale(-1,1)}for(let j=3;j--;){q.fillStyle=['#8f1c28','#a92531','#741421'][j];q.beginPath();q.moveTo(0,0);q.lineTo(W*(.05+j*.045),0);q.quadraticCurveTo(W*(.06+j*.05),H*.45,W*(.015+j*.028),H*.93);q.lineTo(0,H*.93);q.fill()}q.restore()}
      const fy=H*.93;for(let row=0;row<2;row++)for(let j=-1;j<14;j++){const x0=(j+(row?.5:0))*W/12+n()*7,z=W*.034*(1+row*.15),y=fy-z*(row?.5:1.5)-n()*6;q.fillStyle=row?'#3a0a16':'#5c1220';q.beginPath();q.arc(x0,y,z,0,TAU);q.ellipse(x0,y+z*2,z*1.65,z*1.5,0,0,TAU);q.fill()}
      const N=Math.max(6,Math.round(W/62)),s=W/N,y=H*.07;for(let j=0;j<N;j++){q.fillStyle=j%2?'#fff1d6':'#8f1c28';q.beginPath();q.rect(j*s,0,s+.5,y);q.arc(j*s+s/2,y,s/2,0,Math.PI);q.fill()}q.fillStyle=grad(q,0,0,0,y,'#0005','#0000');q.fillRect(0,0,W,y);
      q.fillStyle=INK;q.fillRect(0,fy-4,W,5);q.fillStyle=grad(q,0,fy,0,H,'#a4602f','#5b3019');q.fillRect(0,fy,W,H);q.strokeStyle='#0005';q.lineWidth=2;for(let j=0;j<=16;j++){q.beginPath();q.moveTo(cx+(j-8)*W*.09,fy);q.lineTo(cx+(j-8)*W*.15,H);q.stroke()}
    }else if(i===1){
      sky('#10143d','#2a2a6e','#7a3f86');for(let j=0;j<70;j++)disc(q,n()*W,n()*H*.7,.6+n()*1.4,'#ffffff'+['60','90','d0'][j%3]);halo('#ffffff0c','#ffe9a814','#ffe9a820');
      const fx=W*.8,fy=H*.79,fr=W*.2;q.strokeStyle='#120f38';q.lineWidth=4;q.beginPath();q.arc(fx,fy,fr,0,TAU);q.stroke();q.lineWidth=2;for(let j=0;j<8;j++){const a=j/8*TAU+.2;q.beginPath();q.moveTo(fx,fy);q.lineTo(fx+Math.cos(a)*fr,fy+Math.sin(a)*fr);q.stroke();disc(q,fx+Math.cos(a)*fr,fy+Math.sin(a)*fr+5,W*.022,'#120f38');disc(q,fx+Math.cos(a)*fr,fy+Math.sin(a)*fr,2.6,['#ffc83d','#ff6a7d','#6fd3ff'][j%3])}q.lineWidth=5;q.beginPath();q.moveTo(fx,fy);q.lineTo(fx-fr*.55,H);q.moveTo(fx,fy);q.lineTo(fx+fr*.55,H);q.stroke();
      ridge(q,W,H,H*.9,H*.02,'#1a1648',t=>Math.sin(t*7));tent(q,W*.2,H*.95,W*.34,'#4b2a6b','#2a1a50');tent(q,W*.55,H*.96,W*.24,'#5c2f70','#33205a');q.fillStyle='#0d0b2c';q.fillRect(0,H*.945,W,H);bunting(['#ff6a7d','#ffc83d','#6fd3ff'],H*.012)
    }else if(i===2){
      sky('#d9502f','#f58a3c','#ffd27a');halo('#ffe6a02a','#ffe6a040','#fff0bf60');ridge(q,W,H,H*.78,H*.02,'#c9583a',t=>Math.sin(t*5)*.6);
      const mesa=(x,y,w,h,c,d)=>{q.fillStyle=c;q.beginPath();q.moveTo(x-w*.62,y);q.lineTo(x-w*.45,y-h);q.lineTo(x+w*.42,y-h);q.lineTo(x+w*.62,y);q.fill();q.fillStyle=d;q.beginPath();q.moveTo(x+w*.1,y-h);q.lineTo(x+w*.42,y-h);q.lineTo(x+w*.62,y);q.lineTo(x+w*.2,y);q.fill();q.fillRect(x-w*.45,y-h*.72,w*.55,h*.07)};
      mesa(W*.14,H*.84,W*.34,H*.17,'#b04a33','#8f3829');mesa(W*.87,H*.85,W*.3,H*.12,'#b04a33','#8f3829');ridge(q,W,H,H*.86,H*.018,'#8a3a28',t=>Math.sin(t*8+1));
      const cac=(x,y,h)=>{q.strokeStyle='#3d2a2c';q.lineCap='round';q.lineWidth=h*.17;q.beginPath();q.moveTo(x,y);q.lineTo(x,y-h);q.moveTo(x,y-h*.35);q.lineTo(x+h*.3,y-h*.38);q.lineTo(x+h*.3,y-h*.68);q.moveTo(x,y-h*.48);q.lineTo(x-h*.28,y-h*.5);q.lineTo(x-h*.28,y-h*.78);q.stroke()};cac(W*.12,H*.95,H*.11);cac(W*.8,H*.95,H*.08);ridge(q,W,H,H*.94,H*.008,'#5e2a22',t=>Math.sin(t*12));bunting(['#fff1d6','#b04a33','#3d6f7a'],H*.012)
    }else if(i===3){
      sky('#0f7d95','#2fb0b4','#ffe2a0');halo('#ffffff1c','#ffffff2c','#fff6cf50');for(const[x0,y0,s]of[[.16,.17,1],[.84,.24,.8],[.12,.62,.7]]){q.fillStyle='#ffffff70';for(const[a,b,c]of[[-.05,0,.03],[0,-.015,.042],[.055,0,.032]]){q.beginPath();q.ellipse(W*(x0+a*s),H*(y0)+W*b*s,W*c*s*1.5,W*c*s,0,0,TAU);q.fill()}}
      const sh=(x,y,s,c)=>{q.fillStyle=c;q.beginPath();q.moveTo(x-s,y-s*.35);q.lineTo(x+s*1.05,y-s*.4);q.lineTo(x+s*.75,y+s*.1);q.lineTo(x-s*.75,y+s*.1);q.fill();q.fillRect(x-2,y-s*1.7,4,s*1.4);q.fillStyle='#fff1d6';q.beginPath();q.moveTo(x+5,y-s*1.65);q.quadraticCurveTo(x+s*1.05,y-s,x+5,y-s*.5);q.fill();q.fillStyle='#d9483b';q.beginPath();q.moveTo(x-5,y-s*1.5);q.quadraticCurveTo(x-s*.8,y-s,x-5,y-s*.55);q.fill()};
      ridge(q,W,H,H*.81,5,'#1c8f9d',t=>Math.sin(t*22));sh(W*.8,H*.835,W*.085,'#6b3a1d');ridge(q,W,H,H*.86,6,'#13798c',t=>Math.sin(t*17+1));sh(W*.17,H*.9,W*.11,'#59301a');ridge(q,W,H,H*.92,7,'#0d5f74',t=>Math.sin(t*13+2));ridge(q,W,H,H*.965,5,'#094a5d',t=>Math.sin(t*19+3));bunting(['#d9483b','#fff1d6','#1f5fa8'],H*.012)
    }else if(i===4){
      sky('#1d5f52','#4c9c67','#d3e08a');halo('#f3f7b01c','#f3f7b030','#f3f7b040');for(let j=0;j<13;j++)pine(q,W*(j/12),H*.86,H*(.17+n()*.08),'#357f5c');ridge(q,W,H,H*.85,8,'#2c6e50',t=>Math.sin(t*6));for(let j=0;j<9;j++)pine(q,W*(j/8+.03),H*.93,H*(.17+n()*.1)*(j>2&&j<6?.6:1),'#1e5743');ridge(q,W,H,H*.92,7,'#174837',t=>Math.sin(t*9+2));
      for(const[x0,s]of[[.1,1],[.9,.8]]){const y=H*.965,z=W*.035*s;q.fillStyle='#fff1d6';q.fillRect(W*x0-z*.4,y-z*1.2,z*.8,z*1.5);q.fillStyle='#d9483b';q.beginPath();q.ellipse(W*x0,y-z*1.2,z*1.35,z,0,Math.PI,TAU);q.fill();for(const a of[-.6,.05,.65])disc(q,W*x0+a*z,y-z*1.55,z*.17,'#fff1d6')}ridge(q,W,H,H*.965,3,'#0f3529',t=>Math.sin(t*50));bunting(['#ffc83d','#fff1d6','#e8602f'],H*.012)
    }else{
      sky('#3f4fa8','#7d92dc','#e6eefc');halo('#ffffff1a','#ffffff2a','#ffffff38');
      const mt=(x,y,w,h,c,d)=>{q.fillStyle=c;q.beginPath();q.moveTo(x-w,y);q.lineTo(x,y-h);q.lineTo(x+w,y);q.fill();q.fillStyle=d;q.beginPath();q.moveTo(x,y-h);q.lineTo(x+w,y);q.lineTo(x+w*.15,y);q.fill();q.fillStyle='#fff';q.beginPath();q.moveTo(x,y-h);q.lineTo(x+w*.3,y-h*.7);q.lineTo(x+w*.12,y-h*.76);q.lineTo(x,y-h*.64);q.lineTo(x-w*.13,y-h*.75);q.lineTo(x-w*.3,y-h*.7);q.fill()};
      mt(W*.12,H*.88,W*.42,H*.26,'#6f82cc','#586bb8');mt(W*.9,H*.88,W*.4,H*.22,'#6f82cc','#586bb8');mt(W*.5,H*.9,W*.36,H*.15,'#8fa1e0','#7488cf');ridge(q,W,H,H*.88,8,'#cfdcf7',t=>Math.sin(t*6));for(let j=0;j<8;j++)pine(q,W*(j/7),H*.93,H*(.09+n()*.06),'#35508f',1);ridge(q,W,H,H*.925,6,'#f7faff',t=>Math.sin(t*8+1));
      const z=W*.045,x0=W*.86,y=H*.95;disc(q,x0,y,z,'#dfe8fb');disc(q,x0,y-z*1.35,z*.72,'#eef3ff');disc(q,x0-z*.25,y-z*1.5,z*.1,INK);disc(q,x0+z*.25,y-z*1.5,z*.1,INK);q.fillStyle='#e8602f';q.beginPath();q.moveTo(x0,y-z*1.35);q.lineTo(x0-z*.65,y-z*1.2);q.lineTo(x0,y-z*1.18);q.fill();q.fillStyle='#d9483b';q.fillRect(x0-z*.6,y-z*.9,z*1.2,z*.25);bunting(['#d9483b','#2b57a6','#ffc83d'],H*.012)
    }
    const v=q.createRadialGradient(cx,cy,R*1.6,cx,cy,H*.72);v.addColorStop(0,'#1a051000');v.addColorStop(1,'#1a051060');q.fillStyle=v;q.fillRect(0,0,W,H)
  })
}
