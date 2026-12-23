(function(){
  importScripts("village-policy.js?v=0.7.53","village-compact-weights.js?v=0.7.53","village-inference-cache.js?v=0.7.53");
  const ready=fetch("village-behavior.bin?v=0.7.53").then(r=>{
    if(!r.ok)throw Error("No se pudo cargar la red compacta");
    return r.arrayBuffer();
  }).then(CompactVillageWeights.decode);
  const cache=ready.then(brain=>VillageInferenceCache.create(features=>VillagePolicy.evaluate(brain,features)));
  onmessage=async e=>{
    const {id,features}=e.data;
    try{postMessage({id,evaluation:(await cache).run(id,features)});}
    catch(error){postMessage({id,error:String(error)});}
  };
})();
