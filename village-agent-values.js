(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillageAgent=factory();})(globalThis,function(){
  // Estimate action value from the current local situation. Execution remains
  // with the simulator, which checks resources and reservations.
  function evaluate(p,s,model,neighbors=0){
    const clip=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:0));
    const x=[clip((s.fire||0)/2),clip((s.damage||0)/3),clip(1-(s.moisture??1)),
      clip((s.plants||0)/8),clip(1-(s.food||0)/12),clip(1-p.energy),clip(p.social),
      clip((s.wood||0)/8),clip(1-(s.light??1)),clip(p.interest==="curiosity"?1:.5),
      clip(neighbors/4),clip(p.skills.repair||0),clip(Math.abs((p.x||0)-s.x)/640),
      clip(p.failures/10),clip((s.shop?.stock||0)/8),clip((s.decor||0)/12),
      clip(Object.values(p.trust||{}).reduce((a,b)=>a+b,0)/10),clip(p.stress||0),
      clip((p.tools||0)/3),clip(neighbors/8)];
    const h=model.a.map((row,i)=>Math.tanh(row.reduce((v,w,j)=>v+w*x[j],model.c[i])));
    return Object.fromEntries(model.labels.map((label,i)=>[label,
      model.b[i].reduce((v,w,j)=>v+w*h[j],model.d[i])]));
  }
  return {evaluate};
});
