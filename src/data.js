// Všechen obsah hry na jednom místě.
export const TAU=Math.PI*2;
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* zboží: v = cena, c = plodina (s růstu) */
export const ITEMS={
  mrkev:{n:'Mrkev',v:2,c:20},psenice:{n:'Pšenice',v:2,c:25},jahody:{n:'Jahody',v:4,c:35},dyne:{n:'Dýně',v:6,c:45},kakao:{n:'Kakao',v:7,c:50},
  vejce:{n:'Vejce',v:4},mleko:{n:'Mléko',v:6},med:{n:'Med',v:7},vlna:{n:'Vlna',v:9},ryba:{n:'Ryba',v:7},
  chleb:{n:'Chléb',v:8},kolac:{n:'Jahodový koláč',v:20},zmrzlina:{n:'Zmrzlina',v:20},medovnik:{n:'Medovník',v:24},polevka:{n:'Dýňová polévka',v:22},svetr:{n:'Svetr',v:32},cokolada:{n:'Čokoláda',v:30},sushi:{n:'Rybí talíř',v:18}
};
export const CROPS=['mrkev','psenice','jahody','dyne','kakao'];
/* zvířata: čím se krmí, co dávají */
export const PENS={
  kurnik:{a:'slepice',n:3,eat:'mrkev',give:'vejce',s:25},
  chlev:{a:'krava',n:2,eat:'psenice',give:'mleko',s:30},
  vcelin:{a:'vcela',n:3,eat:null,give:'med',s:40},
  ovcin:{a:'ovce',n:3,eat:'psenice',give:'vlna',s:40}
};
export const MAKERS={
  pekarna:[{out:'chleb',in:{psenice:2},s:20},{out:'kolac',in:{psenice:1,vejce:1,jahody:2},s:30,need:'pec'},{out:'medovnik',in:{psenice:2,med:1},s:35,need:'vcelin'}],
  zmrz:[{out:'zmrzlina',in:{mleko:1,jahody:2},s:25}],
  kuchyne:[{out:'polevka',in:{dyne:2,mleko:1},s:30},{out:'sushi',in:{ryba:2},s:20,need:'molo'}],
  pletarna:[{out:'svetr',in:{vlna:2},s:35}],
  cokoladovna:[{out:'cokolada',in:{kakao:2,mleko:1},s:35}]
};
/* ostrovy: střed ve světě (políčka), velikost, téma; plots = pole, obj = pevné věci, wild = co se klidí */
export const ISLANDS={
  home:{n:'Domov',x:0,y:0,w:9,h:9.6,th:'grass',plots:[[-3,.6],[-2,.6],[-1,.6],[-3,1.6],[-2,1.6],[-1,1.6],[-3,2.6],[-2,2.6],[-1,2.6]],spots:{stodola:[-2.4,-1.3],nastenka:[.4,-1.1],garaz:[2.5,-.7],kurnik:[1.9,2.7]},trees:[['strom',-3.6,-2.4],['strom',3.500,-2.500],['ker',.7,-3.300],['strom',-.6,-3.400],['ker',3.7,1]],to:null},
  louka:{n:'Kvetoucí louka',ak:'Kvetoucí louku',x:10,y:-3,w:8.4,h:8,th:'meadow',plots:[[-2.5,.8],[-1.5,.8],[-.5,.8],[-2.5,1.8],[-1.5,1.8],[-.5,1.8]],spots:{pekarna:[1.700,-.6]},trees:[['strom',-2.8,-2],['ker',2.9,1.6],['strom',.1,-2.8],['de:kvet1',-3.100,-.4],['de:kvet2',2.2,2.300],['de:vlcimak',-.5,-1.4],['de:lavicka',.9,2.500]],to:'home'},
  plaz:{n:'Písečná pláž',ak:'Písečnou pláž',x:-10,y:-3.5,w:8,h:7.6,th:'sand',plots:[],spots:{molo:[-1.6,2]},trees:[['palma',-2.4,-1.6],['palma',2.500,-1.300],['palma',.4,-2.4],['de:slunecnik',1.6,.6],['de:hrad',.2,1.3],['nat:kamen',-2.900,.2]],pets:['kacena',3],track:1,to:'home'},
  pastva:{n:'Zelená pastva',ak:'Zelenou pastvu',x:0,y:-11,w:8.6,h:7.8,th:'grass',plots:[],spots:{chlev:[-1.6,-.9]},trees:[['strom',3,-1.700],['ker',2.8,1.500],['strom',.9,-2.700],['de:seno',1.5,-.7],['de:seno',2.3,-.3],['de:studna',1.4,1.700],['nat:kamen',-3.200,1.300]],to:'home'},
  haj:{n:'Jahodový háj',x:10.5,y:-13,w:8.2,h:8,th:'forest',plots:[[-1.500,.7],[-.5,.7],[.5,.7],[-1.500,1.7],[-.5,1.7],[.5,1.7]],spots:{},trees:[['borovice',-2.8,-1.500],['borovice',2.7,-1.700],['strom',-.9,-2.4],['borovice',.9,-2.600],['borovice',2.900,.6],['ker',-3,1.1],['de:houby',-2.2,2.4],['nat:parez',2.400,2.1],['de:houby',1.900,-.7]],track:2,to:'pastva'},
  led:{n:'Ledový ostrov',x:-10.5,y:-14,w:8,h:7.6,th:'ice',plots:[],spots:{zmrz:[1.3,-.5]},trees:[['smrkbily',-2.500,-1.500],['smrkbily',-1.2,-2.4],['kra',2.7,1.4],['de:iglu',-1.3,.4],['de:snehulak',2.700,-1.7],['smrkbily',.3,-2.700]],pets:['tucnak',3],track:3,to:'pastva'},
  kopec:{n:'Vyhlídkový kopec',x:0,y:-21.500,w:8.4,h:8,th:'hill',plots:[],spots:{vcelin:[-1.500,.7]},trees:[['strom',2.6,-1.6],['ker',2.9,1.3],['strom',-2.7,-1.8],['ker',.6,2.500],['de:dalekohled',1.700,.3],['de:lavicka',.4,-1.3],['nat:kamen',-3,1.900]],track:4,to:'pastva'},
  dyne:{n:'Dýňový ostrov',x:10.5,y:-23.500,w:8.2,h:7.8,th:'autumn',plots:[[-2.300,.8],[-1.3,.8],[-.3,.8],[-2.300,1.8],[-1.3,1.8],[-.3,1.8]],spots:{kuchyne:[1.700,-.6]},trees:[['podzim',-2.7,-1.6],['podzim',.2,-2.500],['podzim',2.900,1.2],['de:dynka:1',.7,2.2],['de:strasak',-1.2,-.7],['de:seno',2.2,2.2]],track:5,to:'kopec'},
  vrch:{n:'Ovčí vrch',x:-10.5,y:-24,w:8.4,h:7.8,th:'grass',plots:[],spots:{ovcin:[-1.500,-.7],pletarna:[1.9,.1]},trees:[['strom',.3,-2.500],['ker',-3,1.400],['ker',2.900,2],['de:stan',2.4,-1.900],['de:ohniste:1',.3,1.900]],to:'kopec'},
  sopka:{n:'Sopečný ostrov',x:0,y:-32,w:8.8,h:8.4,th:'volcano',plots:[[-2.400,1.1],[-1.4,1.1],[-.4,1.1],[-2.400,2.1],[-1.4,2.1],[-.4,2.1]],spots:{cokoladovna:[2,.8]},trees:[['sopka',-.6,-1.1],['palma',3,-1.300],['palma',-3.2,-.6],['de:totem',.6,2.500],['nat:balvan',-2.3,-2.2]],track:6,to:'kopec'},
  pout:{n:'Pouťový ostrov',x:10.5,y:-34,w:8.2,h:7.8,th:'meadow',plots:[],spots:{kolotoc:[-.2,.1]},trees:[['de:stanek',-2.4,1.500],['de:balon',2.5,-1.1],['ker',-2.7,-1.400],['de:lampa',1.7,1.900],['strom',.2,-2.6]],to:'dyne'},
  poklad:{n:'Ostrov pokladů',x:-10.5,y:-34.500,w:8,h:7.6,th:'sand',plots:[],spots:{truhlice:[.3,.2]},trees:[['palma',-2.5,-1.2],['palma',2.400,-1.500],['de:vlajka',-1.6,1.500],['nat:bedna',2.3,1.2],['nat:kamen',-2.700,.8],['palma',.1,-2.500]],to:'vrch'},
  majak:{n:'Majákový ostrov',x:0,y:-42.500,w:8,h:7.6,th:'magic',plots:[],spots:{majak:[0,-.3]},trees:[['kvetstrom',-2.6,-.9],['kvetstrom',2.6,-1],['kvetstrom',-1.500,2],['kvetstrom',2,1.900]],track:7,to:'sopka'}
};
export const TRACKS=[
  {n:'Polní cesta',k:'field'},{n:'Pobřežní cesta',k:'beach'},{n:'Lesní cesta',k:'forest'},{n:'Ledová dráha',k:'ice'},
  {n:'Horské zatáčky',k:'mount'},{n:'Strašidelná stezka',k:'spooky'},{n:'Sopečná dráha',k:'lava'},{n:'Duhová dráha',k:'rainbow'}
];
/* cesta hrou: vždy jen jeden další cíl. t: build = budova, isle = koupit ostrov a vyklidit, tower = vyhnat mývaly z věže, plus = vylepšení */
export const GOALS=[
  {id:'kurnik',t:'build',at:'home',n:'Kurník',d:'Slepice snáší vejce',c:30},
  {id:'louka',t:'isle',n:'Kvetoucí louka',d:'Pšenice a nová pole',c:90},
  {id:'pekarna',t:'build',at:'louka',n:'Pekárna',d:'Peče voňavý chléb',c:120},
  {id:'garaz',t:'build',at:'home',n:'Garáž',d:'Barvy a vylepšení aut',c:150},
  {id:'plaz',t:'tower',n:'Písečná pláž',d:'Kačenky a pobřežní trať',c:180},
  {id:'molo',t:'build',at:'plaz',n:'Rybářské molo',d:'Společné rybaření',c:200},
  {id:'pastva',t:'isle',n:'Zelená pastva',d:'Místo pro krávy',c:220},
  {id:'chlev',t:'build',at:'pastva',n:'Chlév',d:'Krávy dávají mléko',c:240},
  {id:'haj',t:'isle',n:'Jahodový háj',d:'Jahody a lesní trať',c:280},
  {id:'pec',t:'plus',at:'louka',n:'Velká pec',d:'Pekárna umí jahodový koláč',c:300},
  {id:'led',t:'tower',n:'Ledový ostrov',d:'Tučňáci a ledová dráha',c:450},
  {id:'zmrz',t:'build',at:'led',n:'Zmrzlinárna',d:'Jahodová zmrzlina',c:500},
  {id:'kopec',t:'isle',n:'Vyhlídkový kopec',d:'Horské zatáčky',c:580},
  {id:'vcelin',t:'build',at:'kopec',n:'Včelín',d:'Med a medovník',c:600},
  {id:'dyne',t:'isle',n:'Dýňový ostrov',d:'Dýně a strašidelná stezka',c:680},
  {id:'kuchyne',t:'build',at:'dyne',n:'Kuchyně',d:'Dýňová polévka a rybí talíř',c:720},
  {id:'pout',t:'isle',n:'Pouťový ostrov',d:'Kolotoč a obří dort pro dva',c:760},
  {id:'vrch',t:'tower',n:'Ovčí vrch',d:'Výhled na celé souostroví',c:800},
  {id:'ovcin',t:'build',at:'vrch',n:'Ovčín',d:'Ovečky a jejich vlna',c:820},
  {id:'pletarna',t:'build',at:'vrch',n:'Pletárna',d:'Teplé svetry',c:880},
  {id:'poklad',t:'isle',n:'Ostrov pokladů',d:'Hledání pokladu, každý zná půlku mapy',c:920},
  {id:'sopka',t:'isle',n:'Sopečný ostrov',d:'Kakao a sopečná dráha',c:980},
  {id:'cokoladovna',t:'build',at:'sopka',n:'Čokoládovna',d:'Poctivá čokoláda',c:1020},
  {id:'majak',t:'tower',n:'Majákový ostrov',d:'Poslední věž a duhová dráha',c:1190},
  {id:'slavnost',t:'plus',at:'majak',n:'Velká slavnost',d:'Rozsvítíte maják a bude ohňostroj',c:1250}
];
/* ozdoby: b = krása, u = cíl, po kterém se objeví v obchodě */
export const DECO=[
  {k:'cesta',n:'Cestička',c:2,b:1,flat:1},{k:'plot',n:'Plůtek',c:3,b:1},{k:'kvet1',n:'Tulipány',c:5,b:2},{k:'kvet2',n:'Kopretiny',c:5,b:2},{k:'ker',n:'Keřík',c:8,b:2},
  {k:'lampa',n:'Lampička',c:15,b:4,light:1},{k:'lavicka',n:'Lavička',c:18,b:4},{k:'strasak',n:'Strašák',c:25,b:5},{k:'strom',n:'Jabloň',c:25,b:5},
  {k:'piknik',n:'Pikniková deka',c:30,b:6,u:'louka',flat:1},{k:'vlcimak',n:'Vlčí máky',c:8,b:3,u:'louka'},{k:'mlyn',n:'Větrný mlýnek',c:60,b:10,u:'pekarna'},
  {k:'slunecnik',n:'Slunečník',c:35,b:6,u:'plaz'},{k:'hrad',n:'Hrad z písku',c:30,b:6,u:'plaz'},{k:'clun',n:'Loďka',c:45,b:8,u:'molo'},
  {k:'studna',n:'Studna',c:50,b:9,u:'pastva'},{k:'seno',n:'Balík sena',c:12,b:3,u:'chlev'},{k:'houpacka',n:'Houpačka',c:55,b:10,u:'haj'},{k:'houby',n:'Muchomůrky',c:12,b:4,u:'haj'},
  {k:'snehulak',n:'Sněhulák',c:35,b:7,u:'led'},{k:'iglu',n:'Iglú',c:70,b:11,u:'led'},{k:'kasna',n:'Kašna',c:90,b:14,u:'zmrz'},
  {k:'dalekohled',n:'Dalekohled',c:60,b:9,u:'kopec'},{k:'altan',n:'Altán',c:120,b:18,u:'vcelin'},{k:'dynka',n:'Svítící dýně',c:30,b:7,u:'dyne',light:1},{k:'ohniste',n:'Ohniště',c:50,b:9,u:'kuchyne',light:1},
  {k:'stanek',n:'Cukrová vata',c:75,b:12,u:'pout'},{k:'houpkun',n:'Houpací kůň',c:45,b:8,u:'pout'},{k:'vlajka',n:'Pirátská vlajka',c:40,b:7,u:'poklad'},
  {k:'stan',n:'Stan',c:65,b:10,u:'vrch'},{k:'balon',n:'Horkovzdušný balón',c:180,b:25,u:'pletarna'},{k:'totem',n:'Kamenný totem',c:80,b:12,u:'sopka'},{k:'cokofont',n:'Čokoládová fontána',c:150,b:22,u:'cokoladovna'},
  {k:'srdce',n:'Srdíčková brána',c:140,b:20,u:'majak'},{k:'duha',n:'Duha',c:250,b:35,u:'slavnost',light:1},
  {k:'stromek',n:'Vánoční stromek',c:40,b:10,season:'xmas',light:1},{k:'darky',n:'Dárky',c:15,b:4,season:'xmas'},{k:'sane',n:'Saně',c:45,b:8,season:'winter'}
];
export const CRITTERS=['liska','zajic','medved','kocka','panda','zaba'];
export const CRNAME={liska:'Liška',zajic:'Zajíc',medved:'Medvěd',kocka:'Kočka',panda:'Panda',zaba:'Žabka'};
export const GUESTS=['prase','mys','sova','jezek','vlk','jezevec'];
export const COLORS=['#ff6b6b','#ff9f43','#ffd166','#7bd389','#4cc9f0','#5b7cfa','#b388ff','#ff8fc7','#fff6e9','#5a4a6b'];
export const STICKERS=['nic','srdce','hvezda','blesk','kvetina','pruhy','tecky','mrkev'];
export const NAMES=['Rychlá Mrkev','Tichý Traktor','Sladká Jahoda','Kapitán Kedlubna','Paní Pampeliška','Pan Ředkvička','Veselá Dýně','Divoká Slepice','Baron Brambora','Zlatý Klas','Teta Cibulka','Strýc Hrášek','Bystrá Včelka','Líná Ovečka','Šikovný Krtek','Malinová Bouře'];
export const UPG=[{k:'motor',n:'Motor',ak:'motor',ok:'vylepšený',d:'Auta jedou rychleji',c:[80,220,480]},{k:'turbo',n:'Turbo',ak:'turbo',ok:'vylepšené',d:'Turbo vydrží déle',c:[80,220,480]},{k:'korba',n:'Korba',ak:'korbu',ok:'vylepšená',d:'Víc mincí za dovezený náklad',c:[100,260,560]}];
/* samolepky do alba: společné úspěchy */
export const BADGES=[
  {k:'r1',n:'První jízda',s:'race',v:1},{k:'r10',n:'Závodníci',s:'race',v:10},{k:'r40',n:'Legendy silnic',s:'race',v:40},
  {k:'w5',n:'Pět výher',s:'win',v:5},{k:'w20',n:'Dvacet výher',s:'win',v:20},{k:'h100',n:'Zelené prsty',s:'harv',v:100},{k:'h600',n:'Velká sklizeň',s:'harv',v:600},
  {k:'o15',n:'Spolehlivý rozvoz',s:'order',v:15},{k:'o80',n:'Dvorní dodavatelé',s:'order',v:80},{k:'m30',n:'Postrach mývalů',s:'shoo',v:30},{k:'m200',n:'Noční hlídka',s:'shoo',v:200},
  {k:'t2',n:'Dobyvatelé věží',s:'tower',v:2},{k:'t4',n:'Páni věží',s:'tower',v:4},{k:'b100',n:'Hezčí než pohlednice',s:'beauty',v:100},{k:'b400',n:'Ráj na zemi',s:'beauty',v:400},
  {k:'f20',n:'Dobrý úlovek',s:'fish',v:20},{k:'s25',n:'Sehraná dvojka',s:'heart',v:25},{k:'s120',n:'Jedno srdce',s:'heart',v:120},{k:'k30',n:'Pekařské mistrovství',s:'baked',v:30},{k:'all',n:'Celé souostroví',s:'goal',v:25},{k:'c12',n:'Dortoví mistři',s:'cakemax',v:12},{k:'d30',n:'Lovci pokladů',s:'dig',v:30},{k:'p30',n:'Mazlíci',s:'hlad',v:30},{k:'v5',n:'Ostrovní pošta',s:'vzkaz',v:5},{k:'pe40',n:'Lovci perel',s:'perly',v:40},{k:'sk10',n:'Přátelé skřítků',s:'skritek',v:10},{k:'l100',n:'Nejlepší přítel',s:'laska',v:100},{k:'j5',n:'Posádka',s:'jedno',v:5},{k:'z3',n:'Tři zlaté poháry',s:'pohar1',v:3}
];
export function season(d=new Date()){const m=d.getMonth()+1,day=d.getDate();const s=m===12||m<=2?'winter':m<=5?'spring':m<=8?'summer':'autumn';return{s,xmas:(m===12)||(m===1&&day<=6)}}

for(const k in ISLANDS)ISLANDS[k].plots=ISLANDS[k].plots.map(([a,b])=>[Math.round(a)+0,Math.round(b)]);
export const NOTES=['Dnes si dejte k večeři něco dobrého.','Obejmi parťáka. Hned teď.','Kdo najde láhev, dostane pusu.','Zítra bude hezky, i kdyby pršelo.','Nejlepší farma je ta společná.','Slepice vás tajně obdivují.','Zasmějte se spolu aspoň třikrát denně.','Mrkev je zdravá. Čokoláda taky, trochu.','Vzpomeňte si na svůj první společný výlet.','Naplánujte si spolu něco malého na víkend.','Ten druhý má dnes právo vybrat film.','Mýval vzkazuje, že se polepší. Lže.','Řekni druhému jednu věc, kterou na něm máš rád.','Na světě je málo tak dobrých týmů.','Kdo prohraje kámen nůžky papír, vaří čaj.','Moře pozdravuje.','Tahle láhev plavala tři týdny kvůli vám dvěma.','Dneska jste spolu skvělí. Včera taky.'];
for(const k in ISLANDS)ISLANDS[k].ak||=ISLANDS[k].n;
/* čtvrtý pád cílů pro věty typu „Máte na…“ */
export const AK={kurnik:'kurník',pekarna:'pekárnu',garaz:'garáž',molo:'rybářské molo',chlev:'chlév',pec:'velkou pec',zmrz:'zmrzlinárnu',vcelin:'včelín',kuchyne:'kuchyni',ovcin:'ovčín',pletarna:'pletárnu',cokoladovna:'čokoládovnu',slavnost:'velkou slavnost'};
export const pl=(n,a,b,c)=>n+' '+(n===1?a:n>1&&n<5?b:c);
export const PETS={kurnik:['Pipka','Kvokna','Bohdana'],chlev:['Stračena','Malina'],vcelin:['Bzučka','Mája','Žihadlo'],ovcin:['Beruška','Vločka','Kudrna']};
/* sváteční dny: dárek dne je trojnásobný a k tomu ohňostroj */
/* společný mazlíček: tři druhy, roste láskou a s úrovní se učí pomáhat */
export const PKIND={pes:{n:'Štěně',cs:['#d99a5b','#8a6248','#f4e6d2','#6f6a86'],b:'#fff3e2',nm:['Rex','Fík','Bertík','Žeryk','Rozárka','Max'],fav:'chleb'},kotatko:{n:'Kotě',cs:['#f0a04b','#8d8aa8','#fff','#5a5068'],b:'#fff6ec',nm:['Micka','Mourek','Líza','Kulička','Packa','Tom'],fav:'ryba'},dracek:{n:'Dráček',cs:['#7ccf5f','#6fc7e8','#ff8fc7','#b388ff'],b:'#fff3c4',nm:['Jiskra','Šmak','Plamínek','Mráček','Drobek','Puf'],fav:'jahody'}};
export const PLV=[0,8,24,55,100];
export const PSKILL=['Chodí všude s vámi a vozí se v autě','Sklízí pole, na která zapomenete','Sbírá vejce, mléko, med i vlnu','Po sklizni hned znovu zaseje','Vyhrabává poklady'];
export const PFOOD=['mrkev','jahody','vejce','mleko','ryba','chleb'];
/* počasí v závodě: 0 slunce, 1 déšť nebo vánice, 2 noc */
export const holiday=(d=new Date())=>({'12-24':['Šťastné a veselé!','Pod stromečkem je velký dárek'],'12-25':['Veselé Vánoce!','Pod stromečkem je velký dárek'],'12-26':['Veselého Štěpána!','Pod stromečkem je velký dárek'],'12-31':['Hezkého Silvestra!','Dneska bude ohňostroj'],'1-1':['Šťastný nový rok!','Ať vám ostrov kvete'],'2-14':['Krásného Valentýna!','Ostrov je dneska zamilovaný'],'5-1':['První máj!','Dneska se patří pusa']})[(d.getMonth()+1)+'-'+d.getDate()]||null;
export const starCost=n=>Math.min(3000,1300+n*150);
export const mmss=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0').replace('.',',');
export const PRAISE=['Tady je krásně!','Ta mrkev voní!','To jste postavili vy dva?','Přijdu zas!','Moc hezké světýlko.','Tady bych chtěl bydlet.','Slepice mě pozdravila!','Jaký klid…','Vy jste šikulové!','Můžu si to vyfotit?'];
