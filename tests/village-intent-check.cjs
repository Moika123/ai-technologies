const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const policy=require("../village-policy.js"),weights=require("../village-compact-weights.js");
const bytes=fs.readFileSync("village-behavior.bin");
const brain=weights.decode(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
assert.equal(brain.a.length,64);assert.equal(brain.b.length,76);
const low=Array(112).fill(.25);
for(const [i,action] of [[0,"eat"],[1,"rest"],[2,"chat"],[3,"decorate"]]){
 const x=low.slice();x[i]=1;
 const scores=policy.infer(brain,x),base=policy.infer(brain,low);
 assert(scores.every(Number.isFinite));
 assert(scores[policy.actions.indexOf(action)]>base[policy.actions.indexOf(action)],action);
}
assert.throws(()=>weights.decode(new ArrayBuffer(32)));
const ctx={};vm.runInNewContext(fs.readFileSync("village-intent-model.js","utf8"),ctx);
const intent=require("../village-intent.js"),director=require("../village-director.js");
assert.equal(intent.predict("repara las casas",ctx.VillageIntentModel).intent,"repair");
assert.equal(intent.suggest("no quema casa 2",ctx.VillageIntentModel,director),null);
assert.equal(intent.suggest("cuantos incendios hay",ctx.VillageIntentModel,director),null);
console.log("Red compacta e intención verificadas.",bytes.length,"bytes.");
