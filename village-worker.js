(function(){
  importScripts("village-policy.js?v=0.7.30","village-weights.js?v=0.7.30","village-inference-cache.js?v=0.7.30");
  const ready=fetch("village-brain.bin?v=0.7.30").then(r=>{
    if(!r.ok)throw Error("No se pudo cargar la red");return r.arrayBuffer();
  }).then(b=>VillageWeights.decode(b));
  const cache=ready.then(brain=>VillageInferenceCache.create(features=>VillagePolicy.evaluate(brain,features)));
  onmessage=async e=>{
    const {id,features}=e.data;
    try{postMessage({id,evaluation:(await cache).run(id,features)});}
    catch(error){postMessage({id,error:String(error)});}
  };
})();
