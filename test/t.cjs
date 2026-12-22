const P=require('../test/node_modules/puppeteer-core'),fs=require('fs');const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const errs=[],U='http://localhost:8080/';const mk=async(i,w,h)=>{const b=await P.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--no-proxy-server','--disable-features=WebRtcHideLocalIpsWithMdns']});const p=await b.newPage();p.b=b;await p.setViewport({width:w,height:h,deviceScaleFactor:2,isMobile:true,hasTouch:true});p.on('pageerror',e=>errs.push(i+' '+e.message));p.on('console',m=>['error','warn'].includes(m.type())&&errs.push(i+' '+m.text()));await p.goto(U);await sl(500);return p};
const A=await mk('A',412,860),B=await mk('B',360,740),shot=(p,n)=>p.screenshot({path:'s-'+n+'.png'});
await shot(A,'1menu');await A.click('#bmulti');await sl(900);await shot(A,'2lobby');const code=await A.$eval('#lcode',e=>e.textContent);console.log('kód',code);
await B.click('#bcode');await sl(200);for(const c of code.slice(0,3))await B.evaluate(c=>[...document.querySelectorAll('#pad button')].find(b=>b.textContent===c).click(),c);await shot(B,'3join');for(const c of code.slice(3))await B.evaluate(c=>[...document.querySelectorAll('#pad button')].find(b=>b.textContent===c).click(),c);
const t0=Date.now();await A.waitForFunction(()=>!document.querySelector('#bstart').disabled,{timeout:20000});console.log('spojeno ms',Date.now()-t0);await sl(2600);await shot(A,'4lobbyA');await shot(B,'5lobbyB');
const C=await mk('C',360,740);await C.goto(U+'#'+code);await sl(500);await C.click('#bjoin');await sl(2500);console.log('třetí hráč:',await C.$eval('#lhint',e=>e.textContent),'| A vidí',await A.$$eval('#slots li:not(.e)',e=>e.length));await C.b.close();
await A.click('#bstart');await sl(1500);await shot(A,'6count');
const bot=()=>{window.__bot=setInterval(()=>{const t=__t;if(!t.g||t.g.ph)return;const f=t.fold(),L=f.L,a=t.landing(L,t.T()+t.FLY),bad=L.plates.some(p=>t.dist(a,p[0])<p[1]+.06)||L.bombs.some(b=>t.dist(a,b)<L.apg+.04)||[...L.pre,...f.kn.map(k=>k.a)].some(b=>t.dist(a,b)<L.gap+.04);if(!bad&&Math.random()<.12||Math.random()<.0008)t.throwKnife()},16)};
for(const p of[A,B])await p.evaluate(bot);await sl(2000);
const stat=p=>p.evaluate(()=>{const f=__t.fold();return[__t.g.lv,__t.g.ph,f.score,f.lives,f.left].join('/')});for(let i=0;i<8;i++){await sl(2500);console.log(await stat(A),await stat(B))}
const goto=(lv,ms=1900,d=500)=>A.evaluate((lv,d)=>{__t.g={...__t.g,lv,ph:0,pt:0,lives:3,start:Math.round(__t.T()+d)};__t.enter()},lv,d).then(()=>sl(d+ms));
const run=await A.evaluate(()=>__t.g.run);const seen=new Set();let k=0;
for(const lv of[5,10,15,20,25,30,35,40]){await goto(lv,1500);await shot(k%2?B:A,'b'+k++)}
const want={};for(let lv=6;lv<60;lv++){const i=await A.evaluate(lv=>{const L=__t.level(__t.g.run,lv,1);return L.boss?null:[...L.tw].join('+')+'|'+L.skin},lv);if(!i)continue;const[tw,sk]=i.split('|');if((tw&&!want[tw]&&Object.keys(want).length<6)||(!want[sk]&&Object.keys(want).length<12)){want[tw&&!want[tw]?tw:sk]=lv}}
let j=0;for(const n in want){if(j>=12)break;await goto(want[n],1300);await shot(j%2?B:A,'l'+j++)}
await A.evaluate(()=>clearInterval(__bot));await B.evaluate(()=>clearInterval(__bot));await A.evaluate(()=>{__t.g={...__t.g,lives:0,ph:0}});await sl(1600);await shot(A,'7over');
await B.click('#bagain');await sl(1000);console.log('znovu',await stat(A),await stat(B));await A.click('#bquit');await sl(600);console.log('po ✕ hosta',await A.evaluate(()=>__t.mode),await B.evaluate(()=>__t.mode));
await A.click('#bstart');await sl(700);console.log('druhá hra',await A.evaluate(()=>__t.mode),await B.evaluate(()=>__t.mode));await B.click('#bquit');await sl(1500);console.log('B odešel',await A.evaluate(()=>__t.mode+' '+document.querySelectorAll('#slots li:not(.e)').length),await B.evaluate(()=>__t.mode));
console.log('ERR',errs);process.exit()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
