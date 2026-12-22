const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const policy=require("../village-policy.js");
const sandbox={};vm.runInNewContext(fs.readFileSync("village-brain.js","utf8"),sandbox);
const brain=sandbox.VillageBrain;
assert.equal(brain.a.length,1000);assert.equal(brain.a[0].length,policy.inputCount);
assert.equal(policy.actions.length,26);
assert.equal(new Set(policy.actions).size,26);
for(const [feature,action] of [[0,"eat"],[1,"rest"],[2,"chat"],[3,"decorate"]]){
 const x=Array(policy.inputCount).fill(.25);x[feature]=1;
 const low=Array(policy.inputCount).fill(.25);const scores=policy.infer(brain,x);
 assert.equal(scores.length,26);assert(scores.every(Number.isFinite));
 const index=policy.actions.indexOf(action);
 assert(scores[index]>policy.infer(brain,low)[index],action);
}
assert(fs.statSync("village-brain.js").size<10000000);
console.log("Red neuronal: dimensiones, respuestas y tamaño correctos.");

