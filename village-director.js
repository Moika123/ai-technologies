(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillageDirector=factory();})(globalThis,function(){
  const normalize=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  function parse(text){
    const s=normalize(text).trim();
    if(!s||/\b(no|nunca|tampoco)\b/.test(s))return null;
    if(/\b(que puedes hacer|que sabes hacer|ayuda|comandos disponibles)\b/.test(s))
      return {type:"help",line:"Puedo cambiar el clima, provocar efectos en casas, apagar incendios, reparar daños y reunir a los vecinos."};
    // Split explicit sequences while retaining the old single-order interface.
    const parts=s.split(/\s+(?:y luego|despues|luego)\s+/);
    if(parts.length>5)return null;
    if(parts.length>1){
      const orders=parts.map(parse);
      if(orders.some(order=>!order))return null;
      return orders.length?{type:"sequence",orders,line:"Ejecutaré las órdenes en orden."}:null;
    }
    const all=/\b(todas|todos|toda|todo)\b/.test(s);
    if(/\b(pausa|pausen|pausar|deten|detente|congela|congelar)\b/.test(s)&&/\b(personas|habitantes|vecinos|todos|gente)\b/.test(s))
      return {type:"pause",line:"Los habitantes dejarán sus tareas y se quedarán quietos."};
    if(/\b(reanuda|reanuden|continua|continuar|descongela)\b/.test(s))
      return {type:"resume",line:"Los habitantes retomarán sus actividades."};
    if(/\b(rapido|rapidos|velocidad)\b/.test(s)&&/\b(doble|duplicar|duplica)\b/.test(s))
      return {type:"speed",line:"Los habitantes caminarán al doble de velocidad."};
    if(/\b(quema|quita|elimina|tala)\b/.test(s)&&/\b(cosechas|cultivos|plantas)\b/.test(s))
      return {type:"harvestLoss",line:"Los cultivos se retirar�n de los jardines."};
    if(/\b(odia|odien|enojen|enoje)\b/.test(s))
      return {type:"anger",line:"Los habitantes se enfadarán temporalmente."};
    if(/\b(cuantas|cuantos|estado|que pasa|que esta pasando|como esta el pueblo|que hacen|quien esta)\b/.test(s)){
      const detail=/\b(incendios|fuegos|fuego)\b/.test(s)?"fires":/\b(casas|cabana|cabanas|danadas)\b/.test(s)?"houses":/\b(habitantes|hacen|quien)\b/.test(s)?"people":"all";
      return {type:"status",detail,line:"Voy a revisar el pueblo."};
    }
    // Questions about capabilities never trigger scene changes.
    if(/\b(puedes|podrias|sabes|como puedo|por que|que significa)\b/.test(s)&&! /\b(puedes|podrias)\s+(hacer|quemar|reparar|arreglar|apagar|cambiar|poner|reunir)\b/.test(s))
      return {type:"help",line:"Puedo cambiar el clima, provocar efectos en casas, apagar incendios, reparar daños y reunir a los vecinos."};
    const m=s.match(/\b(?:casa|cabana)\s+(\d+)\b/),index=m?Number(m[1])-1:null;
    const rules=[
      ["status",/\b(estado|cuantas|cuantos|que pasa|que esta pasando|como esta el pueblo)\b/],
      ["fire",/\b(quema|quemar|quemes|incendia|incendiar|incendies)\b/],
      ["blast",/\b(explota|explosion|explote|explotar|explotes)\b/],
      ["repair",/\b(repara|reparar|repares|arregla|arreglar)\b/],
      ["extinguish",/\b(apaga|apagar|extingue|extinguir)\b/],
      ["garden",/\b(riega|regar|riegue|planta|plantar)\b/],
      ["gather",/\b(reune|reunir|reunan|junta|juntar|congrega)\b/],
      ["meal",/\b(comer|comida|almorzar|cenar|banquete)\b/],
      ["day",/\b(amanecer|dia|sol)\b/],["night",/\b(noche|oscurecer|luna)\b/],
      ["snow",/\b(nieve|nevada|nevar)\b/],["clear",/\b(despejado|despeja|despejar)\b/],
      ["lights",/\b(luces|ilumina|iluminar)\b/]
    ];
    for(const [type,pattern] of rules){
      if(!pattern.test(s))continue;
      if(type==="fire"&&!all&&!/\b(casa|casas|cabana|cabanas|pueblo|aldea)\b/.test(s))continue;
      if(type==="gather"&&/\b(comer|comida|almorzar|cenar|banquete)\b/.test(s))continue;
      if(type==="meal"&&!/\b(reune|reunir|reunan|todos|banquete|prepara|comida)\b/.test(s))continue;
      if(type==="extinguish"&&!/\b(fuego|incendio|incendios|llamas)\b/.test(s))continue;
      if(type==="repair"&&/\b(pantalla)\b/.test(s))return {type:"screenRepair",line:"Repararé la pantalla."};
      const lines={status:"Voy a revisar el pueblo.",fire:"Iniciaré el incendio solicitado.",blast:"Haré una explosión pixelada que dañará el escenario.",repair:"Los vecinos repararán las casas dañadas.",extinguish:"Los vecinos apagarán los incendios.",meal:"Prepararé una comida y reuniré a los vecinos.",day:"Haré que sea de día.",night:"Haré que sea de noche.",snow:"Empezará a nevar.",clear:"Despejaré el cielo.",lights:"Encenderé las luces.",garden:"Los vecinos cuidarán los jardines.",gather:"Los vecinos se reunirán en la plaza."};
      return {type,all:all||(/\bquema todo\b/.test(s)),index,line:lines[type]};
    }
    return null;
  }
  function apply(order,places,people,t,environment={}){
    if(!order||!places.length)return null;
    if(order.type==="sequence"){
      const results=order.orders.map(o=>apply(o,places,people,t,environment)).filter(Boolean);
      return {affected:results.reduce((n,r)=>n+r.affected,0),line:results.map(r=>r.line).join(" ")||order.line};
    }
    if(["pause","resume","speed","anger","harvestLoss"].includes(order.type)){
      if(order.type==="harvestLoss"){
        for(const s of places){s.plants=0;s.harvestLostAt=t;}
        return {affected:places.length,line:order.line};
      }
      for(const p of people){
        if(order.type==="pause")p.paused=true;
        if(order.type==="resume"){
          p.paused=false;p.directive=null;p.mealSite=null;
        }
        if(order.type==="speed")p.speedMultiplier=2;
        if(order.type==="anger"){p.anger=1;p.annoyance=1;p.pending="touched";p.playerHostile=true;}
      }
      return {affected:people.length,line:order.line};
    }
    if(order.type==="help")return {affected:0,line:order.line};
    if(order.type==="status"){
      const fires=places.filter(s=>s.fire>0).length,damaged=places.filter(s=>s.damage>0).length;
      const working=people.filter(p=>p.plan).length;
      const food=places.reduce((n,s)=>n+(s.food||0),0);
      const lines={fires:`Hay ${fires} incendios activos.`,houses:`Hay ${places.length} casas y ${damaged} están dañadas.`,people:`${working} de ${people.length} habitantes tienen una tarea asignada.`};
      return {affected:0,line:lines[order.detail]||`Hay ${people.length} habitantes, ${places.length} casas, ${fires} incendios, ${damaged} casas dañadas y ${food} provisiones.`};
    }
    if(["day","night","snow","clear","lights","screenRepair"].includes(order.type)){
      if(order.type==="day"||order.type==="night")environment.day=order.type==="day";
      if(order.type==="snow"||order.type==="clear")environment.snow=order.type==="snow";
      if(order.type==="lights")for(const s of places)s.light=1;
      if(order.type==="screenRepair")environment.screenRepair=true;
      return {affected:places.length,line:order.line};
    }
    if(order.index!=null&&(!Number.isInteger(order.index)||order.index<0||order.index>=places.length))return null;
    const targets=order.all?places:[places[order.index??0]];
    if(order.type==="fire"||order.type==="blast"){
      for(const site of targets){
        if(order.type==="fire"){
          site.fire=2;site.fireAt=t;site.water=Math.max(1,site.water);
          site.scorch=Math.max(site.scorch||0,1);site.repairAfter=t+15;
        }else{site.damage=3;site.scorch=3;site.blastAt=t;site.repairAfter=t+20;}
      }
      return {affected:targets.length,line:order.line};
    }
    if(order.type==="repair"){
      const damaged=(order.all||order.index==null?places:targets).filter(s=>s.damage>0);
      for(const s of damaged)s.repairAfter=t;
      return {affected:damaged.length,line:damaged.length?`Hay ${damaged.length} casas listas para reparar.`:"No hay casas dañadas."};
    }
    if(order.type==="extinguish"){
      const fires=(order.all||order.index==null?places:targets).filter(s=>s.fire>0);
      for(const s of fires){s.fire=0;s.damage=Math.min(3,s.damage+1);s.scorch=Math.max(s.scorch||0,1);s.extinguished=t;}
      return {affected:fires.length,line:fires.length?`Se apagaron ${fires.length} incendios.`:"No hay incendios activos."};
    }
    if(order.type==="garden"){
      for(const s of targets){s.moisture=1;s.watered=t;s.plants=Math.min(8,s.plants+1);}
      return {affected:targets.length,line:`Los jardines de ${targets.length} casas recibieron agua y una planta nueva si había espacio.`};
    }
    if(order.type==="gather"){
      const site=places.reduce((a,b)=>Math.abs(a.x-320)<Math.abs(b.x-320)?a:b);
      for(const p of people){p.directive="gatherStay";p.mealSite=site;p.gatherUntil=Infinity;} 
      return {affected:people.length,line:order.line};
    }
    if(order.type==="meal"){
      const site=places.reduce((a,b)=>Math.abs(a.x-320)<Math.abs(b.x-320)?a:b);
      site.food=Math.min(12,Math.max(site.food,8));
      for(const p of people){p.directive="gatherMeal";p.mealSite=site;}
      return {affected:people.length,line:order.line};
    }
    return null;
  }
  return {parse,apply};
});
