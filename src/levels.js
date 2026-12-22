// Levely se skládají náhodně ze semínka hry. Oba telefony mají stejné semínko, takže vidí totéž.
export const TAU=Math.PI*2,HP=Math.PI/2,GAP=.205,APG=.19;
export const norm=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI};
export const dist=(a,b)=>Math.abs(norm(a-b));
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=(a,r)=>{a=[...a];for(let i=a.length;i-->1;){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* nekonečný zamíchaný balíček: nic se neopakuje, dokud nedojde celý */
const bag=(run,salt,items,i)=>shuffle(items,rng(run*31+salt*7907+Math.floor(i/items.length)*104729))[i%items.length];

const scratch=(t,P,A)=>{const u=(t%P-P+.9)/.9;return u>0?A*Math.sin(u*TAU*2)*Math.sin(u*Math.PI):0};
const tick=(t,T)=>{const q=Math.floor(t/T),m=((q%14)+14)%14,c=m<=9?m:18-m,e=Math.min(1,(t/T-q)*T/.17);return .87*(Math.floor(q/14)*4+c+(m<9?1:-1)*(1-(1-e)**3))};
const MOVES={
  steady:(v)=>t=>v*1.12*t,
  wave:(v,r)=>{const w=1+r()*.8;return t=>v*t+v*.65/w*Math.sin(w*t)},
  reverse:(v,r)=>{const w=.9+r()*.5;return t=>v*.75*t+v*1.35/w*Math.sin(w*t)},
  tick:(v)=>t=>tick(t,Math.max(.36,.86/v)),
  jerk:(v,r)=>{const P=2.4+r();return t=>v*1.1*t+scratch(t,P,1.15)},
  swing:(v,r)=>{const A=2.5+r()*.6;return t=>.4*t+A*Math.sin(v*1.05/A*t)},
  sprint:(v,r)=>{const w=1.5+r()*.5;return t=>v*1.15*t-v*1.1/w*Math.sin(w*t)},
  drunk:(v,r)=>{const w=.8+r()*.5;return t=>v*.8*t+v*.8/w*Math.sin(w*t)+v*.45/(w*2.7)*Math.sin(w*2.7*t+1)-v*.45/(w*2.7)*Math.sin(1)}
};
export const TWISTS={
  plates:'Železné pláty: tam ne!',slide:'Kolo ujíždí',small:'Malý terč',bombs:'Bomby: ruce pryč!',
  dark:'Zhasnuto',rush:'Na čas!',harvest:'Sklizeň jablek',gold:'Zlaté jablko = život'
};
export const BOSSES=[
  {k:'clock',n:'Hodiny',move:'tick',tw:[]},{k:'melon',n:'Meloun',move:'reverse',tw:['harvest']},
  {k:'disc',n:'Gramofon',move:'jerk',tw:[]},{k:'lucky',n:'Kolo štěstí',move:'sprint',tw:['gold']},
  {k:'cog',n:'Ozubené kolo',move:'wave',tw:['plates']},{k:'pizza',n:'Pizza',move:'swing',tw:['slide']},
  {k:'donut',n:'Kobliha',move:'drunk',tw:['small']},{k:'eye',n:'Oko draka',move:'swing',tw:['bombs']}
];
const SKINS=['stripe','target','star','log','dart','lemon','wagon','shield','cookie','stripe','target','star'];
const cache={};
export function level(run,lv,duo){
  const key=run+':'+lv+':'+duo;if(cache.key===key)return cache.v;
  const r=rng(run*7919+lv*104729),isBoss=lv%5===0,round=Math.floor((lv-1)/5),nth=lv-1-round;
  const boss=isBoss?bag(run,1,BOSSES,round):null,hard=Math.floor((lv-1)/20);
  const tw=new Set(boss?boss.tw:[]);
  if(!boss&&lv>=3){
    const t=bag(run,2,[...Object.keys(TWISTS),null,null],nth);if(t)tw.add(t);
    if(lv>11&&r()<.45){const u=bag(run,5,Object.keys(TWISTS),nth);if(!(tw.has('dark')&&u==='slide')&&!(tw.has('slide')&&u==='dark'))tw.add(u)}
  }
  const v=Math.min(1.65+lv*.075,3)+hard*.25,dir=r()<.5?-1:1;
  const mk=boss?boss.move:lv===1?'steady':lv===2?'wave':bag(run,3,Object.keys(MOVES),nth);
  const move=MOVES[mk](v,r),rot=t=>dir*move(t);
  const sw=.8+r()*.6,dx=tw.has('slide')?t=>.5*Math.sin(sw*t):()=>0;
  const rs=tw.has('small')?.78:1,gap=GAP/rs,apg=APG/rs,plates=[],items=[];
  const free=g=>{for(let i=0;i<90;i++){const a=norm(r()*TAU);if(items.every(b=>dist(a,b)>g)&&plates.every(p=>dist(a,p[0])>p[1]+g*.55))return items.push(a),a}return null};
  const many=(n,g,f)=>{const o=[];for(let i=0;i<n;i++){const a=free(g);if(a!=null)o.push(f?f(a,i):a)}return o};
  if(tw.has('plates')){const n=boss?3:2+(lv>12),s=r()*TAU;for(let i=0;i<n;i++)plates.push([norm(s+i/n*TAU+(r()-.5)*.5),.23+r()*.1])}
  const bombs=tw.has('bombs')?many(boss?3:2+(lv>14),.5):[];
  const pre=many(boss?1:lv<3?0:Math.min(Math.floor(r()*(1.6+lv/6)),4),.42);
  const ap=many(tw.has('harvest')?5:lv===1?1:Math.floor(r()*3),.4,a=>[a,0]);
  if(tw.has('gold')){const a=free(.4);if(a!=null)ap.push([a,1])}
  /* vždy musí zbýt dost volného místa, aby šel level dohrát */
  const free2=(TAU*.62-plates.reduce((s,p)=>s+p[1]*2+gap,0))/(gap+.05)-pre.length-bombs.length;
  const n=Math.max(5,Math.floor(Math.min(8+lv*.45,15,free2)))-(duo?0:1);
  cache.key=key;return cache.v={n,rot,dx,rs,gap,apg,plates,bombs,pre,ap,boss,tw,lv,move:mk,
    lim:tw.has('rush')?Math.round((duo?5500:7000)+n*(duo?950:1300)):0,
    skin:boss?boss.k:bag(run,4,SKINS,nth),hue:Math.floor(r()*5),world:round===0?0:1+bag(run,6,[0,1,2,3,4],round-1)}
}
