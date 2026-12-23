import {level,dist,norm} from './src/levels.js';
let stuck=0,slow=0,N=0,rush=0,to=0;const seq=[];const ex={};
for(let run=1;run<=60;run++){const row=[];for(let lv=1;lv<=30;lv++){const L=level(run*137,lv,1);N++;row.push(L.boss?L.boss.k:[...L.tw].join('+')||'-');
 const kn=[...L.pre];let hits=0,t=0,next=[.3,.5];for(;t<90&&hits<L.n;t+=.016)for(const s of[1,-1]){const i=s>0?0:1;if(t<next[i]||hits>=L.n)continue;const a=norm(s*Math.acos(-L.dx(t)*s)*1-L.rot(t)-(0));/* oba ve stejném rámu */
  if(L.plates.some(p=>dist(a,p[0])<p[1]+.06)||L.bombs.some(b=>dist(a,b)<L.apg+.05)||kn.some(b=>dist(a,b)<L.gap+.05))continue;if(Math.random()<.12){kn.push(a);hits++;next[i]=t+.35}}
 if(hits<L.n){stuck++;(ex[row.at(-1)+'/'+L.move]??=[]).push(hits+'/'+L.n)}if(t>25)slow++;if(L.lim){rush++;to+=Math.floor(t*1000/L.lim)}}if(run<4)console.log(row.join(' '))}
console.log({N,stuck,slow,rush,timeouts:to},ex);
