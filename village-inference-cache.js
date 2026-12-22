(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillageInferenceCache=factory();})(globalThis,function(){
  function create(evaluate,now=()=>Date.now()){
    const cache=new Map();
    const important=[0,1,2,17,41,74,75,76,77,96,97,98,99,100];
    return {
      run(id,features){
        const t=now(),old=cache.get(id);
        if(old&&t-old.time<30000&&old.features.length===features.length){
          let distance=0,critical=false;
          for(let i=0;i<features.length;i++)distance=Math.max(distance,Math.abs(features[i]-old.features[i]));
          for(const i of important)if(Math.abs(features[i]-old.features[i])>.025)critical=true;
          if(distance<.04&&!critical)return old.result;
        }
        const result=evaluate(features);
        cache.set(id,{time:t,features:Array.from(features),result});
        if(cache.size>64)cache.delete(cache.keys().next().value);
        return result;
      },
      clear(){cache.clear();}
    };
  }
  return {create};
});
