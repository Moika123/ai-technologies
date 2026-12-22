const fs=require("fs");
const policy=require("./village-policy.js");
let seed=42;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const I=policy.inputCount,H=2000,O=policy.actions.length;
const matrix=(a,b)=>Array.from({length:a},()=>Float64Array.from({length:b},()=> (rand()-.5)*.16));
const a=matrix(H,I),b=matrix(O,H),c=new Float64Array(H),d=new Float64Array(O);
const hidden=new Float64Array(H),delta=new Float64Array(O),hd=new Float64Array(H);
for(let n=0;n<120000;n++){
 const x=Array.from({length:I},()=>rand()),scores=policy.targets(x);
 for(let j=0;j<H;j++){let v=c[j];for(let k=0;k<I;k++)v+=a[j][k]*x[k];hidden[j]=Math.tanh(v);}
 for(let j=0;j<O;j++){let v=d[j];for(let k=0;k<H;k++)v+=b[j][k]*hidden[k];delta[j]=Math.max(-1,Math.min(1,v-scores[j]));}
 for(let k=0;k<H;k++){let v=0;for(let j=0;j<O;j++)v+=delta[j]*b[j][k];hd[k]=v*(1-hidden[k]*hidden[k]);}
 const lr=.00024*(1-.7*n/120000);
 for(let j=0;j<O;j++){d[j]-=lr*delta[j];for(let k=0;k<H;k++)b[j][k]-=lr*delta[j]*hidden[k];}
 for(let j=0;j<H;j++){c[j]-=lr*hd[j];for(let k=0;k<I;k++)a[j][k]-=lr*hd[j]*x[k];}
}
const data={a:a.map(v=>Array.from(v)),b:b.map(v=>Array.from(v)),c:Array.from(c),d:Array.from(d)};
fs.writeFileSync("village-brain.js","globalThis.VillageBrain="+JSON.stringify(data,(_,v)=>typeof v==="number"?Number(v.toFixed(5)):v)+";\n");


