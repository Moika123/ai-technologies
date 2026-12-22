(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillageInferenceCache=factory();})(globalThis,function(){
  function create(evaluate,now=()=>Date.now()){
    const cache=new Map(),shared=new Map();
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
        // Reuse identical states across inhabitants as well as nearby personal states.
        const key=features.join(",");
        let result=shared.get(key);
        if(old&&t-old.time>=30000){shared.delete(key);result=null;}
        if(!result){
          result=evaluate(features);shared.set(key,result);
          if(shared.size>64)shared.delete(shared.keys().next().value);
        }
        cache.set(id,{time:t,features:Array.from(features),result});
        if(cache.size>64)cache.delete(cache.keys().next().value);
        return result;
      },
      clear(){cache.clear();shared.clear();}
    };
  }
  return {create};
});
