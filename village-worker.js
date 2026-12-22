(function(){
  let brain,policy;
  importScripts("village-policy.js?v=0.7.27","village-brain.js?v=0.7.27");
  brain=globalThis.VillageBrain;policy=globalThis.VillagePolicy;
  onmessage=e=>{
    const {id,features}=e.data;
    try{postMessage({id,evaluation:policy.evaluate(brain,features)});}
    catch(error){postMessage({id,error:String(error)});}
  };
})();
