import qrcode from 'qrcode-generator';
import {ITEMS,GOALS,ISLANDS,TRACKS,DECO,CRITTERS,CRNAME,COLORS,STICKERS,UPG,BADGES,NAMES,PENS,MAKERS,CROPS,pl,holiday,starCost,mmss,AK} from './data.js';
import * as Post from './vzkaz.js';
import {iconURL,faceURL,carURL,INK,CREAM,SE,put} from './art.js';
import * as L from './link.js';
import {S,N,P,T,online,mp,mateName,mateAn,mateCol,mateCar,isHost} from './link.js';
import {ls} from './store.js';
import {cv,x,V,resize,screen,text,drawSF,confetti,clamp,flyTo} from './view.js';
import * as W from './world.js';
import {cam,st,fx,hooks,goalN,goal,has} from './world.js';
import * as F from './farm.js';
import {rs,startRace,raceTick,raceDraw,rdown,rmove,rup} from './race.js';
import * as GM from './games.js';
import {snd,wake,music,setAudio,buzz,setVib,engineOff} from './audio.js';

const $=i=>document.getElementById(i),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(k,s=96)=>`<img alt="" src="${iconURL(k,s)}">`,coin=n=>`<span class="coin">${ic('ic:mince',64)}${n}</span>`;
let scene='menu',ses=null,digits='',toastT=0,banT=0,sheet=null,prop=null,readySent=false,fw=0,opened=0;

/* ---------- drobné UI ---------- */
function toast(s,ms=2300){$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),ms)}
function banner(a,b,ms=3200){const e=$('banner');e.hidden=true;void e.offsetWidth;e.innerHTML='<b></b>'+(b?'<span></span>':'');e.firstChild.textContent=a;if(b)e.lastChild.textContent=b;e.hidden=false;clearTimeout(banT);banT=setTimeout(()=>e.hidden=true,ms)}
const tap=(id,fn)=>$(id).addEventListener('click',e=>{e.stopPropagation();wake();snd('tap');fn(e)});
const btn=(t,c,fn)=>{const b=el('button','btn '+(c||''));b.innerHTML=t;b.addEventListener('click',e=>{e.stopPropagation();wake();fn(b)});return b};
function openSheet(id,title,fill){$('banner').hidden=true;sheet={id,title,fill};$('st').textContent=title;$('sb').replaceChildren();fill($('sb'));$('sheet').hidden=$('sheetbg').hidden=false;$('sheet').scrollTop=0;const s=$('sheet');s.style.animation='none';void s.offsetWidth;s.style.animation=''}
const refresh=()=>{if(sheet&&!sheet.still){const t=$('sheet').scrollTop;$('sb').replaceChildren();sheet.fill($('sb'));$('sheet').scrollTop=t}};
function close(){sheet=null;$('sheet').hidden=$('sheetbg').hidden=true}
tap('sx',close);$('sheetbg').addEventListener('click',()=>{if(sheet?.id!=='res')close()});

/* ---------- panely ---------- */
const needMate=()=>{openSheet('mate','Tohle jde jen ve dvou',b=>{const c=el('div','res');c.innerHTML=`<div class="h">${`<img alt="" src="${faceURL(P.an)}">`}${ic('ic:srdce')}<img alt="" src="${faceURL('zajic')}" style="opacity:.5"></div><p>Až se připojí parťák, vyrazíte spolu.</p>`;c.append(btn('Pozvat parťáka','',()=>{close();toLobby()}));b.append(c)})};
const together=(type,arg)=>{if(!online()){needMate();return}if(N.prop)return;L.propose(type,arg);close();uiWait()};
const PANEL={
  orders(){openSheet('orders','Objednávky',b=>{F.ensureOrders();for(let i=0;i<3;i++){const o=F.order(i);if(!o)continue;const c=el('div','card'+(o.l?' done':''));c.innerHTML=`<div class="h"><img alt="" src="${faceURL(o.w in{prase:1,mys:1,sova:1,jezek:1,vlk:1,jezevec:1}?o.w:'prase')}"><div class="need">${o.g.map(([k,q])=>`<span class="${o.l||S.count(k)>=q?'ok':''}">${ic('ic:'+k,64)}${o.l?q:Math.min(S.count(k),q)+'/'+q}</span>`).join('')}</div></div>`;const f=el('div','f',coin(o.r));if(o.l)f.append(el('b',null,'Naloženo'));else{const g=el('div','need');const sw=btn('Jinou','alt sm',()=>{F.swapOrder(i);snd('tap');refresh()});const go=btn('Naložit','gr sm',e=>{const r=e.getBoundingClientRect();if(F.loadOrder(i)){snd('ding');buzz(20);for(const[k]of o.g)flyTo(k,r.left,r.top,$('brace'));refresh();F.loaded()===3&&toast('Plné auto! Za všechny tři je bonus 15 %')}else snd('no')});go.disabled=!F.canLoad(o);g.append(sw,go);f.append(g)}c.append(f);[...c.querySelectorAll('.need')[0].children].forEach((e,j)=>{const[k,q]=o.g[j];if(o.l||S.count(k)>=q)return;e.setAttribute('role','button');e.setAttribute('aria-label','Kde se bere '+ITEMS[k].n);e.classList.add('src');e.addEventListener('click',()=>{wake();snd('tap');close();toast(W.goSource(k),4200)})});b.append(c)}
    const n=F.loaded();if(b.querySelector('.src')&&!n)b.append(el('p',null,'Ťukni na zboží, které chybí, a ukážu ti, kde se bere.'));if(n)b.append(btn(`Vyrazit na trh ${n===3?'(+15 %)':''}`,'',()=>PANEL.race()))})},
  race(){openSheet('race','Závod na trh',b=>{const n=F.loaded(),c=F.cargo();const cars=el('div','h');cars.style.justifyContent='center';cars.innerHTML=`<img alt="" style="width:112px;height:112px" src="${carURL({...P.car,a:P.an},200)}">`+(online()?`<img alt="" style="width:112px;height:112px" src="${carURL(mateCar(),200)}">`:'');b.append(cars);
    b.append(el('div','f',`<b>${n?'Náklad: '+pl(n,'objednávka','objednávky','objednávek'):'Auta jedou prázdná'}</b>${c?coin(c):''}`));let sel=ls.get('trat',0);const tr=F.tracks();if(!tr.includes(sel))sel=0;const g=el('div','grid');for(const k of tr){const t=el('button','it'+(k===sel?' on':''),ic(['ic:mrkev','de:slunecnik','nat:borovice','nat:kra','nat:balvan','de:dynka:1','nat:sopka','de:duha'][k])+esc(TRACKS[k].n)+(S.get('q:t'+k)?`<span>rekord ${mmss(S.get('q:t'+k))}</span>`:'')+(k===F.dayTrack()?'<span style="background:#ffe27a;border-radius:8px;padding:1px 6px;white-space:nowrap;font-size:11px">Dnes +25 %</span>':''));t.onclick=()=>{ls.set('trat',k);snd('tap');refresh()};g.append(t)}b.append(g);
    if(online())b.append(btn(n?'Vyrazit spolu':'Zajet si jen tak','',()=>together('race',{k:sel})));else{b.append(btn('Zkušební jízda','',()=>{close();begin({id:'solo',type:'race',arg:{k:sel},start:T()+400,seed:Math.random()*1e6|0,solo:1})}));b.append(el('p',null,'Objednávky se rozvážejí jen ve dvou. Sám si můžeš trať vyzkoušet.'))}})},
  barn(){openSheet('barn','Stodola',b=>{const g=el('div','grid');let n=0;for(const k in ITEMS){const c=S.count(k);if(!c)continue;n++;g.append(el('div','it',ic('ic:'+k)+`<b>${c}</b>${ITEMS[k].n}`))}b.append(n?g:el('p',null,'Zatím prázdno. Skliď první mrkve!'));const r=el('div','row');r.style.width='100%';r.append(btn('Album','alt',PANEL.album));if(has('garaz'))r.append(btn('Garáž','alt',PANEL.garage));b.append(r)})},
  maker(k){const g=GOALS.find(g=>g.id===k);openSheet('maker',g.n,b=>{let busy=0;const q=el('div','need');for(let i=0;i<W.SLOTS;i++){const s=W.slot(k,i);if(s){busy++;q.append(el('span',s.done?'ok':'',ic('ic:'+s.r.out,64)+(s.done?'Hotovo':Math.ceil(s.left)+' s')))}else q.append(el('span',null,'Volno'))}b.append(q);
    for(const r of W.recipes(k)){const can=Object.entries(r.in).every(([a,n])=>S.count(a)>=n),c=el('div','card');c.innerHTML=`<div class="h">${ic('ic:'+r.out)}<div><b>${ITEMS[r.out].n}</b><div class="need">${Object.entries(r.in).map(([a,n])=>`<span class="${S.count(a)>=n?'ok':''}">${ic('ic:'+a,64)}${Math.min(99,S.count(a))}/${n}</span>`).join('')}</div></div></div>`;const go=btn('Vyrobit','gr sm',()=>{const e=W.startBake(k,r);if(e==='ok'){snd('feed');buzz(12);st.anim['b'+k]=performance.now();refresh()}else{snd('no');toast(e==='plno'?'Všechna místa jsou obsazená':'Chybí suroviny')}});go.disabled=!can||busy>=W.SLOTS;const f=el('div','f',`<span>${r.s} s</span>`);f.append(go);c.append(f);b.append(c)}});sheet.live=1},
  goal(){const g=goal();if(!g){const n=stars(),c=starCost(n),ok=S.count('mince')>=c;openSheet('goal','Hvězda souostroví',b=>{const d=el('div','res');d.innerHTML=`${ic('ic:hvezda',170)}<p>${n?'Nad majákem už vám svítí '+pl(n,'hvězda','hvězdy','hvězd')+'.':'Celé souostroví je vaše! Teď můžete nad majákem rozsvěcet hvězdy.'} Každá spustí ohňostroj.</p>${coin(c)}`;d.append(ok?btn('Rozsvítit spolu','',()=>online()?together('buy',{star:n+1}):needMate()):btn('Chybí ještě '+pl(c-S.count('mince'),'mince','mince','mincí'),'off',()=>snd('no')));b.append(d)});return}openSheet('goal',g.n,b=>{const c=el('div','res'),bl=F.buyBlock();c.innerHTML=`<img alt="" style="width:150px;height:150px;object-fit:contain" src="${goalPic(g,300)}"><p>${esc(g.d)}</p>${coin(S.count('mince')+' / '+g.c)}`;const a=btn(g.t==='tower'?'Dobýt věž spolu':g.t==='isle'?'Objevit spolu':'Postavit spolu','gr',()=>together(g.t==='tower'?'tower':'buy',{g:g.id}));a.disabled=!!bl;c.append(a);if(bl)c.append(el('p',null,esc(bl)));else if(!online())c.append(el('p',null,'Velké věci potvrzujete oba.'));if(ISLANDS[g.id]||g.at)c.append(btn('Ukázat na mapě','alt sm',()=>{close();g.t==='build'?W.goSpot(g.id):W.goTo(g.at||g.id)}));b.append(c)})},
  deco(){const list=DECO.filter(d=>(!d.u||has(d.u))&&(!d.season||(d.season==='xmas'?SE.xmas:SE.s===d.season)));openSheet('deco','Ozdoby',b=>{b.append(el('div','f',`<b>Krása ${W.beauty()}</b><span>+${Math.round(F.bonus()*100)} % k výdělku</span>`));const g=el('div','grid');for(const d of list){const e=el('button','it'+(S.count('mince')<d.c?' off':''),`<img alt="" src="${iconURL(d.k==='cesta'?'path:10':d.k==='plot'?'fence:10':'de:'+d.k+':0',130)}">${d.n}${coin(d.c)}`);e.onclick=()=>{wake();if(S.count('mince')<d.c){snd('no');toast('Na tohle je zatím málo mincí');return}snd('tap');close();W.startGhost(d.k)};g.append(e)}b.append(g);const nx=GOALS.slice(goalN()).find(q=>DECO.some(d=>d.u===q.id));if(nx)b.append(el('p',null,`Další ozdoby přinese ${esc(nx.n)}.`));b.append(btn('Přesouvat a prodávat','alt',()=>{close();st.edit=true;ghostUI();toast('Podrž a táhni ozdobu, ťuknutím ji prodáš')}))})},
  decoItem([k,v]){const d=DECO.find(d=>d.k===v[0]);openSheet('di',d.n,b=>{const r=Math.floor(d.c/2);const c=el('div','row');c.style.width='100%';c.append(btn('Přesunout','',()=>{close();st.ghost={k:v[0],from:k,isl:v[1],x:v[2],y:v[3],ok:true};ghostUI()}),btn(`Prodat ${coin(r)}`,'alt',()=>{S.set(k,0);S.add('mince',r);snd('coin');close()}));b.append(c)})},
  garage(){openSheet('garage','Garáž',b=>{b.append(el('div','res',`<img alt="" style="width:170px;height:170px" src="${carURL({...P.car,a:P.an},340)}">`));const row=el('div','row');row.style.width='100%';for(const[i,n]of[[0,'Beruška'],[1,'Traktůrek']]){const q=btn(n,(P.car.b===i?'gr':'alt')+' sm',()=>{P.car.b=i;L.saveP();snd('tap');refresh()});row.append(q)}b.append(row);const s=el('div','sw');for(const c of COLORS){const q=el('button',P.car.c===c?'on':'');q.style.background=c;q.setAttribute('aria-label','Barva');q.onclick=()=>{P.car.c=c;P.carOwn=1;L.saveP();snd('sow');refresh()};s.append(q)}b.append(s);const t=el('div','sw');STICKERS.forEach((k,i)=>{const q=el('button',P.car.s===i?'on':'',i?ic('st:'+i,64):'');q.style.background='#8fb4e8';q.setAttribute('aria-label','Samolepka');q.onclick=()=>{P.car.s=i;L.saveP();snd('pop',i);refresh()};t.append(q)});b.append(t);
    b.append(el('b',null,'Společná vylepšení'));for(const u of UPG){const l=F.upg(u.k),c=el('div','card');c.innerHTML=`<div class="h"><div><b>${u.n}</b>${u.d}</div><div class="pips">${[0,1,2].map(i=>`<i class="${i<l?'on':''}"></i>`).join('')}</div></div>`;if(l<3){const f=el('div','f',coin(u.c[l]));const a=btn('Vylepšit','gr sm',()=>together('buy',{up:u.k}));a.disabled=S.count('mince')<u.c[l];f.append(a);c.append(f)}b.append(c)}})},
  fish(){openSheet('fish','Rybaření',b=>{const c=el('div','res');c.innerHTML=`${ic('ic:ryba',160)}<p>Každý má loďku a mezi vámi je síť. Plujte tak, aby se do ní ryby chytaly, a pozor na medúzy.</p>`;c.append(btn('Vyplout spolu','',()=>together('fish')));b.append(c)})},
  cake(){openSheet('cake','Obří dort',b=>{const c=el('div','res'),r=S.get('g:cake',0)||0;c.innerHTML=`${ic('ic:medovnik',160)}<p>Střídáte se. Ťukni, když je patro přesně nad dortem. Tři chyby a je konec.</p>${r?`<p>Váš rekord: ${pl(r,'patro','patra','pater')}</p>`:''}`;c.append(btn('Péct spolu','',()=>together('cake')));b.append(c)})},
  dig(){openSheet('dig','Hledání pokladu',b=>{const c=el('div','res');c.innerHTML=`<img alt="" style="width:190px;height:120px;object-fit:cover;object-position:50% 88%" src="${iconURL('nat:truhla',380)}"><p>Jeden uvidí zvířátko, druhý jídlo. Řekněte si to nahlas a ťukněte tam, kde se obojí potká.</p>`;c.append(btn('Hledat spolu','',()=>together('dig')));b.append(c)})},
  note(o){openSheet('note','Láhev s dopisem',b=>{const c=el('div','res');c.innerHTML=`<p style="font-size:20px">${esc(o.t)}</p>${coin('+'+o.n)}`;c.append(btn('Hezké!','',close));b.append(c)})},
  mail(){const from=Post.unread();if(from){openSheet('mail','Přišel ti vzkaz',b=>{const c=el('div','res'),p=el('p');p.style.cssText='font-size:21px;background:#fff;border:3px solid '+INK+';border-radius:18px;padding:18px;width:100%;overflow-wrap:anywhere';p.textContent='…';c.innerHTML=ic('ic:dopis',150);c.append(p,btn('Odepsat','',()=>PANEL.write()),btn('Zavřít','alt',close));b.append(c);Post.open(from).then(t=>{p.textContent=t??'Tenhle vzkaz už nejde přečíst.';Post.markRead(from);st.mail=0;snd('heart');for(let i=0;i<6;i++)fx.icon(cam.x*100,cam.y*100,'srdce',1,{r:260,v:240,s:.5})})});sheet.still=1}else PANEL.write()},
  write(){const s=Post.sentState(),can=!!Post.mateKey();openSheet('write','Schránka',b=>{const c=el('div','res');if(!can){c.innerHTML=ic('ic:dopis',150)+'<p>Až se tu potkáte oba, můžete si nechávat vzkazy.</p>';c.append(btn('Dobře','',close));b.append(c);return}
    c.append(el('p',null,s?(s.read?'Tvůj poslední vzkaz už je přečtený.':'Tvůj poslední vzkaz ještě čeká. Nový ho nahradí.'):'Napiš pár slov. Najde je tu, i když budeš zrovna pryč.'));const t=el('textarea');t.maxLength=110;t.rows=4;t.placeholder='Napiš vzkaz…';t.setAttribute('aria-label','Vzkaz');t.style.cssText='font:700 18px Rubik,sans-serif;height:120px';c.append(t);const go=btn('Vhodit do schránky','',async()=>{const v=t.value.trim();if(!v){t.focus();return}if(new TextEncoder().encode(v).length>190){toast('Trochu to zkrať');return}if(await Post.send(v)){close();snd('fan');confetti(30);toast('Vzkaz čeká ve schránce')}else toast('Teď to nejde, zkus to za chvilku')});c.append(go);b.append(c)});sheet.still=1},
  foto(){st.edit=false;st.ghost=null;const w=cam.z;W.drawWorld(0,{nobub:1});const o=document.createElement('canvas'),m=Math.round(cv.width*.045),bt=Math.round(cv.width*.17),ch=Math.min(cv.height,Math.round(cv.width*1.25)),y0=(cv.height-ch)>>1;o.width=cv.width+2*m;o.height=ch+m+bt;const q=o.getContext('2d');q.fillStyle='#fffaf0';q.fillRect(0,0,o.width,o.height);q.drawImage(cv,0,y0,cv.width,ch,m,m,cv.width,ch);q.fillStyle=INK;q.textAlign='center';q.textBaseline='middle';q.font=`${bt*.36}px "Titan One",Rubik`;q.fillText('Jahodový ostrov',o.width/2,ch+m+bt*.4);q.font=`700 ${bt*.2}px Rubik`;q.fillText((online()?P.nm+' a '+mateName()+' · ':'')+new Date().toLocaleDateString('cs-CZ'),o.width/2,ch+m+bt*.74,o.width*.9);snd('ding');buzz(20);
    openSheet('foto','Fotka z ostrova',b=>{const i=el('img');i.alt='Fotka ostrova';i.src=o.toDataURL('image/jpeg',.9);i.style.cssText='width:78%;display:block;margin:0 auto 14px;border-radius:6px;box-shadow:0 6px 0 '+INK+'33;transform:rotate(-1.5deg)';b.append(i,btn('Uložit nebo poslat','',()=>o.toBlob(async B=>{const f=new File([B],'jahodovy-ostrov.jpg',{type:'image/jpeg'});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}const a=el('a');a.href=URL.createObjectURL(B);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/jpeg',.92)),btn('Zpátky','alt',close))});sheet.still=1},
  majak(){if(has('slavnost')){close();party()}else PANEL.goal()},
  album(){openSheet('album','Album nálepek',b=>{const g=el('div','grid');for(const a of BADGES){const v=stat(a.s),ok=!!S.get('k:'+a.k);g.append(el('div','it'+(ok?' on':''),`${ic(ok?'ic:hvezda':'ic:zamek')}${a.n}<span>${Math.min(v,a.v)}/${a.v}</span>`))}b.append(el('p',null,'Nálepky sbíráte společně. Za každou je 25 mincí.'),g)})},
  settings(){openSheet('set','Nastavení',b=>{const A=ls.get('zvuk',{s:1,m:1,v:1});const m=el('div','card');m.innerHTML=`<div class="h"><img alt="" src="${faceURL(P.an)}"><div><b>${esc(P.nm)}</b>Ty</div></div><div class="h"><img alt="" src="${faceURL(online()?mateAn():'zajic')}" style="${online()?'':'opacity:.4'}"><div><b>${online()?esc(mateName()):'Parťák není připojený'}</b>${online()?(L.direct()?'Přímo po Wi‑Fi':'Přes internet')+', odezva '+Math.round(N.rtt)+' ms':N.code?'Váš kód '+N.code:''}</div></div>`;b.append(m);
    if(!online())b.append(btn('Připojit parťáka','',()=>{close();toLobby()}));for(const[k,n]of[['s','Zvuky'],['m','Hudba'],['v','Vibrace']]){const r=el('div','set','<span>'+n+'</span>');r.append(btn(A[k]?'Zapnuto':'Vypnuto',(A[k]?'gr':'alt')+' sm',()=>{A[k]=A[k]?0:1;ls.set('zvuk',A);setAudio(A.s,A.m);setVib(!!A.v);refresh()}));b.append(r)}
    const e=el('div','sw');['srdce','hvezda','mrkev','jahody'].forEach((k,i)=>{const q=el('button','',ic('ic:'+k,64));q.setAttribute('aria-label','Zamávat');q.onclick=()=>{close();W.emote(i+1)};e.append(q)});b.append(el('b',null,'Ukaž parťákovi'),e);
    b.append(btn('Změnit postavičku','alt',()=>{close();toMenu()}));b.append(btn('Záloha ostrova','alt',PANEL.backup))})},
  backup(){openSheet('bk','Záloha ostrova',b=>{sheet&&(sheet.still=1);b.append(el('p',null,'Ostrov je uložený v obou telefonech. Pro jistotu si ho můžeš zkopírovat jako text, nebo ho z textu obnovit.'));const t=el('textarea');t.id='bktext';t.setAttribute('aria-label','Text zálohy');b.append(t,btn('Zkopírovat zálohu','',async()=>{t.value=btoa(unescape(encodeURIComponent(JSON.stringify({fid:N.fid,d:S.dump()}))));try{await navigator.clipboard.writeText(t.value);toast('Zkopírováno')}catch{t.select();toast('Zkopíruj text z políčka')}}),btn('Obnovit z textu','alt',()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob(t.value.trim()))));if(!o.fid||!Array.isArray(o.d))throw 0;ls.set('zaloha',{fid:N.fid,d:S.dump()});if(o.fid===N.fid)S.restore(o.d);else{L.leave();ls.set('par',null);N.fid=o.fid;S.load(o.d)}L.save();W.clearPics();W.dirtyDeco();hc='';toast('Ostrov je obnovený');close()}catch{toast('Tohle není platná záloha')}}))});sheet.still=1}
};
const stars=()=>S.get('g:star',0)||0;
const stat=s=>s==='cakemax'?S.get('g:cake',0)||0:s==='beauty'?W.beauty():s==='goal'?goalN():S.count(s);
const goalPic=(g,s=120)=>iconURL(g.t==='build'?`bl:${g.id}:1`:g.id==='pec'?'ic:kolac':g.id==='slavnost'?'bl:majak:1':{louka:'de:kvet1',plaz:'nat:palma',pastva:'fa:krava:0',haj:'ic:jahody',led:'fa:tucnak:0',kopec:'de:dalekohled',pout:'de:stanek',poklad:'nat:truhla',dyne:'ic:dyne',vrch:'fa:ovce:0',sopka:'nat:sopka',majak:'ic:vez'}[g.id]||'ic:mapa',s);

/* ---------- HUD ---------- */
let hc='',shownCoins=null;
function hud(){
  const w=scene==='world';$('hud').hidden=!w;if(!w)return;const g=goal(),c=S.count('mince');if(shownCoins==null)shownCoins=c;shownCoins+=(c-shownCoins)*.25;if(Math.abs(c-shownCoins)<1)shownCoins=c;const sc=String(Math.round(shownCoins));if($('ncoins').textContent!==sc)$('ncoins').textContent=sc;
  const cr=W.crops(),can=[0,1,2].filter(i=>F.canLoad(F.order(i))).length,ld=F.loaded(),nt=F.day()===2&&has('kurnik');
  const gc=g?g.c:starCost(stars()),k=[g?.id,stars(),Math.min(c,gc),online(),!!N.gone,mateAn(),cr.join(),st.seed,can,ld,nt,st.edit,!!st.ghost,F.buyBlock()===''].join('|');if(k===hc)return;hc=k;
  $('gname').textContent=g?g.n:(stars()+1)+'. hvězda';$('gname').style.fontSize=$('gname').textContent.length>12?'11.5px':'';$('gic').innerHTML=`<img alt="" src="${g?goalPic(g):iconURL('ic:hvezda')}">`;$('gbar').style.width=clamp(c/gc,0,1)*100+'%';$('gnum').textContent=c>=gc?'Máte dost!':c+' / '+gc;$('bgoal').classList.toggle('ok',g?F.buyBlock()==='':c>=gc);
  $('mface').src=faceURL(online()?mateAn():P.an);$('mdot').className=N.mate?(N.gone?'gone':'on'):'';
  const e=$('borders').querySelector('em');e.hidden=!(can||ld);e.textContent=ld?ld+'/3':can;e.style.background=ld?'#6fcf6a':'';
  $('bnight').hidden=!nt||st.edit;$('hud').classList.toggle('edit',st.edit);$('nav').hidden=st.edit;$('seeds').hidden=st.edit;$('ghostbar').hidden=!st.edit;$('gput').hidden=!st.ghost;$('gfoto').hidden=!!st.ghost;$('gput').textContent=st.ghost?.from?'Přesunout':'Postavit';
  if(!cr.includes(st.seed))st.seed=cr[cr.length-1]||'mrkev';$('seeds').replaceChildren(...(cr.length>1?cr:[]).map(c=>{const b=el('button',c===st.seed?'on':'',ic('ic:'+c));b.setAttribute('aria-label','Sít: '+ITEMS[c].n);b.onclick=()=>{wake();st.seed=c;snd('tap');hc=''};return b}))
}
const ghostUI=()=>{hc='';hud()};hooks.ui=ghostUI;
hooks.open=(k,a)=>{if(k==='deco'&&a)PANEL.decoItem(a);else PANEL[k]?.(a)};
/* nápověda: vždy jen jeden další krok, ukázaný rukou nebo pulzujícím tlačítkem */
const TIPS={louka:'Vykliďte ostrov ťukáním. Balvan musíte rozbít oba!',pekarna:'Ťukni na pekárnu a upeč chléb z pšenice',garaz:'V garáži si nabarvíš auto a spolu ho vylepšíte',molo:'Ťukni na molo a vyplujte na ryby',chlev:'Krávy krm pšenicí a dají mléko',haj:'Zasaď jahody, vyber je dole u semínek',zmrz:'Ze dvou jahod a mléka je zmrzlina',vcelin:'Včely med nosí samy, stačí ho vybrat',pout:'Ťukni na kolotoč a upečte obří dort',poklad:'Ťukni na truhlu a hledejte poklad',dyne:'Dýně roste déle, ale stojí za to',ovcin:'Ovečky krm pšenicí',pletarna:'Ze dvou klubek vlny je svetr',sopka:'Na sopce můžeš pěstovat kakao',cokoladovna:'Dvě kakaa a mléko, to je čokoláda',plaz:'Kačenky jsou tu doma. Zkuste pobřežní trať!'};
let tipKey='',tipUntil=0;
function guide(){
  let t='',h=null,p=null;const R=(a)=>S.count(a),pl=ISLANDS.home.plots;st.hint=null;
  if(scene!=='world'||sheet||st.edit){tipset('',null);return}
  const at=i=>[ISLANDS.home.x+pl[i][0],ISLANDS.home.y+pl[i][1]];
  if(R('harv')<3){t='Přejeď prstem přes zralé mrkve';h=[at(0),at(2)]}
  else if(R('sow')<3){t='Teď přejeď přes prázdná pole a zasej';const e=pl.map((_,i)=>i).filter(i=>!W.plot('home',i).c);if(e.length>1)h=[at(e[0]),at(e[Math.min(2,e.length-1)])];else if(e.length)h=[at(e[0])]}
  else if(!R('race')){if(!F.loaded()){if([0,1,2].some(i=>F.canLoad(F.order(i)))){t='Máš dost mrkví! Otevři objednávky';p='borders'}else{const w=pl.findIndex((_,i)=>{const q=W.plot('home',i);return q.c&&!q.r&&!q.w});t=w>=0?'Přejeď přes rostoucí mrkve a zalij je':'Chvilku počkej, než mrkve dorostou'}}else{t=online()?'Auto je naložené. Vyrazte na závod!':'Auto je naložené. Na závod potřebuješ parťáka';p='brace'}}
  else if(!goalN()&&F.buyBlock()===''){t='Máte dost mincí na kurník!';p='bgoal'}
  else if(has('kurnik')&&!S.count('vejce')&&R('race')<3&&[0,1,2].some(i=>W.pen('kurnik',i).h)&&R('mrkev')){t='Slepice mají hlad, ťukni na ně';const s=W.spotPos('kurnik');h=[[s[0],s[1]+.6]]}
  else if(F.day()===2&&has('kurnik')&&!R('night')){t='Stmívá se! Mývalové míří na pole';p='bnight'}
  else{const wl=W.isles().find(i=>!W.cleared(i));if(wl){t='Vykliďte '+ISLANDS[wl].ak+' ťukáním';if(Math.hypot(cam.x-ISLANDS[wl].x,cam.y-ISLANDS[wl].y)>7)t='Jeďte na mapu: '+ISLANDS[wl].n+' čeká na vyklizení'}
    else if(performance.now()<tipUntil)t=tipKey;
    else if(goal()&&F.buyBlock()===''){const g=goal();t='Máte na '+(AK[g.id]||ISLANDS[g.id].ak)+'!';p='bgoal'}
    else if(F.loaded()===3){t=online()?'Auto je plné, vyrazte na trh!':'Auto je plné a čeká na parťáka';p='brace'}
    else if([0,1,2].some(i=>F.canLoad(F.order(i)))){t='Něco už můžete naložit';p='borders'}}
  tipset(t,p);if(h){st.hint={x:h[0][0],y:h[0][1],x2:h[1]?.[0],y2:h[1]?.[1]}}
}
let pulse=null;function tipset(t,p){const e=$('tip');if(e.hidden!==!t)e.hidden=!t;if(t&&e.textContent!==t)e.textContent=t;if(p!==pulse){for(const q of document.querySelectorAll('.pulse'))q.classList.remove('pulse');if(p)$(p).classList.add('pulse');pulse=p}}

/* ---------- návrhy druhého hráče ---------- */
function askText(q){const n=mateName(),g=goal();switch(q.type){case'race':return[`${n} chce na závod`,TRACKS[q.arg?.k]?.n||'Polní cesta','Jdeme!'];case'night':return['Noční hlídka?','Mývalové se plíží k mrkvím','Do toho!'];case'fish':return['Jdeme na ryby?','Společná síť, dvě loďky','Vyplout!'];case'cake':return['Upečeme obří dort?','Střídáte se po patrech','Jasně!'];case'dig':return['Jdeme hledat poklad?','Každý zná půlku mapy','Kopeme!'];case'tower':return['Dobudeme věž?',(g?.n||'')+' je plná mývalů','Na ně!'];case'buy':if(q.arg?.star)return['Rozsvítíme hvězdu?',starCost(q.arg.star-1)+' mincí','Rozsvítit!'];if(q.arg?.up){const u=UPG.find(u=>u.k===q.arg.up);return[`Vylepšíme ${u?.ak||'auto'}?`,u?`${u.c[F.upg(u.k)]} mincí`:'','Jasně!']}return[`${g?.t==='isle'?'Objevíme':'Postavíme'}: ${g?.n||''}?`,`${g?.c||0} mincí`,'Jasně!']}return['Jdeme?','','Jo!']}
function uiAsk(q){if(q&&L.same(N.prop,q))q=null;prop=q;const busy=scene!=='world';if(!q||busy){$('ask').hidden=true;uiWait();return}const[a,b,c]=askText(q);$('qface').src=faceURL(mateAn());$('qt').textContent=a;$('qs').textContent=b;$('qyes').textContent=c;$('ask').hidden=false;uiWait();snd('join');buzz([20,50,20])}
function uiWait(){$('wait').hidden=!N.prop||!$('ask').hidden;if(N.prop)$('wt').textContent=`Čekám, až to ${mateName()} potvrdí`}
tap('qyes',()=>{if(prop){L.accept(prop.id);$('ask').hidden=true;toast('Jdeme na to!')}});tap('qno',()=>{if(prop)L.refuse(prop.id);$('ask').hidden=true;uiWait()});tap('wx',()=>{L.cancelProp();uiWait()});

/* ---------- společné akce ---------- */
function begin(s){
  if(!s||typeof s!=='object')return;$('wait').hidden=$('ask').hidden=true;prop=null;
  if(s.type==='buy'){if(isHost()&&N.sync)F.commitBuy(s.arg);return}
  if(T()-s.start>9000||scene!=='world')return;
  L.holdClock(false);ses=s;L.holdClock(!s.solo);s.t0=performance.now();s.apart=0;L.live({sid:s.solo?null:s.id});close();opened=0;st.edit=false;st.ghost=null;$('bexit').hidden=false;$('bhonk').hidden=!(s.type==='race'&&!s.solo);st.lastRes=null;
  if(s.type==='race'){const k=F.tracks().includes(s.arg?.k)||s.solo?s.arg?.k|0:0;setScene('race');startRace({...s,arg:{k}},{solo:s.solo,host:isHost(),up:F.ups(),diff:S.get('g:diff',0)||0,done:finish});music('race')}
  else{const f={cake:GM.startCake,dig:GM.startDig,night:GM.startNight,tower:GM.startTower,fish:GM.startFish}[s.type];if(!f)return;setScene('game');f(s,finish);music(s.type==='night'||s.type==='tower'?'night':'race')}
}
function finish(r){
  if(!ses)return;const s=ses;ses.done=1;if(s.solo){const n=Math.floor(r.fruits/2);S.add('mince',n);endScene();result({t:'solo',p:r.place,fr:n});return}
  const f={cake:F.commitCake,dig:F.commitDig,race:F.commitRace,night:F.commitNight,fish:F.commitFish,tower:F.commitTower}[s.type],go=()=>{if(S.get('q:res')?.id!==s.id)f(s.id,r)};
  if(isHost())go();
  s.wait=performance.now();const chk=()=>{if(performance.now()-s.wait>3000&&S.get('q:res')?.id!==s.id&&(!N.mate||(online()&&!L.together2())))go();const q=S.get('q:res');if(q?.id===s.id){endScene();result(q)}else if(performance.now()-s.wait>14000){endScene();toast('Výsledek se nepodařilo dopočítat')}else setTimeout(chk,150)};setTimeout(chk,s.type==='race'?100:700)
}
function endScene(){L.holdClock(false);rs.on=false;engineOff();GM.stop();L.live({r:null,sid:null,hk:null});ses=null;cam.to={x:0,y:.4,z:1};st.locked=false;setScene('world');st.darkTo=F.day()===2?.42:0;$('bexit').hidden=$('bhonk').hidden=true;music(SE.s==='winter'?'winter':'farm')}
tap('bhonk',()=>{L.live({hk:Math.round(T())});rs.honk?.(1)});tap('bexit',()=>{openSheet('quit','Skončit dřív?',b=>{const r=el('div','row');r.style.width='100%';r.append(btn('Hrát dál','gr',close),btn('Odejít','alt',()=>{close();endScene()}));b.append(r)})});
function result(q){
  const won=q.p===1||(q.t==='night'&&q.ok/q.n>=.9)||(q.t==='tower'&&q.ok)||(q.t==='fish'&&q.n>=8)||(q.t==='cake'&&(q.rec||q.full))||(q.t==='dig'&&q.n>=6);snd(won?'fan':'ding');if(won){confetti(110);buzz([40,40,40,40,120])}
  if(q.t==='tower'){if(q.ok)return;openSheet('res','Skoro!',b=>{const c=el('div','res');c.innerHTML=`<img alt="" style="width:120px" src="${faceURL('myval',200)}"><p>Král mývalů se tentokrát ubránil. O nic jste nepřišli, zkuste to znovu.</p>`;c.append(btn('Dobře','',close));b.append(c)});return}
  const T1={race:['Vyhráli jste!','Druhé místo!','Třetí místo'][q.p-1],solo:'Zkušební jízda',night:won?'Pole je v bezpečí!':'Noc je za vámi',fish:'Pěkný úlovek!',cake:q.full?'Dokonalý dort!':q.rec?'Nový rekord!':'Pořádný dort!',dig:'Poklady vykopány!'}[q.t];
  openSheet('res',T1,b=>{const c=el('div','res');const row=(a,v)=>v?`<tr><td>${a}</td><td>${v}</td></tr>`:'';
    c.innerHTML=q.t==='race'?`<div class="pod"><img alt="" src="${carURL({...P.car,a:P.an},240)}">${online()?`<img alt="" src="${carURL(mateCar(),240)}">`:''}<div class="pl">${q.p}.</div></div><table>${q.tm?`<tr><td>${q.rec===2?'Nový rekord trati!':'Váš čas'}</td><td>${mmss(q.tm)}</td></tr>`:''}${row('Náklad',q.c)}${row('Umístění a bonusy',q.pay-q.c)}${row('Ovoce z trati',q.fr)}${row('Společné brány',q.h)}</table>${coin('+'+(q.pay+q.fr+q.h))}`:q.t==='solo'?`<div class="pl">${q.p}.</div>${coin('+'+q.fr)}`:q.t==='night'?`${ic('ic:mesic',160)}<p>Zahnali jste ${q.ok} z ${q.n} mývalů.</p>${coin('+'+q.pay)}${evening()}`:q.t==='cake'?`${ic('ic:medovnik',160)}<p>${pl(q.n,'patro','patra','pater')}, z toho ${q.pf} úplně přesně.</p>${coin('+'+q.pay)}`:q.t==='dig'?`<img alt="" style="width:190px;height:120px;object-fit:cover;object-position:50% 88%" src="${iconURL('nat:truhla',380)}"><p>Našli jste ${pl(q.n,'poklad','poklady','pokladů')}.</p>${coin('+'+q.pay)}`:`${ic('ic:ryba',160)}<p>Ulovili jste ${pl(q.n,'rybu','ryby','ryb')}, do stodoly jde ${q.got}.</p>`;
    if(online()&&(q.t==='cake'||q.t==='fish'||q.t==='dig'))c.append(btn('Ještě jednou','gr',()=>{close();together(q.t)}));c.append(btn('Zpět na ostrov','',()=>{close();if(q.t!=='fish')for(let i=0;i<8;i++)flyTo('mince',V.W/2,V.H*.6,$('coins'),()=>snd('coin'),i*.06)}));b.append(c)});sheet.still=1
}
/* co jste dneska stihli: počítá se od prvního příchodu na ostrov v daný den */
function dayStart(){const d=new Date().toDateString(),o=ls.get('den');if(o?.d!==d||o.f!==N.fid)ls.set('den',{d,f:N.fid,race:S.count('race'),harv:S.count('harv'),heart:S.count('heart'),g:goalN()})}
function evening(){const o=ls.get('den');if(!o||o.f!==N.fid)return'';const r=(a,v)=>v>0?`<tr><td>${a}</td><td>${v}</td></tr>`:'';const h=r('Závodů dnes',S.count('race')-o.race)+r('Sklizeno',S.count('harv')-o.harv)+r('Srdíček za spolupráci',S.count('heart')-o.heart)+r('Nových věcí na ostrově',goalN()-o.g),g=goal();return h?`<table>${h}</table>${g?`<p>Příště: ${g.n}</p>`:''}`:''}
function party(){fw=performance.now();W.goTo('majak',.75);banner('Celé souostroví je vaše!','Děkujeme za společnou cestu',6000);snd('fan')}
function fireworks(){const u=performance.now()-fw;if(!fw||u>14000){fw=0;return}st.dark=Math.max(st.dark,.45);if(Math.random()<.055){const X=V.W*(.12+Math.random()*.76),Y=V.H*(.12+Math.random()*.4),c=['#ff6b6b','#ffd166','#7bd389','#4cc9f0','#b388ff','#ff8fc7'];const[tx,ty]=W.toW(X,Y),a=c[Math.random()*6|0];fx.burst(tx*100,ty*100,30,[a,'#fff',a],{v:440,g:170,k:'ci',s:13,l:1.5});snd('fw')}}

/* ---------- reakce na změny stavu ---------- */
S.on=(k,o,v,by)=>{
  W.onChange(k,o,v,by);const p=k.split(':');
  if(k[0]==='u'&&v&&o!==v){const id=p[1];if(id.startsWith('up-')){const u=UPG.find(u=>u.k===id.slice(3));if(u&&scene!=='menu'){banner(u.n+' '+u.ok+'!','Úroveň '+v);snd('build')}}
    else if(id.startsWith('clr-')){const i=ISLANDS[id.slice(4)];if(i&&N.sync!==undefined&&scene!=='menu'){banner(i.n+' patří vám!',i.track?'Nová trať: '+TRACKS[i.track].n:'');confetti(120);snd('fan');tipKey=TIPS[id.slice(4)]||'';tipUntil=performance.now()+16000}}
    else{const g=GOALS.find(g=>g.id===id);if(g&&fresh){close();setTimeout(()=>{if(g.t==='isle'||g.t==='tower'){W.riseIsland(id);banner(g.n,g.t==='tower'?'Věž je dobytá!':'Z moře se vynořil nový ostrov');if(g.t==='tower'){confetti(130);snd('fan')}}else{if(g.id==='slavnost'){party()}else{if(g.t==='build')W.goSpot(id);else W.goTo(g.at);st.anim['b'+id]=performance.now();banner(g.n,g.d);confetti(80);snd('build')}}tipKey=TIPS[id]||'';tipUntil=performance.now()+18000},scene==='world'?150:900)}}hc=''}
  if(k==='g:star'&&v>(o||0)){close();fw=performance.now();W.goTo('majak',.75);banner(v+'. hvězda svítí!','',4500);snd('fan')}
  if(k==='g:gifts'&&o!=null&&v>o){banner('Srdíčkový dárek!','Za společnou práci: +'+(15+goalN()*3)+' mincí');confetti(60);snd('fan')}
  if(k[0]==='k'&&v&&!o&&fresh){const b=BADGES.find(b=>b.k===p[1]);if(b){toast('Nová nálepka: '+b.n+' (+25)',3200);snd('coins')}}
  if(p[0]==='o'&&o?.l&&v?.l&&o.n===v.n&&o.b===S.dev&&v.b!==S.dev)for(const[i,q]of o.g||[])if(ITEMS[i])S.add(i,q);
  if(k[0]==='y')W.giftCheck();if(k==='g:dar'&&v&&fresh){const h=holiday();banner(h?h[0]:'Dárek dne!',h?'Trojnásobný dárek a k tomu ohňostroj':'Mince a dobroty z trhu',h?5000:3200);confetti(90);snd('fan');if(h)fw=performance.now()}
  if(k==='g:day')st.darkTo=v===2?.42:0;
  if(sheet&&!sheet.still&&!dirtyUI){dirtyUI=1;setTimeout(()=>{dirtyUI=0;refresh()},120)}
};
let dirtyUI=0,fresh=false;
function slowTick(){
  if(scene==='menu')return;F.ensureOrders();if(N.fid)Post.shareKey();if(S.has('m:farm'))dayStart();const ml=scene==='world'&&W.mailOn()&&Post.unread()?1:0;if(ml&&!st.mail){snd('ding');toast('Ve schránce je vzkaz!')}if(scene==='world')st.mail=ml;
  if(F.lead()&&S.has('m:farm')){const n=Math.floor(S.count('heart')/15),g=S.get('g:gifts',0)||0;if(S.get('g:gifts')==null)S.set('g:gifts',n);else if(n>g){S.set('g:gifts',n);S.add('mince',15+goalN()*3)}for(const b of BADGES)if(!S.get('k:'+b.k)&&stat(b.s)>=b.v){S.set('k:'+b.k,1);S.add('mince',25);break}}
}

/* ---------- lobby ---------- */
function setScene(s){scene=s;document.body.dataset.s=s;for(const[i,m]of[['menu','menu'],['join','join'],['lobby','lobby']])$(i).hidden=s!==m;$('ask').hidden=true;hc='';hud();if(s!=='world')tipset('',null);if(s==='world'&&prop&&online())uiAsk(prop)}
function toMenu(){setScene('menu');menuUI()}
function menuUI(){$('aface').src=faceURL(P.an,220);$('aname').textContent=P.nm;$('bsolo').textContent=N.fid?'Sám na ostrov':'Začít sám'}
function enterWorld(){if(!N.fid){L.newFarm();F.starterFarm()}setScene('world');fresh=true;if(!st.placed){st.placed=1;st.av.x=st.av.tx=isHost()?.1:1.35}st.darkTo=F.day()===2?.42:0;cam.to={x:0,y:.4,z:1};music(SE.s==='winter'?'winter':'farm');gesture();Post.initMail().then(()=>{if(N.fid)Post.shareKey()});const h=holiday(),d=new Date().toDateString();if(h&&ls.get('svatek')!==d){ls.set('svatek',d);setTimeout(()=>{if(scene==='world'&&!sheet){banner(h[0],h[1],4500);confetti(80);snd('bell')}},1400)}}
function toLobby(code){const c=code||(N.room&&N.code)||ls.get('par')||L.makeCode();if(!N.fid&&!code&&!ls.get('par')){L.newFarm();F.starterFarm()}if(!N.room||N.code!==c)L.openCode(c);setScene('lobby');lobbyUI(true)}
let lk='';
function lobbyUI(f){if(scene!=='lobby')return;const w=performance.now()-0,wait=L.now()-N.since,on=N.room?.online(),ok=online()&&N.sync;const k=[N.code,online(),ok,mateName(),mateAn(),N.full,on,wait>8000,wait>15000,mp().fid].join('|');if(k===lk&&!f)return;lk=k;
  $('lcode').textContent=N.code;$('invite').hidden=online();$('bwait').hidden=online();$('bother').hidden=online();$('bgo').disabled=!ok;
  $('lhint').textContent=N.full&&!online()?'Tahle hra už je plná (2/2).':online()?(ok?'Jste oba tady!':'Přenáším ostrov…'):!on&&wait>8000?'Nejde se připojit. Zkontroluj internet v telefonu.':ls.get('par')===N.code?'Tohle je váš stálý kód. Čekám na parťáka.':'Druhý ať dá Zadat kód a napíše tohle číslo.';
  if(f){const q=qrcode(0,'M');q.addData(location.href.split('#')[0]+'#'+N.code);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:4,margin:2,scalable:true}).replace(/fill="black"/g,`fill="${INK}"`).replace(/fill="white"/g,`fill="${CREAM}"`)}
  const li=(n,a,t)=>{const e=el('li',n?'':'e');if(n){const i=el('img');i.src=faceURL(a);i.alt='';e.append(i)}const s=el('span');s.textContent=n||'Volné místo';const m=el('small');m.textContent=t;e.append(s,m);return e};
  $('slots').replaceChildren(li(P.nm,P.an,'Ty'),online()?li(mateName(),mateAn(),L.direct()?'Přímo po Wi‑Fi':'Připojeno'):li('','',''))}
N.on.any=()=>{lobbyUI();uiWait()};
N.on.join=()=>{snd('join');buzz([15,40,15]);if(scene==='world')toast(mateName()+' je tady!');lobbyUI(true)};
N.on.look=()=>lobbyUI(true);N.on.synced=()=>{lobbyUI(true);hc=''};N.on.adopt=()=>{fresh=false;setTimeout(()=>fresh=scene!=='menu',3000);W.clearPics()};
N.on.left=()=>{$('wait').hidden=$('ask').hidden=true;prop=null;if(scene!=='menu')toast('Parťák se odpojil. Ostrov na něj počká.',3500);if(scene==='game')endScene();hc='';lobbyUI(true)};
N.on.back=()=>{hc=''};N.on.prop=q=>uiAsk(q);N.on.refused=()=>{uiWait();toast(mateName()+' teď nemůže')};N.on.ses=begin;
function gesture(){wake();navigator.wakeLock?.request('screen').catch(()=>{});if(matchMedia('(pointer:coarse)').matches&&!document.fullscreenElement)try{document.documentElement.requestFullscreen?.({navigationUI:'hide'})?.catch?.(()=>{})}catch{}}
const turnA=d=>{const i=(CRITTERS.indexOf(P.an)+d+CRITTERS.length)%CRITTERS.length;P.an=CRITTERS[i];P.col=COLORS[(COLORS.indexOf(P.col)+1)%8];P.own=1;L.saveP();menuUI();snd('pop',i)};
tap('aprev',()=>turnA(-1));tap('anext',()=>turnA(1));$('aname').parentElement.addEventListener('click',()=>{P.nm=NAMES[Math.random()*NAMES.length|0];L.saveP();menuUI();snd('tap')});
tap('bplay',()=>{gesture();toLobby()});tap('bsolo',()=>{enterWorld();/* kdo už má parťáka, je na příjmu i sám: když ten druhý přijde, potkají se */const c=ls.get('par');if(c&&!N.room)L.openCode(c)});tap('bcode',()=>{gesture();digits='';setScene('join');joinUI()});tap('bjback',toMenu);tap('bback',toMenu);tap('bgo',enterWorld);tap('bwait',enterWorld);tap('bother',()=>{ls.set('par',null);L.leave();digits='';toMenu()});
tap('bshare',async()=>{const url=location.href.split('#')[0]+'#'+N.code;try{if(navigator.share)await navigator.share({title:'Jahodový ostrov',text:'Pojď na ostrov! Kód: '+N.code,url});else{await navigator.clipboard.writeText(url);toast('Odkaz zkopírován')}}catch{}});
function joinUI(){[...$('boxes').children].forEach((b,i)=>{b.textContent=digits[i]||'';b.className=i===digits.length?'on':''});$('bjoin').hidden=digits.length<5}
const goJoin=()=>{if(digits.length===5&&scene==='join'){gesture();toLobby(digits)}};tap('bjoin',goJoin);
for(const k of['1','2','3','4','5','6','7','8','9','Smazat','0','←']){const b=el('button',k.length>1||k==='←'?'x':'',k);if(k==='←')b.setAttribute('aria-label','Smazat číslici');b.addEventListener('click',()=>{wake();if(k==='Smazat')digits='';else if(k==='←')digits=digits.slice(0,-1);else if(digits.length<5)digits+=k;snd('pop',digits.length);buzz(8);joinUI();if(digits.length===5&&/\d/.test(k)){gesture();setTimeout(goJoin,220)}});$('pad').append(b)}

/* ---------- HUD tlačítka ---------- */
tap('coins',PANEL.barn);tap('bgoal',PANEL.goal);tap('bmate',PANEL.settings);tap('bbarn',PANEL.barn);tap('borders',PANEL.orders);tap('brace',PANEL.race);tap('bdeco',PANEL.deco);
tap('bmap',()=>{if(cam.z<.5)cam.to={x:cam.x,y:cam.y,z:1};else{const I=W.isles().map(i=>ISLANDS[i]),g=goal();if(g&&ISLANDS[g.id])I.push(ISLANDS[g.id]);const x0=Math.min(...I.map(i=>i.x-i.w/2)),x1=Math.max(...I.map(i=>i.x+i.w/2)),y0=Math.min(...I.map(i=>i.y-i.h/2)),y1=Math.max(...I.map(i=>i.y+i.h/2));cam.to={x:(x0+x1)/2,y:I.length>5?clamp(cam.y,y0+8,y1-8):(y0+y1)/2,z:clamp(Math.min(V.W/V.ts/(x1-x0+1.5),(V.H-200)/V.ts/(y1-y0+2)),.22,.46)};cam.min=.2;toast('Ťukni na ostrov, kam chceš',1500)}});
tap('bnight',()=>together('night'));tap('gput',()=>{if(st.ghost?.from){const g=st.ghost;if(g.ok){S.set(g.from,[g.k,g.isl,g.x,g.y]);st.ghost=null;snd('build')}else snd('no')}else W.buyGhost();ghostUI()});tap('gfoto',()=>PANEL.foto());tap('gdone',()=>{st.edit=false;st.ghost=null;ghostUI()});

/* ---------- dotyk a smyčka ---------- */
cv.addEventListener('pointerdown',e=>{e.preventDefault();wake();try{cv.setPointerCapture(e.pointerId)}catch{}const a=[e.pointerId,e.clientX,e.clientY];if(scene==='world')W.pdown(...a);else if(scene==='race')rdown(a[0],a[1]);else if(scene==='game')GM.gdown(...a)});
cv.addEventListener('pointermove',e=>{const a=[e.pointerId,e.clientX,e.clientY];if(scene==='world')W.pmove(...a);else if(scene==='race')rmove(a[0],a[1]);else if(scene==='game')GM.gmove(...a)});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{const a=[e.pointerId,e.clientX,e.clientY];W.pup(...a);rup(a[0]);GM.gup()});
cv.addEventListener('wheel',e=>{if(scene==='world'){cam.to=null;cam.z=clamp(cam.z*(e.deltaY>0?.9:1.1),.22,1.5)}},{passive:true});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(scene==='join'){if(/^\d$/.test(e.key)&&digits.length<5){digits+=e.key;joinUI();if(digits.length===5)goJoin()}else if(e.key==='Backspace'){digits=digits.slice(0,-1);joinUI()}}if(scene==='race'){if(e.key==='ArrowLeft')rs.R.tx-=.3;if(e.key==='ArrowRight')rs.R.tx+=.3}});
let last=performance.now(),slow=0,gt=0,avT=0;
let fpsN=0,fpsT=0;
function frame(){
  requestAnimationFrame(frame);const n=performance.now(),dt=Math.min(.05,(n-last)/1000);
  /* když telefon nestíhá, sníží se rozlišení plátna, ať je pohyb plynulý */
  if(n-last<200){fpsT+=n-last;if(++fpsN>=150){if(fpsT/fpsN>23&&V.cap>1&&!TEST){V.cap=Math.max(1,V.cap-.4);resize();W.clearPics()}fpsN=fpsT=0}}
  last=n;V.t+=dt;if(cv.clientWidth!==V.W||cv.clientHeight!==V.H){resize();W.clearPics()}
  L.tickLink(dt);
  /* parťák odešel z rozehrané akce křížkem */
  if(ses&&!ses.solo&&!ses.done&&online()&&n-ses.t0>6000){if(L.together2())ses.apart=0;else if(!ses.apart)ses.apart=n;else if(ses.apart>0&&n-ses.apart>2500){ses.apart=-1;toast(mateName()+' už je zpátky na ostrově',2600);if(scene==='game')endScene()}}
  if(scene==='race'){raceTick(dt);if(scene==='race')raceDraw(dt)}
  else if(scene==='game')GM.gdraw(dt);
  else if(scene==='world'){W.drawWorld(dt);fireworks();const a=st.av;if(n-avT>110){avT=n;L.live({av:[Math.round(a.x*100)/100,Math.round(a.y*100)/100]})}hud()}
  else{cam.to=null;cam.z=1;cam.x=Math.sin(V.t*.12)*.6;cam.y=1.5+Math.cos(V.t*.1)*.3;W.drawWorld(dt,{noav:1,nobub:1})}
  drawSF(dt);if(n-slow>900){slow=n;slowTick()}if(n-gt>280){gt=n;guide();lobbyUI();if(sheet?.id==='maker')refresh()}
}
setInterval(()=>{if(document.hidden){L.tickLink(.2);if(scene==='race')raceTick(.05)}},200);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&scene!=='menu')navigator.wakeLock?.request('screen').catch(()=>{})});
const link=()=>{const h=location.hash.slice(1);if(/^\d{5}$/.test(h)){history.replaceState(null,'',location.pathname+location.search);digits=h;setScene('join');joinUI()}};addEventListener('hashchange',link);

/* tlačítko nebo gesto Zpět v Androidu nesmí hru shodit uprostřed zatáčky */
let backAt=0;const guard=()=>{try{history.pushState({ostrov:1},'')}catch{}};
for(const i of['bplay','bcode','bsolo'])$(i).addEventListener('click',()=>{if(!history.state?.ostrov)guard()});
addEventListener('popstate',()=>{if(scene==='menu')return;if(sheet&&sheet.id!=='res'){close();guard();return}if(scene==='race'||scene==='game'){guard();return}if(scene==='join'||scene==='lobby'){toMenu();guard();return}if(st.edit){st.edit=false;st.ghost=null;ghostUI();guard();return}if(performance.now()-backAt<2500){L.save();history.back();return}backAt=performance.now();toast('Ještě jednou Zpět a hra se zavře');guard()});

/* ---------- start ---------- */
resize();L.loadFarm();const A=ls.get('zvuk',{s:1,m:1,v:1});setAudio(A.s,A.m);setVib(!!A.v);
for(const i of document.querySelectorAll('[data-ic]'))i.src=iconURL(i.dataset.ic,140);$('barnic').src=iconURL('bl:stodola:0',140);$('ordic').src=iconURL('bl:nastenka',140);
V.safe=$('safe').offsetHeight+8;toMenu();link();
if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
Promise.all([document.fonts.load('30px "Titan One"','Áčďěňřťů'),document.fonts.load('700 16px Rubik','Áčďěňřťů')]).catch(()=>{});
if(!TEST&&'serviceWorker'in navigator&&!globalThis.name)navigator.serviceWorker.register('sw.js').catch(()=>{});
if(TEST)window.__t={D:{MAKERS,PENS},S,N,P,T,W,F,GM,rs,cam,st,V,L,PANEL,get scene(){return scene},get ses(){return ses},together,begin,enterWorld,goalN,goal,ISLANDS,close,setScene};
frame();
