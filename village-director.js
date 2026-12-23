(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillageDirector=factory();})(globalThis,function(){
  function parse(text){
    const s=String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    if(/\b(que pasa|que esta pasando|estado|cuantas casas|cuantos habitantes|cuantos incendios)\b/.test(s))
      return {type:"status",line:"Voy a revisar el pueblo."};
    if(/\b(no|nunca|tampoco)\b/.test(s))return null;
    const all=/\b(todas|todos|toda|todo)\b/.test(s);
    if(/\b(quema|quemar|incendia|incendiar)\b/.test(s)&&/\b(casa|casas|pueblo|aldea)\b/.test(s))
      return {type:"fire",all,index:target(s),line:all?"De acuerdo, iniciaré incendios en las casas del pueblo.":"De acuerdo, iniciaré un incendio en una casa."};
    if(/\b(explota|explosion|explote|explotar)\b/.test(s))
      return {type:"blast",all,index:target(s),line:"Haré una explosión pixelada que dañará el escenario."};
    if(/\b(comer|comida|almorzar|cenar)\b/.test(s)&&/\b(reune|reunir|reunan|todos|banquete)\b/.test(s))
      return {type:"meal",all:true,line:"Prepararé una comida y reuniré a los vecinos."};
    return null;
  }
  function target(s){
    const m=s.match(/\bcasa\s+(\d+)\b/);
    return m?Number(m[1])-1:null;
  }
  function apply(order,places,people,t){
    if(!order||!places.length)return null;
    if(order.type==="status"){
      const fires=places.filter(s=>s.fire>0).length,damaged=places.filter(s=>s.damage>0).length;
      return {affected:0,line:`Hay ${people.length} habitantes, ${places.length} casas, ${fires} incendios y ${damaged} casas dañadas.`};
    }
    if(order.type==="fire"||order.type==="blast"){
      if(order.index!==null&&(!Number.isInteger(order.index)||order.index<0||order.index>=places.length))return null;
      const targets=order.all?places:[places[order.index??0]];
      for(const site of targets){
        if(order.type==="fire"){
          site.fire=2;site.fireAt=t;site.water=Math.max(1,site.water);
          site.scorch=Math.max(site.scorch||0,1);site.repairAfter=t+15;
        }else{
          site.damage=3;site.scorch=3;site.blastAt=t;site.repairAfter=t+20;
        }
      }
      return {affected:targets.length};
    }
    if(order.type==="meal"){
      const site=places.reduce((a,b)=>Math.abs(a.x-320)<Math.abs(b.x-320)?a:b);
      site.food=Math.min(12,Math.max(site.food,8));
      for(const p of people){p.directive="gatherMeal";p.mealSite=site;}
      return {affected:people.length};
    }
    return null;
  }
  return {parse,apply};
});
