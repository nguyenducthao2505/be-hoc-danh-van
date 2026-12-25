import fs from 'fs';import {L,STORY,READ} from '../src/data.js';import {TALES} from '../src/tales.js';import {key} from '../src/viet.js';
const im=[];for(const l of L)for(const [w,d] of l.w)if(d&&!im.includes(key(w)))im.push(key(w));
im.push(...['hoc','chucai','ghep','doc','tro','truyen','qua','tudo','viet','mic','bame','cup','loa'].map(x=>'ic-'+x));const K={};for(let i=0;i<im.length;i+=9)K['w'+i/9]=im.slice(i,i+9);
const last=Object.keys(K).at(-1);console.log(im.length,last,K[last]);K[last].push('bes','x-trai','x-trong','x-long','x-nha','x-lon','x-sen');
const sc=[...STORY,...READ,...TALES].map(x=>x.k);for(let i=0;i<sc.length;i+=4)K['s'+i/4]=sc.slice(i,i+4);
const bg=['home','nha','vuon','dong','rung','ho','doi','bien','laudai','phong','dem','tuyet'].map(x=>'bg-'+x);for(let i=0;i<12;i+=4)K['b'+i/4]=bg.slice(i,i+4);K.g0=['nieu','nieuvo','trung','trungvo','ruong','ruongmo','da','chuot','tau'].map(x=>'x-'+x);fs.writeFileSync('art/keys.json',JSON.stringify(K));
