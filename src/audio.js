import {fnv} from './viet.js';
let ctx,an,tok=0,TM={};const C=new Map(),buf=new Uint8Array(256);
export const A={miss:new Set(),kit:null,rate:1,mute:false,nav:0};
export function unlock(){if(!ctx){ctx=new (window.AudioContext||webkitAudioContext)();an=ctx.createAnalyser();an.fftSize=256;an.smoothingTimeConstant=.4;an.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume()}
export const initTimes=()=>fetch('vo/times.json').then(r=>r.json()).then(j=>TM=j).catch(()=>{});
async function load(s){const h=fnv(s);if(C.has(h))return C.get(h);try{const r=await fetch(`vo/${h}.mp3`);if(!r.ok)throw 0;const b=await ctx.decodeAudioData(await r.arrayBuffer());C.set(h,b);if(C.size>120)C.delete(C.keys().next().value);return b}catch(e){A.miss.add(s);return null}}
const live=new Set();let rec=null; // mọi nguồn tiếng đang phát; chỉ cho phép một nguồn tại một thời điểm
function hush(){for(const [q,g] of live){try{g.gain.cancelScheduledValues(0);g.gain.setValueAtTime(g.gain.value,ctx.currentTime);g.gain.linearRampToValueAtTime(0,ctx.currentTime+.025);q.stop(ctx.currentTime+.03)}catch(e){}}live.clear();if(rec){rec.pause();rec=null}if(A.kit)A.kit.amp=0}
export function stop(){tok++;hush()}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// timings của câu: mảng [bắt đầu, dài, số tiếng] -> trải ra từng tiếng
export function times(s,dur){const n=s.split(/\s+/).length,t=TM[fnv(s)];const o=[];if(t)for(const [a,d,w] of t){for(let i=0;i<w;i++)o.push([(a+d*i/w)/1000,(a+d*(i+1)/w)/1000])}if(o.length!==n){o.length=0;const c=s.split(/\s+/).map(w=>w.length+1.5),T=c.reduce((x,y)=>x+y);let a=0;c.forEach(k=>{o.push([a/T*dur,(a+k)/T*dur]);a+=k})}return o}
export async function play(s,{on,rate}={}){unlock();const my=tok;const b=await load(s);if(my!==tok)return false;
  const words=s.split(/\s+/);const R=(rate||1)*A.rate;
  if(!b){const n=words.length*(window.FAST?5:260);if(A.kit)A.kit.viseme(words[0]);await wait(n);return my===tok}
  return new Promise(res=>{const q=ctx.createBufferSource();q.buffer=b;q.playbackRate.value=R;const gn=ctx.createGain();q.connect(gn).connect(an);hush();const me=[q,gn];live.add(me);A.max=Math.max(A.max||0,live.size);const t0=ctx.currentTime,tm=times(s,b.duration);let li=-1,fin=false;
    const end=()=>{if(fin)return;fin=true;live.delete(me);if(A.kit&&!live.size)A.kit.amp=0;on?.(-1);res(my===tok)};
    const f=()=>{if(fin)return;if(!live.has(me))return end();const t=(ctx.currentTime-t0)*R;an.getByteTimeDomainData(buf);let m=0;for(const v of buf)m=Math.max(m,Math.abs(v-128));if(A.kit)A.kit.amp=m/128;
      let i=tm.findIndex(x=>t<x[1]);if(i<0)i=words.length-1;if(i!==li&&t>=tm[i][0]-.04){li=i;A.kit?.viseme(words[i]);on?.(i)}
      if(t>b.duration+.3)end();else requestAnimationFrame(f)};
    q.onended=end;q.start();f()})}
const never=()=>new Promise(()=>{});
// rời màn hình (A.nav đổi) thì mọi chuỗi đang chờ dừng hẳn, không vẽ đè lên màn mới
export const pause=async ms=>{const n=A.nav;await wait(window.FAST?1:ms);if(n!==A.nav)return never()};
export async function seq(list,gap=160){const n=A.nav;stop();const my=tok;for(const x of list){const [s,o]=Array.isArray(x)?x:[x];if(typeof s==='function')s();else if(typeof s==='number')await wait(window.FAST?1:s);else{await play(s,o);if(my===tok)await wait(window.FAST?1:gap)}if(n!==A.nav)return never();if(my!==tok)return false}return true}
export const pick=a=>a[Math.random()*a.length|0];
// hiệu ứng tự tổng hợp
export function fx(k){if(A.mute)return;unlock();const T=ctx.currentTime;const n={ok:[[660,0,.12],[880,.1,.12],[1320,.2,.25]],no:[[240,0,.16],[190,.13,.22]],pop:[[900,0,.06]],tap:[[620,0,.05]],star:[[784,0,.12],[988,.1,.12],[1175,.2,.12],[1568,.3,.4]],flip:[[420,0,.05],[520,.05,.05]]}[k];n.forEach(([f,d,l])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=k==='no'?'triangle':'sine';o.frequency.value=f;if(k==='pop')o.frequency.exponentialRampToValueAtTime(300,T+d+l);g.gain.setValueAtTime(0,T+d);g.gain.linearRampToValueAtTime(.16,T+d+.01);g.gain.exponentialRampToValueAtTime(.001,T+d+l);o.connect(g).connect(ctx.destination);o.start(T+d);o.stop(T+d+l+.02)})}
// thu giọng bé rồi phát lại (không lưu, không gửi đi)
let mr,chunks,st;
export async function recStart(){stop();st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});chunks=[];mr=new MediaRecorder(st);mr.ondataavailable=e=>chunks.push(e.data);mr.start()}
export const recStop=()=>new Promise(r=>{if(!mr)return r(null);mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());r(URL.createObjectURL(new Blob(chunks,{type:mr.mimeType})));mr=null};mr.stop()});
export const playUrl=u=>new Promise(r=>{stop();const a=rec=new Audio(u);a.onended=a.onerror=a.onpause=r;a.play().catch(r)});
