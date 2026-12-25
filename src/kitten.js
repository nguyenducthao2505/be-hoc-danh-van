// Mèo Miu 3D (three.js): lông tơ nhiều lớp, khẩu hình theo âm, cử chỉ, trang phục
import * as T from 'three';
const G='#ffb43c',C='#fff4de',P='#ff8fb3';
const rnd=(a,b)=>a+Math.random()*(b-a);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
function noise(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);
 for(let i=0;i<2600;i++){const px=Math.random()*256,py=Math.random()*256,r=rnd(2,3.6),v=rnd(90,255)|0;const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgb(${v},${v},${v})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
// Kiểu truyện tranh: tô mảng 3 bậc + viền mực (vỏ lật ngược mặt)
const INK=new T.ShaderMaterial({side:T.BackSide,uniforms:{w:{value:.0042}},vertexShader:'uniform float w;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vec2 d=normalize((projectionMatrix*vec4(n,0.)).xy+1e-5);p.xy+=d*w*p.w*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*1.6;gl_Position=p;}',fragmentShader:'void main(){gl_FragColor=vec4(.17,.09,.06,1.);}'});
let RAMP;const ramp=()=>{if(!RAMP){RAMP=new T.DataTexture(new Uint8Array([150,205,255,255]),4,1,T.RedFormat);RAMP.minFilter=RAMP.magFilter=T.NearestFilter;RAMP.needsUpdate=true}return RAMP};
const ink=m=>{const g=new T.Group();g.add(m,new T.Mesh(m.geometry,INK));return g};
const fur=(geo,mat)=>ink(new T.Mesh(geo,mat));
export const OUT=[ // tủ đồ: [mã, tên, giá sao]
 ['no-hong','Nơ hồng',0],['no-xanh','Nơ xanh',15],['kinh','Kính tròn',30],['khan','Khăn quàng',50],['vay-tim','Váy tím',70],['canh','Cánh tiên',100],['vong','Vòng ngọc',130],['vay-sao','Váy cầu vồng',170],['balo','Ba lô đi học',220]];
export class Kitten{
 constructor(canvas){
  this.r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});this.cv=canvas;this.r.setPixelRatio(Math.min(devicePixelRatio||1,1.75));this.r.outputColorSpace=T.SRGBColorSpace;this.r.toneMapping=T.NoToneMapping;
  this.sc=new T.Scene();this.cam=new T.PerspectiveCamera(26,1,.1,50);this.cam.position.set(0,1.75,9.4);this.cam.lookAt(0,1.42,0);
  this.sc.add(new T.HemisphereLight('#ffffff','#ffe9d8',1.35));const k=new T.DirectionalLight('#fff6e8',1.9);k.position.set(3,5,6);this.sc.add(k);const r=new T.DirectionalLight('#c9d8ff',.5);r.position.set(-4,4,-4);this.sc.add(r);
  this.root=new T.Group();this.sc.add(this.root);this.t=0;this.act=null;this.mo={w:.5,h:0,r:0};this.mt={w:.5,h:0,r:0};this.amp=0;this.vis='';this.look=[0,0];this.rotY=0;this.parts={};
  this.build();this.last=performance.now();this.on=true;
  const loop=n=>{this.raf=requestAnimationFrame(loop);const dt=Math.min(.05,(n-this.last)/1000);this.last=n;if(this.on&&!document.hidden)this.step(dt)};if(!window.NO3DLOOP)loop(this.last);
  let dx=null;canvas.addEventListener('pointerdown',e=>{dx=[e.clientX,this.rotY,0]});
  addEventListener('pointermove',e=>{if(dx){this.rotY=dx[1]+(e.clientX-dx[0])*.012;dx[2]+=1}});
  addEventListener('pointerup',()=>{if(dx){if(Math.abs(this.rotY-dx[1])<.08){this.rotY=0;this.onTap?.()}else setTimeout(()=>this.rotY=0,1600);dx=null}});
 }
 m(c,o={}){const {roughness,...q}=o;return new T.MeshToonMaterial({color:c,gradientMap:ramp(),...q})}
 build(){
  const R=this.root,S=(r,x=1,y=1,z=1,s=40)=>{const g=new T.SphereGeometry(r,s,s*.75|0);g.scale(x,y,z);g.computeVertexNormals();return g};
  // thân
  const body=this.body=new T.Group();R.add(body);
  const tb=cv(512,256,(x,w,h)=>{x.fillStyle=G;x.fillRect(0,0,w,h);const g=x.createRadialGradient(w*.25,h*.55,10,w*.25,h*.55,90);g.addColorStop(0,C);g.addColorStop(.75,C);g.addColorStop(1,'rgba(255,243,220,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
  const bm=fur(S(.62,1,1.12,.92),this.m('#fff',{map:tb}),.05,7);bm.position.y=.78;body.add(bm);
  // váy
  this.dress=new T.Group();body.add(this.dress);this.setDress(P);
  // chân
  this.legs=[-1,1].map(s=>{const g=new T.Group();g.position.set(.27*s,.36,.08);const l=fur(new T.CapsuleGeometry(.17,.16,8,20),this.m(G),.035,5,4);l.position.y=-.1;const f=fur(S(.2,1,.72,1.3,28),this.m(C),.03,5,4);f.position.set(0,-.24,.1);g.add(l,f);R.add(g);return g});
  // tay
  this.arms=[-1,1].map(s=>{const g=new T.Group();g.position.set(.56*s,1.14,.12);const a=fur(new T.CapsuleGeometry(.125,.44,8,20),this.m(G),.035,5,4);a.position.y=-.27;const h=fur(S(.165,1,1,1,28),this.m(C),.03,5,4);h.position.y=-.58;g.add(a,h);body.add(g);g.s=s;return g});
  // đuôi
  this.tail=[];let par=new T.Group();par.position.set(.1,.5,-.5);body.add(par);for(let i=0;i<9;i++){const s=fur(S(.13-.004*i,1,1.15,1,20),this.m(i>6?C:G),.035,4,3);const g=new T.Group();g.position.set(0,i?.15:0,i?-.03:0);g.add(s);par.add(g);this.tail.push(g);par=g}
  // đầu
  const H=this.head=new T.Group();H.position.y=1.72;body.add(H);
  const th=cv(1024,512,(x,w,h)=>{x.fillStyle=G;x.fillRect(0,0,w,h);const cx=w*.25; // mặt ở u=.25
   x.strokeStyle='#de8a2c';x.lineCap='round';x.lineWidth=17;[[-46,60,-34,140],[0,45,0,150],[46,60,34,140]].forEach(a=>{x.beginPath();x.moveTo(cx+a[0],a[1]);x.lineTo(cx+a[2],a[3]);x.stroke()});
   x.lineWidth=14;[-1,1].forEach(s=>[250,292].forEach((y,i)=>{x.beginPath();x.moveTo(cx+s*225,y);x.lineTo(cx+s*(165+i*6),y+8);x.stroke()}));
   const g=x.createRadialGradient(cx,h*.67,20,cx,h*.67,120);g.addColorStop(0,C);g.addColorStop(.7,C);g.addColorStop(1,'rgba(255,243,220,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
  const hd=fur(S(.86,1.1,.95,.95,56),this.m('#fff',{map:th}),.055,9,9);H.add(hd);
  // tai
  this.ears=[-1,1].map(s=>{const g=new T.Group();g.position.set(.56*s,.6,.02);g.rotation.z=-.42*s;const sh=new T.LatheGeometry([[0,.56],[.05,.54],[.13,.42],[.24,.2],[.31,0],[.3,-.12]].reverse().map(p=>new T.Vector2(...p)),28);sh.scale(1,1,.6);sh.computeVertexNormals();const a=fur(sh,this.m(G),.035,5,4);const i=new T.Mesh(sh.clone().scale(.66,.72,.6),this.m('#ffb3c1'));i.position.set(0,.02,.105);g.add(a,i);H.add(g);g.s=s;return g});
  // mắt
  const irT=cv(256,256,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,256,256);let g=x.createRadialGradient(128,150,20,128,128,112);g.addColorStop(0,'#8ad14f');g.addColorStop(.6,'#3f9b3a');g.addColorStop(1,'#1d5a2a');x.fillStyle=g;x.beginPath();x.arc(128,128,112,0,7);x.fill();x.fillStyle='#10131c';x.beginPath();x.ellipse(128,128,58,70,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(92,84,27,0,7);x.fill();x.beginPath();x.arc(164,166,12,0,7);x.fill()});
  this.eyes=[-1,1].map(s=>{const g=new T.Group();g.position.set(.33*s,.05,.735);g.rotation.set(-.03,.36*s,0);const w=ink(new T.Mesh(S(.2,.95,1.12,.42,32),new T.MeshBasicMaterial({color:'#fff'})));const d=new T.RingGeometry(0.0001,.186,40,10);const pv=d.attributes.position;for(let i=0;i<pv.count;i++){const r2=pv.getX(i)**2+pv.getY(i)**2;pv.setZ(i,.093-r2*1.1)}d.computeVertexNormals();const ir=new T.Mesh(d,new T.MeshBasicMaterial({map:irT,transparent:true}));ir.scale.set(.96,1.1,1);const lid=new T.Mesh(S(.215,.98,1.12,.5,28),this.m(G));lid.scale.y=.01;lid.position.y=.2;lid.visible=false;g.add(w,ir,lid);H.add(g);g.ir=ir;g.lid=lid;return g});
  // má, mũi, mõm
  [-1,1].forEach(s=>{const b=new T.Mesh(new T.CircleGeometry(.12,28),new T.MeshBasicMaterial({color:'#ff9aa8',transparent:true,opacity:.55,depthWrite:false}));b.position.set(.56*s,-.23,.745);b.rotation.y=.66*s;H.add(b);
   const mz=fur(S(.17,1.05,.82,.7,28),this.m(C),.025,5,4);mz.position.set(.115*s,-.25,.79);H.add(mz);
   for(let i=-1;i<2;i++){const w=new T.Mesh(new T.CylinderGeometry(.007,.003,.55,6),new T.MeshBasicMaterial({color:'#3a2116'}));w.position.set(.5*s,-.22-i*.07,.8);w.rotation.z=1.57+i*.14*s;w.rotation.y=.35*s;H.add(w)}});
  const no=new T.Mesh(S(.07,1.25,.85,.8,24),this.m('#ff7d93',{roughness:.3}));no.position.set(0,-.155,.925);H.add(no);
  // miệng: lòng miệng + lưỡi + răng + môi
  const mt=this.mouth=new T.Group();mt.position.set(0,-.375,.885);mt.rotation.x=.22;H.add(mt);
  this.lip=new T.Mesh(new T.CircleGeometry(.155,40),new T.MeshBasicMaterial({color:'#c9506a'}));this.hole=new T.Mesh(new T.CircleGeometry(.135,40),new T.MeshBasicMaterial({color:'#6d1430'}));this.hole.position.z=.004;
  this.tongue=new T.Mesh(new T.CircleGeometry(.09,28),new T.MeshBasicMaterial({color:'#ff7f95'}));this.tongue.position.z=.008;this.teeth=new T.Mesh(new T.PlaneGeometry(.17,.035),new T.MeshBasicMaterial({color:'#fff'}));this.teeth.position.z=.009;
  mt.add(this.lip,this.hole,this.tongue,this.teeth);
  const sm=new T.TorusGeometry(.085,.014,8,20,Math.PI);this.smile=[-1,1].map(s=>{const a=new T.Mesh(sm,new T.MeshBasicMaterial({color:'#4a2015'}));a.rotation.z=Math.PI;a.position.set(.083*s,.075,.05);mt.add(a);return a});
  this.sets={};this.dressUp(['no-hong']);
 }
 setDress(c,rain){this.dress.clear();const pr=[[.4,1.4],[.53,1.32],[.62,1.16],[.68,.95],[.8,.72],[.98,.5],[1.0,.46]].reverse().map(p=>new T.Vector2(...p));const g=new T.LatheGeometry(pr,60);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),a=Math.atan2(z,x),k=Math.max(0,(1-y)/.55);const f=1+.055*k*Math.sin(a*14);p.setXYZ(i,x*f,y,z*f*.95)}g.computeVertexNormals();
  const map=cv(512,256,(x,w,h)=>{if(rain){const gr=x.createLinearGradient(0,0,0,h);['#ff8fb3','#ffc36b','#fff08a','#9be8a0','#8fc9ff','#c9a2ff'].forEach((q,i)=>gr.addColorStop(i/5,q));x.fillStyle=gr}else x.fillStyle=c;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<14;i++)for(let j=0;j<5;j++){x.beginPath();x.arc(i*37+(j%2)*18+9,j*50+30,5,0,7);x.fill()}x.fillStyle='#fff';x.fillRect(0,h-16,w,16);x.fillRect(0,0,w,12)});
  this.dress.add(ink(new T.Mesh(g,this.m('#fff',{map,side:T.DoubleSide}))))}
 bow(c){const g=new T.Group(),m=this.m(c,{roughness:.5});[-1,1].forEach(s=>{const b=new T.Mesh(new T.SphereGeometry(.17,24,18),m);b.scale.set(1.15,.85,.5);b.position.x=.17*s;b.rotation.z=.35*s;const o=ink(b);g.add(o);o.children[1].position.copy(b.position);o.children[1].scale.copy(b.scale);o.children[1].rotation.copy(b.rotation)});g.add(ink(new T.Mesh(new T.SphereGeometry(.085,20,16),m)));return g}
 dressUp(list){this.wear=list;Object.values(this.sets).forEach(o=>o.parent?.remove(o));this.sets={};const add=(k,o,p)=>{this.sets[k]=o;p.add(o)};const has=k=>list.includes(k);
  if(has('no-hong')||has('no-xanh')){const b=this.bow(has('no-xanh')?'#5db7ff':'#ff5f93');b.position.set(.5,.82,.4);b.rotation.set(-.3,.2,-.35);add('no',b,this.head)}
  if(has('kinh')){const g=new T.Group(),m=this.m('#7a4bd6',{roughness:.3});[-1,1].forEach(s=>{const t=new T.Mesh(new T.TorusGeometry(.265,.026,12,40),m);t.position.set(.34*s,.04,.94);t.rotation.y=.25*s;g.add(t)});const b=new T.Mesh(new T.CylinderGeometry(.02,.02,.17),m);b.rotation.z=1.57;b.position.set(0,.06,.98);g.add(b);add('kinh',g,this.head)}
  if(has('khan')){const g=new T.Group(),m=this.m('#e8483f');const t=new T.Mesh(new T.TorusGeometry(.42,.11,14,40),m);t.rotation.x=1.57;t.scale.z=.9;g.add(t);const e=new T.Mesh(new T.CapsuleGeometry(.09,.35,6,14),m);e.position.set(.2,-.26,.46);e.rotation.z=.12;g.add(e);g.position.y=1.3;t.scale.multiplyScalar(1.28);e.position.z=.62;add('khan',g,this.body)}
  if(has('vong')){const g=new T.Group();for(let i=0;i<16;i++){const a=i/16*6.283;const b=new T.Mesh(new T.SphereGeometry(.055,16,12),this.m(i%2?'#fff':'#ffd1e6',{roughness:.15}));b.position.set(Math.cos(a)*.56,-Math.max(0,Math.sin(a))*.12,Math.sin(a)*.58);g.add(b)}g.position.y=1.24;add('vong',g,this.body)}
  if(has('canh')){const g=new T.Group();[-1,1].forEach(s=>[[.95,.35,.62],[.75,-.3,.42]].forEach(([x,y,r])=>{const w=new T.Mesh(new T.SphereGeometry(r,28,20),new T.MeshToonMaterial({gradientMap:ramp(),color:'#cfe9ff',transparent:true,opacity:.7,emissive:'#8fb8ff',emissiveIntensity:.25,depthWrite:false}));w.scale.set(1,.72,.06);w.position.set(x*s,y,0);w.rotation.z=.5*s*(y>0?1:-1);g.add(w)}));g.position.set(0,1.1,-.62);add('canh',g,this.body)}
  if(has('balo')){const g=new T.Group(),m=this.m('#3f8cff');const b=new T.Mesh(new T.CapsuleGeometry(.36,.3,8,24),m);b.scale.z=.6;b.position.set(0,.95,-.68);g.add(b);[-1,1].forEach(s=>{const t=new T.Mesh(new T.TorusGeometry(.32,.045,8,24,2.6),m);t.position.set(.3*s,1,.12);t.rotation.set(0,1.57,.2);g.add(t)});add('balo',g,this.body)}
  this.setDress(has('vay-tim')?'#a983f0':P,has('vay-sao'))}
 size(w,h){this.r.setSize(w,h,false);this.cam.aspect=w/h;const need=2.3/(w/h);this.cam.position.z=Math.max(9.4,need/Math.tan(.2269)/2+1.2);this.cam.updateProjectionMatrix()}
 play(a,d){const D={wave:2.2,jump:1.5,dance:3,think:2,no:1.1,point:1.8,clap:1.8};this.act={a,t:0,d:d||D[a]||1.5}}
 viseme(s){ // chọn khẩu hình theo nguyên âm chính
  const c=(s||'').normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g,'').normalize('NFC').toLowerCase();
  const v=c.match(/[aăâeêioôơuưy]+/)?.[0]||'';const n=v.length>1&&/^[ouiyư]/.test(v)&&!/^(oi|ui|ưi|iu|ưu)$/.test(v)?v[1]:v[0];
  this.vis=n||'';this.vt={a:[.95,1.15,0],'ă':[.95,1.1,0],'â':[.8,.6,0],e:[1.1,.75,0],'ê':[1.15,.5,0],i:[1.25,.3,0],y:[1.25,.3,0],o:[.72,.95,1],'ô':[.56,.7,1],'ơ':[.85,.6,0],u:[.4,.42,1],'ư':[1.05,.28,0]}[n]||[.8,.5,0]}
 step(dt){
  this.t+=dt;const t=this.t,E=Math.sin,sp=this.amp>.02;const L=(a,b,k)=>a+(b-a)*Math.min(1,dt*k);
  let ay=0,arx=[.12,.12],arz=[.5,.5],hx=0,hy=E(t*.7)*.07,hz=E(t*.9)*.035,sq=1,bz=0;
  if(sp){hx=E(t*5)*.03;arx=[-.25+E(t*3)*.16,-.25+E(t*3+1)*.16];arz=[.42,.42]}
  if(this.act){const A=this.act;A.t+=dt;const k=A.t/A.d,en=Math.min(1,k*6,(1-k)*6);
   if(A.a==='wave'){arz[1]=.5+1.45*en+E(A.t*11)*.3*en;arx[1]=-.5*en;hz=.09*en}
   if(A.a==='jump'||A.a==='clap'){const p=(A.t*2)%1;if(A.a==='jump'){ay=Math.abs(E(A.t*2*Math.PI))*.38;sq=1+(.08-ay*.2)*-1*.8}arx=[-1.5*en,-1.5*en];const c=Math.abs(E(A.t*12))*.45;arz=A.a==='clap'?[-.28+c,-.28+c]:[1.95*en,1.95*en]}
   if(A.a==='dance'){bz=E(A.t*7)*.1*en;hz=-bz*1.4;ay=Math.abs(E(A.t*7))*.12;arz=[1+E(A.t*7)*.9,1-E(A.t*7)*.9];hy=E(A.t*3.5)*.25}
   if(A.a==='think'){arx[1]=-1.9*en;arz[1]=-.35*en;hz=.14*en;hx=-.05}
   if(A.a==='no'){hy=E(A.t*13)*.25*en}
   if(A.a==='point'){arx[1]=-1.1*en;arz[1]=.28+1*en;hy=.3*en}
   if(k>=1)this.act=null}
  const R=this.root;R.rotation.y=L(R.rotation.y,this.rotY,8);R.position.y=L(R.position.y,ay,18);const br=1+E(t*2.1)*.012;this.body.scale.set(1/Math.sqrt(sq),br*sq,1/Math.sqrt(sq));this.body.rotation.z=L(this.body.rotation.z,bz,10);
  this.head.rotation.set(L(this.head.rotation.x,hx,8),L(this.head.rotation.y,hy,8),L(this.head.rotation.z,hz,8));
  this.arms.forEach((g,i)=>{g.rotation.x=L(g.rotation.x,arx[i],12);g.rotation.z=L(g.rotation.z,arz[i]*g.s,12)});
  this.tail.forEach((g,i)=>{g.rotation.z=E(t*1.8-i*.45)*.13+.05;g.rotation.x=i<3?-.28:.1});
  this.ears.forEach((g,i)=>{g.rotation.x=(E(t*.6+i*2)>.985?E(t*40)*.15:0)});
  if(this.sets.canh)this.sets.canh.children.forEach((w,i)=>w.rotation.y=E(t*5)*.25*(i<2?-1:1));
  this.bl=(this.bl??2)-dt;if(this.bl<-.14)this.bl=rnd(2,5);const cl=this.bl<0||this.act?.a==='jump'&&this.act.t>.2;this.eyes.forEach(g=>{g.scale.y=L(g.scale.y,cl?.08:1,30);g.ir.position.x=E(t*.45)*.012});
  // miệng
  const vt=this.vt||[.8,.5,0],o=sp?Math.min(1,this.amp*3.2):0;const hold=this.hold?1:o;this.mo.w=L(this.mo.w,vt[0],18);this.mo.h=L(this.mo.h,hold*vt[1],this.hold?14:26);const w=this.mo.w,h=this.mo.h;
  const open=h>.07||(this.act&&/jump|dance|clap/.test(this.act.a));const hh=open?Math.max(h,this.act&&!sp&&!this.hold?.75:.12):.001;
  this.lip.visible=this.hole.visible=open;this.lip.scale.set(w,hh+.12,1);this.hole.scale.set(w,hh,1);this.tongue.visible=open&&hh>.35;this.tongue.scale.set(w*.85,hh*.5,1);this.tongue.position.y=-.075*hh;this.teeth.visible=open&&hh>.45&&!vt[2];this.teeth.scale.x=w;this.teeth.position.y=.105*hh;this.smile.forEach(s=>s.visible=true);
  this.mouth.position.y=-.375-hh*.03;this.smile.forEach(s=>s.position.y=.075+hh*.03);
  this.r.render(this.sc,this.cam)}
}
