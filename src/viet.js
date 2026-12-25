// Bộ phân tích âm tiết tiếng Việt: âm đầu + vần + thanh, và cách đánh vần
const T={'ngang':0,'huyền':1,'sắc':2,'hỏi':3,'ngã':4,'nặng':5};
export const TONES=['ngang','huyền','sắc','hỏi','ngã','nặng'];
const V={a:'aàáảãạ','ă':'ăằắẳẵặ','â':'âầấẩẫậ',e:'eèéẻẽẹ','ê':'êềếểễệ',i:'iìíỉĩị',o:'oòóỏõọ','ô':'ôồốổỗộ','ơ':'ơờớởỡợ',u:'uùúủũụ','ư':'ưừứửữự',y:'yỳýỷỹỵ'};
const R={};for(const b in V)[...V[b]].forEach((c,i)=>R[c]=[b,i]);
export const INIT=['ngh','ng','nh','ch','gh','gi','kh','ph','qu','th','tr','b','c','d','đ','g','h','k','l','m','n','p','r','s','t','v','x'];
export function parse(s){
  s=s.normalize('NFC').toLowerCase();let tone=0,b='';
  for(const c of s){const r=R[c];if(r){b+=r[0];if(r[1])tone=r[1]}else b+=c}
  let i=INIT.find(x=>b.startsWith(x)&&b.length>x.length)||'';
  let v=b.slice(i.length);
  if(b==='gi'){i='gi';v='i'}                       // gì
  else if(i==='gi'&&/^(ê[ncmptu]|êng)/.test(v)){v='i'+v} // giếng -> gi + iêng
  return {i,v,t:tone,b};
}
export function addTone(v,t){ // đặt dấu theo quy tắc sách giáo khoa (hoà, khoẻ, thuỷ)
  if(!t)return v;const a=[...v];const vs=a.map((c,i)=>V[c]?i:-1).filter(i=>i>=0);let k;
  const m=a.findIndex(c=>c==='ê'||c==='ơ')>=0?a.findIndex(c=>c==='ê'||c==='ơ'):a.findIndex(c=>'ăâô'.includes(c));
  if(m>=0)k=m;else if(vs.length===1)k=vs[0];
  else{const last=vs[vs.length-1];const closed=last<a.length-1;
    if(closed)k=last;else if(vs.length===3)k=vs[1];
    else if(/^(oa|oe|uy)$/.test(v))k=vs[1];else k=vs[0];}
  a[k]=V[a[k]][t];return a.join('');
}
export function build(i,v,t){
  if(i==='gi'&&v[0]==='i')return 'g'+addTone(v,t);
  return i+addTone(v,t);
}
const SI={b:'bờ',c:'cờ',k:'ca',ch:'chờ',d:'dờ','đ':'đờ',g:'gờ',gh:'gờ',gi:'di',h:'hờ',kh:'khờ',l:'lờ',m:'mờ',n:'nờ',nh:'nhờ',ng:'ngờ',ngh:'ngờ',p:'pờ',ph:'phờ',qu:'quờ',r:'rờ',s:'sờ',t:'tờ',th:'thờ',tr:'trờ',v:'vờ',x:'xờ'};
const NUC=['iê','ya','yê','uô','ươ','ia','ua','ưa'];
const SV={'ă':'á','â':'ớ','iê':'ia','yê':'ia','ya':'ia','uyê':'uya','oă':'oá','uâ':'uớ','uô':'ua','ươ':'ưa',y:'i'};
export const say1=u=>SI[u]||SV[u]||u;
export const isStop=v=>/(c|ch|p|t)$/.test(v);
export const sayV=v=>v.length===1?say1(v):(isStop(v)?addTone(v,2):v); // vần khép đọc thanh sắc
export function splitV(v){ // tách vần -> [chữ, tiếng đọc]
  if(v.length===1||NUC.includes(v)&&!/ê|ô|ơ/.test(v))return null;
  const out=[];let r=v;
  if(/^[ou][aăeâêyơ]/.test(r)&&!/^ua$/.test(r)&&r[0]!=='ư'){ if(!(r.startsWith('uô')))
    {out.push([r[0],r[0]]);r=r.slice(1)}}
  if(r==='ya'){out.push(['ya','ia']);return out}
  const n=NUC.find(x=>r.startsWith(x)&&r.length>x.length);
  if(n){out.push([n,say1(n)]);r=r.slice(n.length)}else{out.push([r[0],say1(r[0])]);r=r.slice(1)}
  if(r)out.push([r,V[r]?say1(r):SI[r]||r]);
  return out;
}
// các bước đánh vần 1 tiếng: [{x:chữ hiện, s:tiếng đọc, k:loại, g:nhóm}]
// g0 = đánh vần vần (a – nờ – an), g1 = đánh vần tiếng (bờ – an – ban – huyền – bàn), g2 = đọc trơn (bàn)
export function spell(w){
  const p=parse(w),o=[];w=w.toLowerCase();
  const whole0=build(p.i,p.v,0),stop=isStop(p.v),sp=splitV(p.v);
  if(sp){sp.forEach(q=>o.push({x:q[0],s:q[1],k:'p',g:0}));o.push({x:p.v,s:sayV(p.v),k:'v',g:0})}
  if(p.i){o.push({x:p.i,s:say1(p.i),k:'i',g:1});o.push({x:p.v,s:sayV(p.v),k:'v',g:1});
    o.push({x:whole0,s:stop?build(p.i,p.v,2):whole0,k:'b',g:1})}
  else if(!sp)o.push({x:p.v,s:sayV(p.v),k:'v',g:1});
  if(p.t){o.push({x:TONES[p.t],s:TONES[p.t],k:'t',t:p.t,g:1});o.push({x:w,s:w,k:'b',g:1})}
  if(o.length>1)o.push({x:w,s:w,k:'w',g:2});else o[0].k='w';
  return o;
}
export function spellV(v){const sp=splitV(v);const o=(sp||[]).map(q=>({x:q[0],s:q[1],k:'v'}));o.push({x:v,s:sayV(v),k:'w'});return o}
export const VB=V;
const TX={'ă':'aw','â':'aa','ê':'ee','ô':'oo','ơ':'ow','ư':'uw','đ':'dd'};
export const key=w=>[...w.toLowerCase().normalize('NFC')].map(c=>{if(c===' ')return '-';const r=R[c];if(!r)return TX[c]||c;return (TX[r[0]]||r[0])+['','f','s','r','x','j'][r[1]]}).join('');
export const syl=s=>s.split(/[^\p{L}]+/u).filter(Boolean);
export function fnv(s){let h=0x811c9dc5;for(const b of new TextEncoder().encode(s)){h^=b;h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')}
