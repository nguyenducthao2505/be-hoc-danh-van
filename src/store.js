const K='bhdv1';let d;try{d=JSON.parse(localStorage.getItem(K))}catch(e){}
export const S=Object.assign({done:{},stars:0,spent:0,stk:[],own:['yem'],wear:['yem'],bad:{},ok:{},days:{},read:{},seen:[],lastG:[],all:false,rate:1},d||{});
export const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
export const add=(n)=>{S.stars+=n;save()};
export const mark=(u,ok)=>{if(!u)return;const o=ok?S.ok:S.bad;o[u]=(o[u]||0)+1;save()};
export const weak=()=>Object.keys(S.bad).map(u=>[u,(S.bad[u]||0)/((S.ok[u]||0)+S.bad[u]),S.bad[u]]).filter(x=>x[2]>1&&x[1]>.25).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
export const tick=()=>{const k=new Date().toLocaleDateString('sv');S.days[k]=(S.days[k]||0)+1;save()};
export const reset=()=>{localStorage.removeItem(K);location.reload()};
export const nextN=()=>{for(let i=0;i<=83;i++)if(!S.done[i])return i;return 83};
