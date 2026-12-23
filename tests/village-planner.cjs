const assert=require("node:assert/strict"),planner=require("../village-planner.js"),director=require("../village-director.js");
assert.equal(planner.plan("Haz de noche luego repara todas las casas",director).orders.length,2);
assert.equal(planner.plan("No quemes casa 2",director),null);
const plan=planner.rescue([{fire:2,damage:0},{fire:0,damage:1}]);
assert.deepEqual(plan.orders.map(o=>o.type),["extinguish","repair"]);
assert.equal(planner.rescue([{fire:0,damage:0}]),null);
console.log("Planes de la villa verificados.");
