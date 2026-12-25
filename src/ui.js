import {ALIAS} from './data.js';import {key,spell,parse} from './viet.js';import {A,seq,stop,fx,pick} from './audio.js';import {SAY} from './say.js';
export const $=(s,e=document)=>e.querySelector(s);
export function h(t,a={},...c){const [tag,...cl]=t.split('.');const e=document.createElement(tag||'div');if(cl.length)e.className=cl.join(' ');for(const k in a){if(k.startsWith('on'))e[k]=a[k];else if(k==='html')e.innerHTML=a[k];else if(k==='style')e.style.cssText=a[k]||'';else if(a[k]!=null)e.setAttribute(k,a[k])}c.flat().forEach(x=>x!=null&&x!==false&&e.append(x));return e}
export const img=(w,cl='')=>{const k=w.startsWith('ic-')?w:key(ALIAS[w]||w);const i=h('img',{src:`img/w/${k}.webp`,class:cl,draggable:'false',alt:''});i.onerror=()=>{const s=h('span.noimg',{},w);window.NOIMG?.add(k);i.replaceWith(s)};return i};
export const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const uniq=a=>[...new Set(a)];
export const btn=(cl,label,on,ic)=>h('button.'+cl,{onclick:e=>{fx('tap');on(e)}},ic?h('i',{},ic):null,label?h('span',{},label):null);
const stage=()=>$('#stage');
let clean=[];export const onLeave=f=>clean.push(f);
export function show(...n){stop();clean.forEach(f=>f());clean=[];const s=stage();s.replaceChildren(...n);s.scrollTop=0;return s}
export const bg=n=>{$('#bg').style.backgroundImage=`url(img/bg/bg-${n}.webp)`};
export const bubble=t=>{const b=$('#bubble');b.textContent=t||'';b.classList.toggle('on',!!t)};
export const kit=(a,d)=>A.kit?.play(a,d);
// Miu nói: hiện lời + đọc
export async function miu(...l){const first=l.find(x=>typeof x==='string');if(first&&(first.length>9||l.length===1))bubble(first);return seq(l)}
export const praise=()=>{fx('ok');kit(pick(['jump','clap','dance']));const s=pick(SAY.good);bubble(s);return seq([s])};
export const oops=()=>{fx('no');kit('no');const s=pick(SAY.bad);bubble(s);return seq([s])};
export function confetti(n=70){const b=h('div.conf');for(let i=0;i<n;i++)b.append(h('b',{style:`left:${Math.random()*100}%;background:${pick(['#e8433a','#ffb62e','#3fae5a','#ff8fb3','#3f7bd6'])};animation-delay:${Math.random()*.7}s;animation-duration:${1.8+Math.random()*1.6}s;transform:rotate(${Math.random()*360}deg)`}));document.body.append(b);setTimeout(()=>b.remove(),4200)}
// chữ tô màu: âm đầu xanh, vần đỏ, dấu theo vần
export const syl=w=>{const p=parse(w);const l=p.i==='gi'&&w.length<4&&p.v==='i'?1:p.i.length;return h('span.sy',{},l?h('span.ci',{},w.slice(0,l)):null,h('span.cv',{},w.slice(l)))};
export const word=w=>h('span.wd',{},...w.split(' ').flatMap((x,i)=>i?[' ',syl(x)]:[syl(x)]));
export const spellSeq=(w,onStep)=>{const o=spell(w);return o.flatMap((q,i)=>[...(i&&q.g!==o[i-1].g?[260]:[]),()=>onStep?.(i,q),q.s,20])};
// dòng đánh vần: "a – n – an" / "b – an – ban – huyền – bàn (bàn)"
export function chain(w){const o=spell(w),cs=o.map(q=>h('span',{},q.x)),L=[h('div.cl'),h('div.cl')];let pg=-1;o.forEach((q,i)=>{const r=L[q.g?1:0];if(q.g===2)r.append(' (',cs[i],')');else r.append(...(pg===q.g?[' – ']:[]),cs[i]);pg=q.g});const el=h('div.chain',{},...L.filter(x=>x.childNodes.length));el.hl=i=>cs.forEach((e,k)=>e.classList.toggle('hl',k===i));return el}
export function sentence(s,{big}={}){ // câu tô chữ theo giọng đọc, chạm từng tiếng để nghe
  const ws=s.split(/\s+/);const sp=ws.map(w=>h('span.kw',{onclick:()=>{const c=w.replace(/[^\p{L}]/gu,'').toLowerCase();stop();sp.forEach(x=>x.classList.remove('hl'));seq([[c]])}},w));
  const el=h('p.sent'+(big?'.big':''),{},...sp.flatMap((x,i)=>i?[' ',x]:[x]));el.hl=i=>sp.forEach((x,j)=>x.classList.toggle('hl',i===j));return el}
