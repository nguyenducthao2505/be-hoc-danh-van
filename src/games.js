import {L,ALIAS} from './data.js';import {parse,build,addTone,syl as sylOf,say1,sayV,TONES,isStop} from './viet.js';
import {h,img,shuf,uniq,btn,show,miu,praise,oops,kit,word,syl,onLeave,bubble,spellSeq} from './ui.js';import {seq,fx,pick,stop,pause} from './audio.js';import {SAY,RULES} from './say.js';import {mark,S} from './store.js';
export const sayU=u=>/^[aăâeêioôơuưy]/.test(u)?sayV(u):say1(u);
export const known=n=>L.filter(l=>l.n<=n);
export const units=n=>known(n).flatMap(l=>l.u||[]);
export const wordsUpTo=n=>uniq(known(n).filter(l=>!l.pre||n<3).flatMap(l=>l.w.map(x=>x[0])));
const has=(w,u)=>sylOf(w).some(s=>{const p=parse(s);return p.i===u||p.v===u||(u.length===1&&/[aăâeêioôơuưy]/.test(u)&&p.v===u)});
export const hasU=has;
// bốc câu hỏi ngẫu nhiên: ưu tiên từ chưa gặp gần đây và âm, vần bé hay nhầm
export function draw(pool,n){const seen=S.seen||(S.seen=[]);const wk=u=>(S.bad[u]||0)/((S.ok[u]||0)+(S.bad[u]||0)+2);const o=uniq(pool).map(w=>{let b=0;sylOf(w).forEach(s=>{const p=parse(s);b=Math.max(b,wk(p.i),wk(p.v))});return [w,Math.random()*(1+b*1.5)*(seen.includes(w)?.35:1)]}).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);S.seen=[...seen,...o].slice(-70);return o}
export const sylIn=(ss,us)=>uniq(ss.flatMap(sylOf).map(x=>x.toLowerCase())).filter(s=>{const p=parse(s);return us.includes(p.i)||us.includes(p.v)});
// đáp án nhiễu: phần lớn gần giống (cùng âm đầu, vần hoặc khác dấu)
const near=(w,pool,n)=>{const a=sylOf(w).map(parse);return uniq(pool).filter(x=>x!==w).map(x=>{let k=0;sylOf(x).map(parse).forEach(p=>a.forEach(q=>{if(p.v===q.v)k+=1;if(p.i&&p.i===q.i)k+=.7}));return [x,k+Math.random()*1.6]}).sort((p,q)=>q[1]-p[1]).slice(0,n).map(x=>x[0])};
const frame=(title,...c)=>show(h('div.game',{},h('div.dots'),title?h('div.gt',{},title):null,...c));
const dots=(n,i)=>{const d=document.querySelector('.dots');d?.replaceChildren(...Array.from({length:n},(_,j)=>h('b'+(j<i?'.on':''))))};
// 1–2: bóng bay / câu cá theo âm, vần
export function catchU(us,pool,fish){return new Promise(async res=>{
  const F=h('div.field'+(fish?'.water':''));let got=0,N=9,T,alive=true,uq=shuf(us),qi=0;const hd=h('button.ask');frame(null,hd,F);dots(N,0);
  const dis=shuf(uniq(pool.filter(x=>!us.includes(x)))).slice(0,7);if(!dis.length)dis.push('o','i');
  const ask=(first)=>{T=uq[qi++%uq.length];hd.replaceChildren(h('i',{},'🔊'),h('span.cv',{},T));hd.onclick=()=>seq([sayU(T)]);miu(...(first?[fish?SAY.fish:SAY.bubble]:[]),sayU(T))};ask(true);
  const ls=[];const lanes=fish?4:5;let ln=0;
  const spawn=()=>{if(!alive)return;const good=Math.random()<.48||!ls.some(o=>o.u===T);const u=good?T:pick([...dis,...us.filter(x=>x!==T)]);const o={u,x:0,y:0,s:.75+Math.random()*.35,ln:ln++%lanes,ph:Math.random()*6};
    o.e=h('button.'+(fish?'fish':'ball'),{style:`--c:${pick(fish?['#ff8a3d','#ffb62e','#ff6f91','#58b6e8']:['#e8433a','#ffb62e','#46b566','#ff7fab','#4b8fe0','#a878e0'])}`},h('span',{},u));
    o.e.onpointerdown=async()=>{if(o.k||!alive)return;if(o.u===T){o.k=1;fx('pop');o.e.classList.add('pop');setTimeout(()=>o.e.remove(),260);ls.splice(ls.indexOf(o),1);mark(T,1);got++;dots(N,got);if(got>=N){alive=false;await praise();res()}else if(got%2===0){kit('clap');ask()}else seq([sayU(T)])}
      else{o.e.classList.add('shake');setTimeout(()=>o.e.classList.remove('shake'),400);mark(T,0);fx('no');seq([sayU(o.u),250,SAY.bubble&&(fish?SAY.fish:SAY.bubble),sayU(T)])}};
    F.append(o.e);ls.push(o)};
  let last=performance.now(),acc=9;const loop=n=>{if(!alive||!F.isConnected)return;const dt=Math.min(.05,(n-last)/1000);last=n;acc+=dt;if(acc>1.05&&ls.length<8){acc=0;spawn()}
    const W=F.clientWidth,H=F.clientHeight;for(const o of [...ls]){o.x+=dt*o.s;const k=o.x/(fish?8.5:7.5);const lx=fish?-130+k*(W+230):(o.ln+.5)/lanes*W-60+Math.sin(o.x*1.5+o.ph)*18;const ly=fish?(o.ln+.3)/lanes*H+Math.sin(o.x*2+o.ph)*14:H-k*(H+170);o.e.style.transform=`translate(${lx}px,${ly}px)`;if(k>1){o.e.remove();ls.splice(ls.indexOf(o),1)}}
    requestAnimationFrame(loop)};requestAnimationFrame(loop);onLeave(()=>{alive=false})})}
// vòng hỏi chung
async function rounds(items,fn){for(let i=0;i<items.length;i++){dots(items.length,i);await fn(items[i],i)}dots(items.length,items.length)}
const alt=(w,pool,n)=>{const a=ALIAS[w]||w;return near(w,pool.filter(x=>x!==w&&(ALIAS[x]||x)!==a&&x!==ALIAS[w]),n)};
const choose=(els,good,after)=>new Promise(r=>{let lock=false,miss=0;good.ok=1;els.forEach(e=>e.onclick=async()=>{if(lock)return;if(e===good){lock=true;e.classList.add('good');await after?.(miss);await praise();r(miss)}else{lock=true;miss++;e.classList.add('wrong');await oops();lock=false}})});
export async function pickPic(ws,pool){await go(ws,async(w,i)=>{const o=shuf([w,...alt(w,pool,2)]);const els=o.map(x=>h('button.card',{},img(x)));frame(null,h('button.bigword',{onclick:()=>seq([w])},word(w)),h('div.row',{},...els));dotsX();if(!i)miu(SAY.pic);else bubble(SAY.pic);const m=await choose(els,els[o.indexOf(w)],()=>seq([w]));mk(w,!m)})}
export async function pickWord(ws,pool){await go(ws,async(w,i)=>{const o=shuf([w,...alt(w,pool,2)]);const els=o.map(x=>h('button.wcard',{},word(x)));frame(null,h('div.card.solo',{onclick:()=>seq([w])},img(w)),h('div.row',{},...els));dotsX();miu(...(i?[]:[SAY.word]));if(i)bubble(SAY.word);const m=await choose(els,els[o.indexOf(w)],()=>seq([w]));mk(w,!m)})}
export async function hear(sy,pool){await go(sy,async(w,i)=>{const o=shuf([w,...near(w,pool,3)]);const els=o.map(x=>h('button.wcard',{},syl(x)));frame(null,h('button.ear',{onclick:()=>seq([w])},'🔊'),h('div.row.wrap',{},...els));dotsX();miu(...(i?[]:[SAY.hear]),w).then(()=>{});if(i)bubble(SAY.hear);const m=await choose(els,els[o.indexOf(w)],()=>seq([w]));mk(w,!m)})}
let D=[0,0];const dotsX=()=>dots(...D);const go=async(items,fn)=>{for(let i=0;i<items.length;i++){D=[items.length,i];await fn(items[i],i)}};
const mk=(w,ok)=>sylOf(w).forEach(s=>{const p=parse(s);if(p.i)mark(p.i,ok);mark(p.v,ok)});
// ghép tiếng từ âm – vần – thanh
export async function buildG(ws,n){const us=units(n),ini=uniq(us.filter(u=>!/^[aăâeêioôơuưy]/.test(u))),va=uniq(us.filter(u=>/^[aăâeêioôơuưy]/.test(u)));
  await go(ws,async(w,i)=>{const s=w.includes(' ')?w.split(' ').at(-1):w;const p=parse(s);const need=[['i',p.i],['v',p.v],['t',p.t?TONES[p.t]:'']].filter(x=>x[1]);
    const tiles=shuf([...need,...shuf(ini.filter(x=>x!==p.i)).slice(0,1).map(x=>['i',x]),...shuf(va.filter(x=>x!==p.v)).slice(0,1).map(x=>['v',x]),...(p.t?[['t',pick(TONES.slice(1).filter(x=>x!==TONES[p.t]&&known(n).some(l=>l.t===x)))]]:[])].filter(x=>x[1]));
    const slots=need.map(([k])=>h('div.slot.'+k));const out=h('div.out');const box=h('div.tiles');
    frame(null,h('div.bl',{},h('div.card.mid',{onclick:()=>seq([s])},img(w)),h('div.slots',{},...slots.flatMap((x,j)=>j?[h('b.plus',{},'+'),x]:[x]),h('b.plus',{},'='),out)),box);dotsX();miu(...(i?[]:[SAY.build]),s);if(i)bubble(SAY.build);
    let pos=0,miss=0;await new Promise(r=>{tiles.forEach(([k,x])=>{const b=h('button.tile.'+k,{},k==='t'?tmark(x):x);b.onclick=async()=>{if(b.u||pos>=need.length)return;if(need[pos][0]===k&&need[pos][1]===x){b.u=1;b.classList.add('used');fx('pop');slots[pos].replaceChildren(k==='t'?tmark(x):x);slots[pos].classList.add('fill');pos++;const cur=build(p.i&&pos>0?p.i:'',(p.i?pos>1:pos>0)?p.v:'',pos===need.length?p.t:0);out.textContent=cur;
        if(pos===need.length){out.replaceChildren(syl(s));await seq([...spellSeq(s,j=>{})]);await praise();r()}else seq([k==='i'?say1(x):k==='v'?sayV(x):x])}
      else{miss++;b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);fx('no');kit('no')}};box.append(b)})});mk(s,miss<2)})}
const TP={'huyền':'M11 6 L27 19','sắc':'M27 6 L11 19','hỏi':'M13 8 Q14 3 20 3 Q27 4 25 10 Q23 14 19 15 L19 21','ngã':'M6 16 Q12 5 19 12 Q26 19 32 8','nặng':'M19 13 L19.1 13','ngang':'M10 12 L28 12'};
export const tmark=t=>h('span.tm',{html:`<svg viewBox="0 0 38 24"><path d="${TP[t]}" fill="none" stroke="currentColor" stroke-width="${t==='nặng'?9:5}" stroke-linecap="round" stroke-linejoin="round"/></svg>`});
// chọn dấu thanh
export async function toneG(ws,ts){await go(ws,async(w,i)=>{const parts=w.split(' ');const j=parts.findIndex(x=>parse(x).t);const p=parse(parts[j]);const base=build(p.i,p.v,0);const o=shuf(uniq([TONES[p.t],...shuf(ts).slice(0,3)])).slice(0,4);if(!o.includes(TONES[p.t]))o[0]=TONES[p.t];
  const t=h('span.tw',{},syl(base));const els=o.map(x=>h('button.tile.t',{},tmark(x),h('small',{},x)));frame(null,h('div.bl',{},h('div.card.mid',{onclick:()=>seq([w])},img(w)),h('div.bigword',{},...parts.flatMap((x,k)=>[k===j?t:syl(x),' ']))),h('div.tiles',{},...els));dotsX();miu(...(i?[]:[SAY.tonegame]),w);if(i)bubble(SAY.tonegame);
  await choose(els,els[o.indexOf(TONES[p.t])],()=>{t.replaceChildren(syl(parts[j]));return seq([...spellSeq(parts[j])])})})}
// nối từ – tranh
export async function match(all){all=uniq(all);for(let z=0;z<all.length;z+=4){const c=all.slice(z,z+4);if(c.length>2||!z)await match1(c,!z)}}
async function match1(ws,first){await new Promise(r=>{let a=null,left=ws.length;const mkb=(w,k)=>{const b=h('button.'+(k?'card':'wcard'),{},k?img(w):word(w));b.w=w;b.k=k;b.onclick=async()=>{if(b.d)return;if(!k)seq([w]);if(!a||a.k===k){a?.classList.remove('sel');a=b;b.classList.add('sel');fx('tap');return}
      const [x,y]=[a,b];a.classList.remove('sel');a=null;if((ALIAS[x.w]||x.w)===(ALIAS[y.w]||y.w)){x.d=y.d=1;[x,y].forEach(e=>e.classList.add('good','done'));fx('ok');mk(w,1);if(!--left){dots(1,1);await seq([w]);await praise();r()}else seq([w])}else{[x,y].forEach(e=>{e.classList.add('shake');setTimeout(()=>e.classList.remove('shake'),400)});fx('no');mk(w,0);kit('no')}};return b};
  frame(null,h('div.row.pics',{},...shuf(ws).map(w=>mkb(w,1))),h('div.row.wrap',{},...shuf(ws).map(w=>mkb(w,0))));first?miu(SAY.match):bubble(SAY.match)})}
// lật thẻ
export async function memory(ws){ws=uniq(ws).slice(0,6);await new Promise(r=>{let op=[],left=ws.length,lock=false;const cs=shuf(ws.flatMap(w=>[[w,0],[w,1]])).map(([w,k])=>{const b=h('button.flip',{},h('div.fi',{},h('div.fr',{},h('span',{},'🪷')),h('div.bk',{},k?img(w):word(w))));b.onclick=async()=>{if(lock||b.o)return;b.o=1;b.classList.add('open');fx('flip');op.push([b,w]);if(op.length===2){lock=true;const [x,y]=op;op=[];await seq([250,w]);if(x[1]===y[1]){[x[0],y[0]].forEach(e=>e.classList.add('good'));fx('ok');if(!--left){await praise();r()}}else{await seq([350]);[x[0],y[0]].forEach(e=>{e.o=0;e.classList.remove('open')})}lock=false}else seq([w])};return b});frame(null,h('div.mem'+(ws.length>4?'.m6':''),{},...cs));miu(SAY.memory)})}
// xếp câu
export async function order(s){const ws=s.replace(/[.!?]/g,'').split(/\s+/);const full=s;await new Promise(r=>{let i=0;const line=h('div.line');const ts=shuf(ws.map((w,j)=>[w,j])).map(([w])=>{const b=h('button.wcard.sm',{},w);b.onclick=async()=>{if(b.u)return;if(w===ws[i]){b.u=1;b.classList.add('used');fx('pop');line.append(h('span.kw',{},w));i++;if(i===ws.length){await seq([full]);await praise();r()}}else{fx('no');b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);seq([full])}};return b});
  frame(null,h('button.ear.sm',{onclick:()=>seq([full])},'🔊'),line,h('div.row.wrap',{},...ts));miu(SAY.order,full)})}
// chính tả c/k g/gh ng/ngh
export async function ruleG(n=83){const G3=[['c','k'],['g','gh'],['ng','ngh']];const W=wordsUpTo(Math.max(29,n)).filter(w=>G3.some(x=>x.includes(parse(sylOf(w)[0]).i)));
  const R=shuf(uniq([...draw(W.filter(w=>/^(k|gh|ngh)[eêi]/.test(parse(sylOf(w)[0]).b)),5),...draw(W,6)])).slice(0,9).map(w=>{const a=parse(sylOf(w)[0]).i,k=G3.findIndex(x=>x.includes(a));return [w,a,G3[k].find(x=>x!==a),k]});
  await go(R,async([w,a,b,k],i)=>{const o=shuf([a,b]);const blank=h('span.blank',{},'?');const els=o.map(x=>h('button.tile.i',{},x));frame(null,h('div.bl',{},h('div.card.mid',{onclick:()=>seq([w])},img(w)),h('div.bigword',{},blank,h('span.cv',{},w.slice(a.length)))),h('div.tiles',{},...els),h('div.hint',{},['c / k','g / gh','ng / ngh'][k]+': viết '+['k','gh','ngh'][k]+' khi đứng trước e, ê, i'));dotsX();miu(...(a.length>1||a==='k'?[RULES[k]]:[]),w);await choose(els,els[o.indexOf(a)],()=>{blank.replaceChildren(h('span.ci',{},a));return seq([w])})})}
// nghe tìm tranh có âm (bài 1)
export async function listenPic(l){const u=l.u[0];const els=l.w.map(([w])=>{const b=h('button.card.cap',{},img(w),h('div.capt',{},word(w)));return b});frame(h('button.ask',{onclick:()=>seq([sayU(u)])},h('i',{},'🔊'),h('span.cv',{},u)),h('div.row',{},...els));
  await new Promise(r=>{const seen=new Set();els.forEach((b,i)=>b.onclick=async()=>{seen.add(i);b.classList.add('good');await seq([l.w[i][0]]);if(seen.size===els.length&&!b.fin){b.fin=1;await praise();r()}});miu(SAY.nghe)})}
// ===== Trò chơi hoá =====
const prop=(k,cl='')=>img('x-'+k,'prop '+cl);
const wait=pause;
// Ấp trứng: gõ 3 lần, trứng nở ra chữ mới
export const egg=u=>new Promise(r=>{let k=0;const b=h('button.egg',{},prop('trung'));b.onclick=async()=>{if(k>=3)return;k++;fx('pop');b.classList.remove('wob');void b.offsetWidth;b.classList.add('wob');b.style.setProperty('--k',k);if(k===3){fx('star');b.replaceChildren(prop('trungvo'),h('span.born',{},u));kit('jump');await seq([sayU(u)]);await wait(500);r()}};
  frame(null,b,h('div.hint',{},'Gõ 3 lần vào quả trứng'));miu(SAY.egg)});
// Đập niêu: nghe tiếng, đập đúng niêu
export async function pots(sy,pool){sy=uniq(sy).slice(0,8);await go(sy,async(w,i)=>{const o=shuf([w,...near(w,pool,3)]);const els=o.map((x,j)=>h('button.pot',{style:`--d:${j*.35}s`},prop('nieu'),h('span',{},syl(x))));
  frame(null,h('div.beam',{},...els),h('button.ear.sm',{onclick:()=>seq([w])},'🔊'));dotsX();miu(...(i?[]:[SAY.pots]),w);if(i)bubble(SAY.pots);
  await new Promise(r=>{let lock=false,miss=0;els[o.indexOf(w)].ok=1;els.forEach((e,j)=>e.onclick=async()=>{if(lock)return;if(o[j]===w){lock=true;fx('pop');e.classList.add('brk');e.replaceChildren(prop('nieuvo'),h('span',{},syl(w)));mk(w,!miss);await seq([w]);await praise();r()}else{miss++;fx('no');e.classList.add('shake');setTimeout(()=>e.classList.remove('shake'),400);seq([o[j],250,w])}})})})}
// Kéo co với chuột: chọn đúng tranh thì phe Miu thắng dần
export async function tug(ws,pool){let pos=0;const q=shuf(uniq(ws));let i=0;const face=()=>h('img.tm1',{src:`img/miu/${({hocsinh:'c2',aodai:'c1',tuthan:'c3',tien:'c4'})[S.wear[0]]||'m'}-a.webp`});const team=h('div.rope',{},face(),h('i.rp'),h('i.flag',{},'🚩'),prop('chuot','tm2'));const box=h('div.row');const wd=h('button.bigword.sm');frame(null,h('div.arena',{},h('b.mid0'),team),wd,box);miu(SAY.tug);
  const set=()=>team.style.setProperty('--p',-pos);set();
  let rd=0;while(pos<4&&rd++<8&&team.isConnected){const w=q[i++%q.length];wd.replaceChildren(word(w));wd.onclick=()=>seq([w]);await new Promise(r=>{const o=shuf([w,...alt(w,pool,2)]);const els=o.map(x=>h('button.card.sm',{},img(x)));box.replaceChildren(...els);els[o.indexOf(w)].ok=1;els.forEach((e,j)=>e.onclick=async()=>{if(e.d)return;els.forEach(x=>x.d=1);if(o[j]===w){pos++;e.classList.add('good');fx('ok');kit('clap');mk(w,1)}else{q.push(w);team.classList.add('shake');setTimeout(()=>team.classList.remove('shake'),400);e.classList.add('wrong');els[o.indexOf(w)].classList.add('good');fx('no');mk(w,0)}set();await seq([w]);await wait(350);r()})})}
  fx('star');await seq([SAY.tugwin]);await praise()}
// Qua sông: nhảy đá theo đúng thứ tự tiếng trong câu
export async function river(s){const ws=s.replace(/[.,!?:]/g,'').split(/\s+/);const n=ws.length;await new Promise(r=>{let k=0;const R=h('div.river');const mi=h('img.hop',{src:`img/miu/${({hocsinh:'c2',aodai:'c1',tuthan:'c3',tien:'c4'})[S.wear[0]]||'m'}-a.webp`});
  const order=shuf(ws.map((_,j)=>j));const cols=Math.ceil(n/2);const pt=j=>{const q=order.indexOf(j),c=q%cols,row=q/cols|0;return [16+(c+.5+(row?.22:-.12))*(76/cols),row?74:40]};
  const go1=(x,y)=>{mi.style.left=x+'%';mi.style.top=y+'%';mi.classList.remove('jmp');void mi.offsetWidth;mi.classList.add('jmp')};
  const st=ws.map((w,j)=>{const [x,y]=pt(j);const b=h('button.stone',{style:`left:${x}%;top:${y}%;--w:${Math.min(17,82/cols)}`},prop('da'),h('span',{},w));b.onclick=async()=>{if(b.u)return;if(w===ws[k]){b.u=1;b.classList.add('ok');fx('pop');go1(x,y-9);k++;if(k===n){await seq([w.toLowerCase(),250]);go1(97,40);await seq([s]);await praise();r()}else seq([w.toLowerCase()])}else{fx('no');b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);seq([ws[k].toLowerCase()])}};return b});
  R.append(...st,mi);mi.style.left='5%';mi.style.top='56%';frame(null,h('button.ask.st',{onclick:()=>seq([s])},h('i',{},'🔊'),h('span',{},s)),R);miu(SAY.river,s)})}
// Rương báu cuối bài
export const chest=(open)=>new Promise(r=>{const b=h('button.chest',{},prop('ruong'));let d=0;b.onclick=async()=>{if(d)return;d=1;fx('star');b.replaceChildren(prop('ruongmo'));b.classList.add('op');open?.();await wait(1300);r()};frame(null,b,h('div.hint',{},'Chạm để mở rương'));kit('jump');miu(SAY.chest)});
