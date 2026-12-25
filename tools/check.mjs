import {L,ALIAS,STORY,READ} from '../src/data.js';import {parse,spell,build,syl,spellV,key,TONES} from '../src/viet.js';import fs from 'fs';import {TALES} from '../src/tales.js';import {sents} from '../src/more.js';
const known=new Set(),tn=new Set([0]);const IM={};let bad=0,all=0;
const NAMES=new Set();
for(const l of L){(l.u||[]).forEach(x=>known.add(x));if(l.t)tn.add(TONES.indexOf(l.t));
 if(l.px)known.add('p');
 const chk=(w,src)=>{for(const s of syl(w)){all++;const p=parse(s);if(build(p.i,p.v,p.t)!==s.toLowerCase())console.log('BUILD',l.n,s,build(p.i,p.v,p.t));
  if(l.pre)continue;const m=[];if(p.i&&!known.has(p.i))m.push(p.i);if(!known.has(p.v))m.push(p.v);if(!tn.has(p.t))m.push(TONES[p.t]);if(m.length){bad++;console.log('CHƯA HỌC bài',l.n,src,s,m.join(' '))}}};
 l.w.forEach(([w,d])=>{chk(w,'từ');if(d){if(IM[w])console.log('dup',w);IM[w]=d}else if(!ALIAS[w]&&!IM[w])console.log('NOIMG',l.n,w)});sents(l).forEach(s=>chk(s,'câu'));(l.y||[]).forEach(w=>chk(w,'tiếng'));
}
console.log('tiếng',all,'lỗi',bad,'ảnh',Object.keys(IM).length);
for(const x of [...STORY,...TALES,...READ])for(const s of [x.t,...x.p,...x.q].flatMap(syl)){const p=parse(s);if(build(p.i,p.v,p.t)!==s.toLowerCase())console.log('B',x.k,s,build(p.i,p.v,p.t))}
for(const w of ['bà','ngoan','quả','giếng','gì','xe','chuyện','cáp','khuya','an','hoạt','quyển','huệ','kính','yêu','ếch','thuỷ','xoài','rượu','mưa','muỗi','uống'])console.log(w,spell(w).map(o=>o.x+'/'+o.s).join(' - '));
console.log(['iên','uyên','oăt','ươu','oai','uê','uy','yêu','uân','ây','anh','ua','ưu','oa'].map(v=>spellV(v).map(o=>o.s).join('-')).join(' | '));
fs.writeFileSync('img.json',JSON.stringify(Object.entries(IM).map(([w,d])=>[key(w),d,w]),null,0));
