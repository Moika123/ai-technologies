const assert=require("node:assert/strict"),fs=require("node:fs");
const policy=require("../village-policy.js");
const bytes=Buffer.concat([0,1,2,3].map(i=>fs.readFileSync("village-brain.part"+i+".bin")));
const brain=require("../village-weights.js").decode(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
assert.equal(brain.a.length+24,200000);
assert.equal(brain.a[0].length,policy.inputCount);
assert.equal(brain.b.length,policy.actions.length);
for(const [feature,action] of [[0,"eat"],[1,"rest"],[2,"chat"],[3,"decorate"]]){
 const x=Array(policy.inputCount).fill(.25);x[feature]=1;
 const low=Array(policy.inputCount).fill(.25),scores=policy.infer(brain,x);
 assert(scores.every(Number.isFinite));
 assert(scores[policy.actions.indexOf(action)]>policy.infer(brain,low)[policy.actions.indexOf(action)],action);
}
assert.throws(()=>require("../village-weights.js").decode(new ArrayBuffer(32)));
console.log("Red binaria: dimensiones y respuestas correctas.",bytes.length,"bytes");
