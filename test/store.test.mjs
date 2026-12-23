import {Store} from '../src/store.js';import assert from 'assert';
const A=new Store('aaaa'),B=new Store('bbbb');let ra=0,rb=0;
const sync=()=>{for(let i=0;i<40;i++){const a=A.out(ra),b=B.out(rb);if(a){B.apply(JSON.parse(JSON.stringify(a.e)));ra=a.to}if(b){A.apply(JSON.parse(JSON.stringify(b.e)));rb=b.to}if(!a&&!b)break}};
for(let i=0;i<200;i++){A.add('mince',3);B.add('mince',5);A.set('p:home:'+i%9,['mrkev',i]);B.set('p:home:'+(i*2)%9,[0,i])}
sync();assert.equal(A.count('mince'),1600);assert.equal(B.count('mince'),1600);for(let i=0;i<9;i++)assert.deepEqual(A.get('p:home:'+i),B.get('p:home:'+i));
const C=new Store('cccc');C.load(A.dump());assert.equal(C.count('mince'),1600);console.log('store OK, záznamů',A.m.size,'velikost',JSON.stringify(A.dump()).length);
