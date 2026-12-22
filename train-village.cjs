const fs=require("fs");
const policy=require("./village-policy.js");
let seed=42;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const I=12,H=20,O=policy.actions.length;
const matrix=(a,b)=>Array.from({length:a},()=>Array.from({length:b},()=> (rand()-.5)*.4));
const a=matrix(H,I),b=matrix(O,H),c=Array(H).fill(0),d=Array(O).fill(0);
for(let n=0;n<50000;n++){
 const x=Array.from({length:I},()=>rand());
 const h=a.map((w,j)=>Math.tanh(c[j]+w.reduce((s,v,k)=>s+v*x[k],0)));
 const out=b.map((w,j)=>d[j]+w.reduce((s,v,k)=>s+v*h[k],0));
 const scores=policy.targets(x);
 const delta=out.map((v,j)=>Math.max(-1,Math.min(1,v-scores[j])));
 const hd=h.map((v,k)=>delta.reduce((s,e,j)=>s+e*b[j][k],0)*(1-v*v));
 const lr=.008;
 for(let j=0;j<O;j++){d[j]-=lr*delta[j];for(let k=0;k<H;k++)b[j][k]-=lr*delta[j]*h[k];}
 for(let j=0;j<H;j++){c[j]-=lr*hd[j];for(let k=0;k<I;k++)a[j][k]-=lr*hd[j]*x[k];}
}
const data={a,b,c,d};
fs.writeFileSync("village-brain.js","globalThis.VillageBrain="+JSON.stringify(data,(_,v)=>typeof v==="number"?Number(v.toFixed(5)):v)+";\n");
