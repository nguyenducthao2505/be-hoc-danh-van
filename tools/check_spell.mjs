// Kiểm tra mọi tiếng trong app được đánh vần theo từng chữ cái: các nguyên âm lần lượt, âm cuối, vần; âm đầu, vần, tiếng, thanh, tiếng; đọc trơn
import fs from 'fs';import {L,STORY,READ} from '../src/data.js';import {TALES} from '../src/tales.js';import {sents} from '../src/more.js';import {spell,parse,syl,VB} from '../src/viet.js';import {LI,LV,LV2,LV3,LV4,valid} from '../src/lab.js';import {build} from '../src/viet.js';
const W=new Set();const add=t=>syl(t).forEach(x=>W.add(x.toLowerCase()));L.forEach(l=>{l.w.forEach(x=>add(x[0]));sents(l).forEach(add)});[...STORY,...TALES,...READ].forEach(t=>[t.t,...t.p,...t.q].forEach(add));
for(const i of LI)for(const v of [...LV,...LV2,...LV3,...LV4])for(let t=0;t<6;t++)if(valid(i,v,t))W.add(build(i,v,t));
let bad=0;const vs=new Set();for(const w of W){const p=parse(w),o=spell(w);vs.add(p.v);const vow=[...p.v].filter(c=>VB[c]),fin=p.v.slice(vow.length);
 const want=[];if(p.v.length>1)want.push(...vow,...(fin?[fin]:[]),p.v);if(p.i)want.push(p.i,p.v,build(p.i,p.v,0));else if(p.v.length===1)want.push(p.v);if(p.t)want.push(['','huyền','sắc','hỏi','ngã','nặng'][p.t],w);if(want.length>1)want.push(w);
 if(want.join(' ')!==o.map(x=>x.x).join(' ')){bad++;console.log('SAI',w,o.map(x=>x.x).join(' '),'|',want.join(' '))}}
console.log('đã đối chiếu',W.size,'tiếng,',vs.size,'vần; sai',bad);
