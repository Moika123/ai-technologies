const p=require("./village-policy.js");
let seed=42;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const n=Number(process.argv[2]||120000);
const data=new Float32Array(n*(p.inputCount+p.actions.length));
for(let i=0;i<n;i++){
 const x=Array.from({length:p.inputCount},rand);
 data.set(x,i*100);data.set(p.targets(x),i*100+50);
}
process.stdout.write(Buffer.from(data.buffer));
