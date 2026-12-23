(function(){
  importScripts("village-policy.js?v=0.7.42","village-weights.js?v=0.7.42","village-inference-cache.js?v=0.7.42");
  const ready=Promise.all([0,1,2,3].map(i=>fetch("village-brain.part"+i+".bin?v=0.7.42").then(r=>{
    if(!r.ok)throw Error("No se pudo cargar la red");return r.arrayBuffer();
  }))).then(parts=>{
    const bytes=new Uint8Array(parts.reduce((n,p)=>n+p.byteLength,0));
    let offset=0;for(const part of parts){bytes.set(new Uint8Array(part),offset);offset+=part.byteLength;}
    return VillageWeights.decode(bytes.buffer);
  });
  const cache=ready.then(brain=>VillageInferenceCache.create(features=>VillagePolicy.evaluate(brain,features)));
  onmessage=async e=>{
    const {id,features}=e.data;
    try{postMessage({id,evaluation:(await cache).run(id,features)});}
    catch(error){postMessage({id,error:String(error)});}
  };
})();
