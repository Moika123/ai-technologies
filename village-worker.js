(function(){
  importScripts("village-policy.js?v=0.7.28","village-weights.js?v=0.7.28");
  const ready=fetch("village-brain.bin?v=0.7.28").then(r=>{
    if(!r.ok)throw Error("No se pudo cargar la red");return r.arrayBuffer();
  }).then(b=>VillageWeights.decode(b));
  onmessage=async e=>{
    const {id,features}=e.data;
    try{postMessage({id,evaluation:VillagePolicy.evaluate(await ready,features)});}
    catch(error){postMessage({id,error:String(error)});}
  };
})();
