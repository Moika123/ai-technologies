(function(){
  importScripts("village-policy.js?v=0.7.58","village-compact-weights.js?v=0.7.58","village-inference-cache.js?v=0.7.58");
  const ready=fetch("village-behavior.bin?v=0.7.58").then(r=>{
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
