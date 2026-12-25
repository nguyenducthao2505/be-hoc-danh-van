// Tập viết: tô theo nét, đúng thứ tự nét, trên dòng kẻ ô li
import ST from './strokes.json';import {h,show,btn,miu,kit,praise,onLeave} from './ui.js';import {seq,fx} from './audio.js';import {SAY} from './say.js';import {sayU} from './games.js';
const ln=(...p)=>{const o=[];for(let i=0;i<p.length-1;i++)for(let k=0;k<=14;k++)o.push([p[i][0]+(p[i+1][0]-p[i][0])*k/14,p[i][1]+(p[i+1][1]-p[i][1])*k/14]);return o};
const arc=(cx,cy,rx,ry,a,b)=>Array.from({length:30},(_,i)=>{const t=(a+(b-a)*i/29)*Math.PI/180;return [cx+rx*Math.cos(t),cy+ry*Math.sin(t)]});
export const NETS={'nét ngang':[ln([0,-.24],[.6,-.24])],'nét sổ':[ln([.3,-.48],[.3,0])],'nét xiên trái':[ln([.5,-.48],[.1,0])],'nét xiên phải':[ln([.1,-.48],[.5,0])],
 'nét móc xuôi':[[...arc(.2,-.34,.14,.14,200,360),...ln([.34,-.34],[.34,0])]],'nét móc ngược':[[...ln([.15,-.48],[.15,-.14]),...arc(.29,-.14,.14,.14,180,40)]],'nét móc hai đầu':[[...arc(.16,-.34,.13,.14,200,360),...ln([.29,-.34],[.29,-.14]),...arc(.43,-.14,.14,.14,180,40)]],
 'nét cong hở phải':[arc(.3,-.24,.22,.24,-50,-310)],'nét cong hở trái':[arc(.25,-.24,.22,.24,-130,130)],'nét cong kín':[arc(.3,-.24,.21,.24,-60,-420)],
 'nét khuyết trên':[[...ln([0,-.05],[.2,-.35]),...arc(.22,-1.02,.11,.17,40,-180),...ln([.11,-1.02],[.11,0])].map(p=>p)],'nét khuyết dưới':[[...ln([.35,-.48],[.35,.5]),...arc(.24,.5,.11,.17,0,180),...ln([.13,.5],[.55,-.05])]]};
export const glyph=t=>{if(NETS[t])return {w:.6,s:NETS[t]};let x=0;const s=[];for(const c of t){const g=ST[c];g.s.forEach(q=>s.push(q.map(p=>[p[0]+x,p[1]])));x+=g.w}return {w:x,s}};
export function trace(t,{first,last,label}={}){return new Promise(res=>{
  const g=glyph(t);const cv=h('canvas.pad');let paused=false;const demoB=btn('mini','Viết mẫu',()=>demo(),'👀'),redo=btn('mini','Viết lại',()=>{si=0;pi=0;fin=false;ink=[];draw()},'↺');
  show(h('div.wr',{},h('div.wtop',{},h('div.ask',{onclick:()=>seq([label||sayU(t)])},h('i',{},'🔊'),h('span.cv',{},t)),demoB,redo),cv));
  const dpr=Math.min(2,devicePixelRatio||1);let W,H,S,ox,oy,si=0,pi=0,fin=false,ink=[],an=null,pulse=0,alive=true;
  const fit=()=>{const r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;S=Math.min(H/2.35,(W*.86)/Math.max(g.w,.7));ox=(W-g.w*S)/2;oy=H*.5+S*.28;draw()};
  const X=cv.getContext('2d');const P=p=>[ox+p[0]*S,oy+p[1]*S];
  const path=(s,a=0,b=1e9)=>{X.beginPath();s.forEach((p,i)=>{if(i<a||i>b)return;const q=P(p);i===a?X.moveTo(...q):X.lineTo(...q)});X.stroke()};
  function draw(dm){X.setTransform(dpr,0,0,dpr,0,0);X.clearRect(0,0,W,H);const u=S*.475/2; // 1 ô li = nửa thân chữ
    X.lineWidth=1;for(let i=-3;i<=8;i++){const y=oy-i*u*.96;if(y<4||y>H-4)continue;const m=i===0;X.strokeStyle=m?'#e0705f':i%2?'#dfe9f7':'#a9c6ea';X.lineWidth=m?2:1.2;X.beginPath();X.moveTo(8,y);X.lineTo(W-8,y);X.stroke()}
    X.strokeStyle='#e6eef9';X.lineWidth=1;for(let x=(W/2)%(u*2);x<W;x+=u*2){X.beginPath();X.moveTo(x,6);X.lineTo(x,H-6);X.stroke()}
    X.lineCap=X.lineJoin='round';X.lineWidth=S*.092;X.strokeStyle='#d9d3e6';g.s.forEach(s=>path(s));X.lineWidth=S*.012;X.setLineDash([S*.03,S*.035]);X.strokeStyle='#8d84a8';g.s.forEach(s=>path(s));X.setLineDash([]);
    X.lineWidth=S*.082;if(dm){X.strokeStyle='#3f7bd6';g.s.forEach((s,i)=>{if(i<dm[0])path(s);else if(i===dm[0])path(s,0,dm[1])});const q=P(g.s[dm[0]]?.[Math.min(dm[1],g.s[dm[0]].length-1)]||[0,0]);X.font=`${S*.3}px serif`;X.fillText('✏️',q[0]-S*.02,q[1]+S*.02);return}
    X.strokeStyle='#e8433a';g.s.forEach((s,i)=>{if(i<si)path(s);else if(i===si&&pi>0)path(s,0,pi)});
    if(!fin&&g.s[si]){const s=g.s[si],q=P(s[pi]);const r=S*.065*(1+.18*Math.sin(pulse));X.fillStyle='#2fa84f';X.strokeStyle='#fff';X.lineWidth=3;X.beginPath();X.arc(...q,r,0,7);X.fill();X.stroke();
      const n=P(s[Math.min(s.length-1,pi+5)]),a=Math.atan2(n[1]-q[1],n[0]-q[0]);if(s.length>4){X.save();X.translate(q[0]+Math.cos(a)*r*2.3,q[1]+Math.sin(a)*r*2.3);X.rotate(a);X.fillStyle='#2fa84f';X.beginPath();X.moveTo(r,0);X.lineTo(-r*.5,-r*.75);X.lineTo(-r*.5,r*.75);X.fill();X.restore()}
      if(!pi){X.fillStyle='#fff';X.font=`700 ${r*1.3}px Andika`;X.textAlign='center';X.textBaseline='middle';X.fillText(si+1,...q);X.textAlign='start';X.textBaseline='alphabetic'}}}
  const loop=()=>{if(!alive||!cv.isConnected)return;pulse+=.12;if(!an)draw();requestAnimationFrame(loop)};
  let dg=0;async function demo(){const my=++dg;an=1;for(let i=0;i<g.s.length&&alive&&my===dg;i++){for(let k=0;k<g.s[i].length&&alive&&my===dg;k+=1){draw([i,k]);await new Promise(r=>setTimeout(r,window.FAST?0:g.s[i].length<6?60:17))}await new Promise(r=>setTimeout(r,window.FAST?0:180))}if(my===dg){an=null;draw()}}
  let down=false;const mv=e=>{if(!down||an||fin)return;const r=cv.getBoundingClientRect();const x=(e.clientX-r.left-ox)/S,y=(e.clientY-r.top-oy)/S;let s=g.s[si];const tol=.115;
    for(let st=0;st<14;st++){let b=-1;for(let k=pi;k<=Math.min(s.length-1,pi+9);k++)if(Math.hypot(s[k][0]-x,s[k][1]-y)<tol)b=k;if(b<=pi&&!(pi===s.length-1||b===s.length-1))break;pi=Math.max(pi,b);if(pi>=s.length-1){if(b<0)break;fx('pop');si++;pi=0;down=s.length<6?down:false;if(si>=g.s.length){fin=true;draw();done()}return}}
  };
  cv.onpointerdown=e=>{down=true;if(an){dg++;an=null}try{cv.setPointerCapture(e.pointerId)}catch(x){}mv(e)};cv.onpointermove=e=>{(e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]).forEach(mv)};cv.onpointerup=cv.onpointercancel=()=>down=false;
  async function done(){fx('star');kit('clap');await seq([label||sayU(t)]);if(last)await seq([SAY.writeok]);alive=false;res()}
  window.TRACE={auto:()=>{const s=g.s;si=s.length;fin=true;draw();done()},g,pt:p=>{const r=cv.getBoundingClientRect(),q=P(p);return [r.left+q[0],r.top+q[1]]},st:()=>[si,pi,fin]};
  const ro=new ResizeObserver(fit);ro.observe(cv);onLeave(()=>{alive=false;ro.disconnect()});fit();loop();miu(first?SAY.write:SAY.next,label||sayU(t));setTimeout(demo,window.FAST?0:700)})}
