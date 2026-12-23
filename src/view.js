// Společné plátno, kamera a efekty pro všechny scény.
import {put,setScale,INK,FONT,CREAM} from './art.js';
import {TAU} from './data.js';
export const cv=document.getElementById('c'),x=cv.getContext('2d');
export const V={W:0,H:0,D:1,t:0,cap:2,calm:matchMedia('(prefers-reduced-motion:reduce)').matches};
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2;
export function resize(){V.W=cv.clientWidth;V.H=cv.clientHeight;V.D=Math.min(devicePixelRatio||1,V.cap);cv.width=V.W*V.D;cv.height=V.H*V.D;V.ts=Math.min(V.W/7.3,V.H/11);setScale(V.D*V.ts/100)}
export const screen=()=>x.setTransform(V.D,0,0,V.D,0,0);
export function text(s,px,py,z,c=CREAM,al=1,w=.22,maxW=0){x.globalAlpha=al;x.font=`${z}px ${FONT}`;const m=maxW||V.W*.94;const tw=x.measureText(s).width;if(tw>m){z*=m/tw;x.font=`${z}px ${FONT}`}x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=z*w;x.strokeStyle=INK;x.strokeText(s,px,py+z*.05);x.fillStyle=c;x.fillText(s,px,py);x.globalAlpha=1}
/* částice v libovolných souřadnicích */
export class FX{
  constructor(){this.a=[]}
  burst(px,py,n,cs,o={}){for(let i=0;i<n&&this.a.length<260;i++){const a=o.up?-Math.PI/2+(Math.random()-.5)*(o.spread||2):Math.random()*TAU,v=(o.v||160)*(.35+Math.random()*.8);this.a.push({x:px+(Math.random()-.5)*(o.r||10),y:py+(Math.random()-.5)*(o.r||10),vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.g??420,c:cs[i%cs.length],s:(o.s||7)*(.6+Math.random()*.7),t:0,l:(o.l||.7)*(.7+Math.random()*.5),r:Math.random()*6,w:(Math.random()-.5)*12,k:o.k||'sq'})}}
  icon(px,py,key,n=1,o={}){for(let i=0;i<n;i++)this.a.push({x:px+(Math.random()-.5)*(o.r??40),y:py+(Math.random()-.5)*20,vx:(Math.random()-.5)*(o.vx??60),vy:-(o.v||110)*(.7+Math.random()*.6),g:o.g??40,s:o.s||.4,t:-i*.06,l:o.l||1.1,r:0,w:0,k:'ic',ic:key})}
  text(px,py,s,c=CREAM,z=26){this.a.push({x:px,y:py,vx:0,vy:-60,g:0,s:z,t:0,l:1.1,r:0,w:0,k:'tx',tx:s,c})}
  ring(px,py,c,r=60){this.a.push({x:px,y:py,vx:0,vy:0,g:0,s:r,t:0,l:.45,r:0,w:0,k:'ri',c})}
  draw(dt){for(let i=this.a.length;i--;){const p=this.a[i];p.t+=dt;if(p.t<0)continue;if(p.t>p.l){this.a.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.w*dt;const u=p.t/p.l,al=u>.65?1-(u-.65)/.35:1;
    if(p.k==='ic'){const s=p.s*(u<.15?u/.15*1.2:1);x.globalAlpha=al;put(x,'ic:'+p.ic,p.x,p.y,s)}
    else if(p.k==='tx'){const s=p.s*(u<.12?.5+u/.12*.65:1.15-.15*Math.min(1,(u-.12)*6));text(p.tx,p.x,p.y,s,p.c,al)}
    else if(p.k==='ri'){x.globalAlpha=(1-u)*.8;x.strokeStyle=p.c;x.lineWidth=9*(1-u)+1;x.beginPath();x.arc(p.x,p.y,p.s*(.3+u*.9),0,TAU);x.stroke()}
    else{x.globalAlpha=al;x.fillStyle=p.c;x.save();x.translate(p.x,p.y);x.rotate(p.r);if(p.k==='ci'){x.beginPath();x.arc(0,0,p.s*.5,0,TAU);x.fill()}else if(p.k==='leaf'){x.beginPath();x.ellipse(0,0,p.s*.7,p.s*.32,0,0,TAU);x.fill()}else x.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6);x.restore()}
  }x.globalAlpha=1}
}
/* konfety přes celou obrazovku a věci letící do počítadel */
export const SF={fly:[],conf:[]};
export function confetti(n=90){for(let i=0;i<n;i++)SF.conf.push({x:Math.random()*V.W,y:-20-Math.random()*V.H*.5,vx:(Math.random()-.5)*60,vy:150+Math.random()*170,c:['#ff6b6b','#ffd166','#7bd389','#4cc9f0','#b388ff','#fff'][i%6],s:6+Math.random()*6,r:Math.random()*6,w:(Math.random()-.5)*9})}
export function flyTo(key,sx,sy,el,cb,d=0){const r=el?.getBoundingClientRect?.();SF.fly.push({key,x:sx,y:sy,tx:r&&r.width?r.left+r.width/2:V.W/2,ty:r&&r.width?r.top+r.height/2:20,t:-d,cb,el,bx:(Math.random()-.5)*120})}
export function drawSF(dt){screen();
  for(let i=SF.fly.length;i--;){const f=SF.fly[i];f.t+=dt*1.75;if(f.t<0)continue;if(f.t>=1){SF.fly.splice(i,1);f.cb?.();if(f.el){f.el.classList.remove('bump');void f.el.offsetWidth;f.el.classList.add('bump')}continue}const u=f.t*f.t*(3-2*f.t),mx=(f.x+f.tx)/2+f.bx,my=Math.min(f.y,f.ty)-60,a=(1-u)*(1-u),b=2*u*(1-u),c=u*u;x.save();x.translate(a*f.x+b*mx+c*f.tx,a*f.y+b*my+c*f.ty);const s=.62-.22*u;x.scale(s,s);put(x,'ic:'+f.key,0,0);x.restore()}
  for(let i=SF.conf.length;i--;){const p=SF.conf[i];p.x+=p.vx*dt+Math.sin(p.r)*1.2;p.y+=p.vy*dt;p.r+=p.w*dt;if(p.y>V.H+20){SF.conf.splice(i,1);continue}x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6);x.restore()}
}
/* bublina se šipkou dolů */
export function bubble(px,py,r,c='#fff'){x.fillStyle=INK;x.beginPath();x.arc(px,py,r+4,0,TAU);x.moveTo(px-11,py+r);x.lineTo(px+11,py+r);x.lineTo(px,py+r+17);x.fill();x.fillStyle=c;x.beginPath();x.arc(px,py,r,0,TAU);x.moveTo(px-7,py+r-2);x.lineTo(px+7,py+r-2);x.lineTo(px,py+r+9);x.fill()}
