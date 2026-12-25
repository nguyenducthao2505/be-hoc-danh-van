// Mèo Miu: tranh truyện phủ lên lưới có chiều sâu trong không gian 3D (three.js), đổi khẩu hình theo giọng đọc
import * as T from 'three';
export const OUT=[['yem','Áo yếm sen',0],['hocsinh','Đồng phục đi học',40],['aodai','Áo dài ngày Tết',90],['tuthan','Áo tứ thân',150],['tien','Váy tiên',220]];
const DIR={yem:'m',hocsinh:'c2',aodai:'c1',tuthan:'c3',tien:'c4'};
const VS=`uniform float t,hr,hy,sq,sp,tl;varying vec2 u;varying float sh;
void main(){u=uv;vec3 p=position;float y=uv.y,x=uv.x-.5;
 float w=smoothstep(.36,.56,y);                       // trọng số đầu
 float d=sqrt(max(0.,1.-pow(x/.5,2.)*1.1))*(.55+.45*sin(3.1416*clamp(y,0.,1.))); // độ phồng
 p.z+=d*.42;
 p.y=(p.y+1.25)*(1.+sin(t*2.1)*.008)*sq-1.25;p.x*=1./sqrt(sq);
 vec2 c=vec2(0.,-.2*1.);float a=hr*w;vec2 q=p.xy-c;p.xy=c+vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));
 p.x+=hy*d*.22*w;p.y+=sp*.02*w;
 float lo=smoothstep(.42,.05,y)*smoothstep(0.,.06,y);p.x+=sin(t*1.7+y*5.)*.018*lo;
 float ed=smoothstep(.2,.5,abs(x))*smoothstep(.6,.1,y);p.y+=sin(t*2.3+x*6.)*.03*ed+tl*ed*.03;
 sh=hy*x*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const FS=`uniform sampler2D A,B;uniform float m;varying vec2 u;varying float sh;void main(){vec4 c=mix(texture2D(A,u),texture2D(B,u),m);if(c.a<.01)discard;c.rgb*=1.+sh*.25;gl_FragColor=c;}`;
export class Kitten{
 constructor(canvas){
  this.r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,premultipliedAlpha:true});this.r.setPixelRatio(Math.min(devicePixelRatio||1,2));this.r.outputColorSpace=T.LinearSRGBColorSpace;
  this.sc=new T.Scene();this.cam=new T.PerspectiveCamera(24,1,.1,50);this.U={t:{value:0},hr:{value:0},hy:{value:0},sq:{value:1},sp:{value:0},tl:{value:0},m:{value:1},A:{value:null},B:{value:null}};
  const g=new T.PlaneGeometry(2,2.5,36,46);this.mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.U,vertexShader:VS,fragmentShader:FS,transparent:true,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}));
  this.piv=new T.Group();this.piv.add(this.mesh);this.sc.add(this.piv);
  const sc=document.createElement('canvas');sc.width=128;sc.height=32;const x=sc.getContext('2d');const gr=x.createRadialGradient(64,16,2,64,16,60);gr.addColorStop(0,'rgba(43,23,16,.4)');gr.addColorStop(1,'rgba(43,23,16,0)');x.setTransform(1,0,0,.27,0,11.7);x.fillStyle=gr;x.fillRect(0,-40,128,120);this.shd=new T.Mesh(new T.PlaneGeometry(1.7,.34),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false}));this.shd.position.set(0,-1.2,-.1);this.sc.add(this.shd);
  this.tx={};this.t=0;this.amp=0;this.act=null;this.rotY=0;this.v='mo';this.set='m';this.on=true;this.mt=0;this.cur=null;this.dressUp(['yem']);
  this.last=performance.now();const loop=n=>{requestAnimationFrame(loop);const dt=Math.min(.05,(n-this.last)/1000);this.last=n;if(this.on&&!document.hidden)this.step(dt)};if(!window.NO3DLOOP)loop(this.last);
  let d=null;canvas.addEventListener('pointerdown',e=>d=[e.clientX,this.rotY]);addEventListener('pointermove',e=>{if(d)this.rotY=Math.max(-.75,Math.min(.75,d[1]+(e.clientX-d[0])*.008))});addEventListener('pointerup',()=>{if(d){const k=Math.abs(this.rotY-d[1])<.06;d=null;if(k)this.onTap?.();this.rotY=0}});
 }
 tex(n){if(!this.tx[n]){const t=this.tx[n]=new T.TextureLoader().load(`img/miu/${n}.webp`,()=>t.ok=1);t.colorSpace=T.NoColorSpace;t.premultiplyAlpha=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4}return this.tx[n]}
 dressUp(l){this.set=DIR[(l||[]).find(k=>DIR[k])]||'m';['mo','a','o','nham'].forEach(k=>this.tex(this.set+'-'+k));if(this.set==='m')['e','u','ho','lo','vay','nhay','chi','nghi'].forEach(k=>this.tex('m-'+k));this.cur=null}
 size(w,h){this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.position.z=Math.max(2.85,1.78/(w/h))/2/Math.tan(12*Math.PI/180)+.3;this.cam.position.y=.08;this.cam.updateProjectionMatrix()}
 play(a,d){const D={wave:2,jump:1.5,dance:2.8,think:2,no:1.1,point:1.8,clap:1.5};this.act={a,t:0,d:d||D[a]||1.5}}
 viseme(s){const c=(s||'').normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g,'').normalize('NFC').toLowerCase();const v=c.match(/[aăâeêioôơuưy]+/)?.[0]||'';const n=v.length>1&&/^[ouiyư]/.test(v)&&!/^(oi|ui|ưi|iu|ưu)$/.test(v)?v[1]:v[0];this.v={a:'a','ă':'a','â':'ho',e:'e','ê':'e',i:'e',y:'e',o:'o','ô':'o','ơ':'ho',u:'u','ư':'e'}[n]||'ho'}
 has(k){const t=this.tex(this.set+'-'+k);return t}
 frame(){const base=this.set==='m',f=k=>this.set+'-'+(base?k:({e:'a',u:'o',ho:'a',lo:'mo'}[k]||k));
  if(this.amp>.09)return f(this.v);if(this.amp>.03)return f(base?'ho':'mo');
  if(this.act){const a=this.act.a;if(base){if(a==='wave')return 'm-vay';if(a==='point')return 'm-chi';if(a==='think')return 'm-nghi';if(/jump|clap|dance/.test(a))return 'm-nhay'}if(a==='no')return f('lo');if(/jump|clap|dance|wave/.test(a))return f('a')}
  return this.bl<0?f('nham'):f('mo')}
 step(dt){this.t+=dt;const t=this.t,E=Math.sin,U=this.U,L=(a,b,k)=>a+(b-a)*Math.min(1,dt*k);let hr=E(t*.9)*.035,hy=E(t*.6)*.25,py=0,rz=0,sq=1;const sp=Math.min(1,this.amp*3);
  if(sp>.05){hr+=E(t*4.2)*.035;hy+=E(t*2.3)*.3}
  if(this.act){const A=this.act;A.t+=dt;const k=A.t/A.d,en=Math.min(1,k*6,(1-k)*6);if(/jump|clap/.test(A.a)){const j=Math.abs(E(A.t*2.1*Math.PI));py=j*.2;sq=1+.07*(j-.4)*en}if(A.a==='dance'){py=Math.abs(E(A.t*6.5))*.1;rz=E(A.t*6.5)*.09*en;hr=-rz*1.2}if(A.a==='no'){hy=E(A.t*14)*1.1*en}if(A.a==='wave'){rz=E(A.t*7)*.035*en}if(A.a==='think')hr=.09*en;if(k>=1)this.act=null}
  this.bl=(this.bl??2)-dt;if(this.bl<-.13)this.bl=2+Math.random()*3;
  U.t.value=t;U.hr.value=L(U.hr.value,hr,9);U.hy.value=L(U.hy.value,hy+this.rotY*2,9);U.sq.value=L(U.sq.value,sq,16);U.sp.value=L(U.sp.value,sp,20);U.tl.value=E(t*5)*(this.act?1:.3);
  this.piv.rotation.y=L(this.piv.rotation.y,this.rotY+E(t*.6)*.05,7);this.piv.rotation.z=L(this.piv.rotation.z,rz,12);this.piv.position.y=L(this.piv.position.y,py,18);const s=1-this.piv.position.y*.9;this.shd.scale.set(s,s,1);
  const n=this.frame(),tx=this.tex(n);if(this.cur!==n&&tx.ok){U.A.value=this.cur?U.B.value:tx;U.B.value=tx;this.cur=n;U.m.value=0}U.m.value=Math.min(1,U.m.value+dt*(this.amp>.03?26:14));this.mesh.visible=!!U.B.value;this.r.render(this.sc,this.cam)}
}
