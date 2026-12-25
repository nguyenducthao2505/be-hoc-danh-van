// Gom mọi đoạn cần thu giọng -> voice/phrases.json {w: từ/tiếng/câu ngắn, s: câu có mốc thời gian từng tiếng}
import fs from 'fs';import {L,STORY,READ} from '../src/data.js';import {parse,build,spell,spellV,syl,TONES,sayV,say1,addTone,fnv} from '../src/viet.js';import {SAY,RULES,NET,LETTERS,DIG} from '../src/say.js';import {LI,LV,LV2,LV3,valid} from '../src/lab.js';
const W=new Set(),S=new Set();const w=x=>W.add(x),sp=x=>spell(x).forEach(o=>w(o.s));const U=u=>/^[aăâeêioôơuưy]/.test(u)?sayV(u):say1(u);
Object.values(SAY).flat().forEach(w);RULES.forEach(w);NET.forEach(w);[...LETTERS,...DIG].forEach(u=>w(U(u)));TONES.forEach((t,i)=>{w(t);w(build('l','a',i))});
const all=t=>syl(t).forEach(x=>{x=x.toLowerCase();w(x);sp(x)});
for(const l of L){(l.u||[]).forEach(u=>{w(U(u));if(/^[aăâeêioôơuưy]/.test(u))spellV(u).forEach(o=>w(o.s))});l.w.forEach(([x])=>{w(x);all(x)});(l.y||[]).forEach(all);all(l.s);S.add(l.s)}
for(const t of [...STORY,...READ]){w(t.t);t.p.forEach(s=>{S.add(s);all(s)});t.q.forEach(w)}
for(const i of LI)for(const v of [...LV,...LV3,...LV2])for(let t=0;t<6;t++)if(valid(i,v,t))sp(build(i,v,t));
S.forEach(x=>W.delete(x));const H=new Map();for(const x of [...W,...S]){const k=fnv(x);if(H.has(k))console.log('TRÙNG MÃ',x,H.get(k));H.set(k,x)}
fs.mkdirSync('voice',{recursive:true});fs.writeFileSync('voice/phrases.json',JSON.stringify({w:[...W],s:[...S]},null,0));console.log(W.size,S.size);
