(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillageLife=factory();})(globalThis,function(){
  const jobs=["carpenter","gardener","cook","artisan","caretaker"];
  const titles={carpenter:"Carpintero",gardener:"Jardinero",cook:"Cocinero",artisan:"Artesano",caretaker:"Cuidador"};
  function person(id){
    return {id,job:jobs[id%jobs.length],hunger:(id%7)/10,energy:.65+(id%4)*.08,
      social:.25+(id%5)*.12,stock:0,crafts:0,trust:{},memory:[],plan:null,activity:null,
      lastLine:"",lastSpoken:-100,work:0,mood:.6,stress:.1,preferences:{},forecast:null,style: id%3};
  }
  function sites(homes){
    return homes.map((h,i)=>({x:h.x,wood:4+i%3,food:4+i%4,water:4,plants:2+i%3,moisture:.25+(i%4)*.15,damage:1+i%3,decor:0}));
  }
  function remember(p,event,t,other=null){
    p.memory.push({event,t,other});if(p.memory.length>12){p.memory.shift();p.feedbackIndex=Math.max(0,(p.feedbackIndex||0)-1);}
  }
  function replenish(places,dt){
    for(const s of places){
      s.growth=(s.growth||0)+dt;
      s.moisture=Math.max(0,s.moisture-dt*.002);
      if(s.growth>=30){s.growth%=30;s.wood=Math.min(8,s.wood+1);s.water=Math.min(5,s.water+1);s.food=Math.min(12,s.food+Math.floor(s.plants*s.moisture));}
    }
  }
  function incidents(places,dt,state){
    state.clock+=dt;
    if(state.clock<45)return null;
    state.clock%=45;
    const site=places[state.index++%places.length];
    if(site.fire||site.damage>=3)return null;
    if(state.index%3===0&&site.water>0){site.fire=2;site.fireAt=state.time;return "fire";}
    site.damage=Math.min(3,site.damage+1);return "damage";
  }
  function reflect(p,places,people,scores,actions,t){
    const score=a=>Math.max(0,Math.min(1,scores[actions.indexOf(a)]||0));
    const shortage=places.filter(s=>s.food<4).length/places.length;
    p.forecast=shortage>.35||p.hunger>.65?"food":p.stock<1&&score("collect")>.5?"wood":null;
    const nearby=people.filter(q=>q!==p&&Math.abs(q.x-p.x)<35).length;
    p.stress=Math.max(0,Math.min(1,p.stress*.85+.15*(shortage+Math.max(0,nearby-3)/5)));
    p.mood=Math.max(0,Math.min(1,p.mood*.9+.1*(1-p.stress)));
    // Update preferences from actual outcomes, keeping them bounded.
    const start=Math.max(0,p.feedbackIndex||0);
    for(const event of p.memory.slice(start)){
      const key=event.event.replace("failed:","");
      p.preferences[key]=Math.max(-.3,Math.min(.3,(p.preferences[key]||0)+(event.event.startsWith("failed:")?-.04:.03)));
    }
    p.feedbackIndex=p.memory.length;
  }
  function interpret(p,evaluation,policy,t){
    const {signals,signature}=evaluation;
    p.neural=signals;p.signature=signature;p.episodes=p.episodes||[];
    // Retrieve similar past situations for preferences and emotional response.
    const matches=p.episodes.map(e=>({...e,similarity:policy.similarity(signature,e.signature)}))
      .sort((a,b)=>b.similarity-a.similarity).slice(0,3);
    p.recalled=matches;
    const feedback=matches.length?matches.reduce((s,e)=>s+(e.ok?1:-1)*Math.max(0,e.similarity),0)/matches.length:0;
    p.mood=Math.max(0,Math.min(1,p.mood*.98+.02*(.5+feedback*.4)));
    p.stress=Math.max(0,Math.min(1,p.stress*.98+.02*(1-signals.recovery)));
    p.interest=Object.entries(signals).sort((a,b)=>b[1]-a[1])[0][0];
    p.lastEvaluation=t;
  }
  function recordEpisode(p,task,ok){
    if(!p.signature)return;
    p.episodes.push({task,ok,signature:p.signature.slice()});
    if(p.episodes.length>16)p.episodes.shift();
  }
  function tick(p,dt){
    p.hunger=Math.min(1,p.hunger+dt*.012);
    p.energy=Math.max(0,p.energy-dt*.008);
    p.social=Math.min(1,p.social+dt*.006);
  }
  function plan(p,places,people,homeX,t,scores=null,actions=[]){
    const nearest=(list)=>list.slice().sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    const home=places.find(s=>s.x===homeX)||places[0];
    const make=(goal,site,steps,other=null)=>({goal,x:site.x,site,steps,index:0,other});
    const offset=Math.floor(t/35)+p.id;
    // Emergencies interrupt ordinary needs. Neighbors with water respond first.
    const burning=nearest(places.filter(s=>s.fire>0&&s.water>0&&(s.reserved==null||s.reserved===p.id)));
    if(burning)burning.reserved=p.id;

    if(burning)return make("apagar fuego",burning,["extinguish"]);
    if(p.hunger>.72){
      const food=nearest(places.filter(s=>s.food>0));
      if(food)return make("comer",food,["eat"]);
    }
    if(p.energy<.24)return make("descansar",home,["rest"]);
    const friend=people.filter(q=>q.id!==p.id&&Math.abs(q.x-p.x)<75)
      .sort((a,b)=>(p.trust[b.id]||0)-(p.trust[a.id]||0)||Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    if(p.social>.78&&friend)return make("conversar",friend,["chat"],friend.id);
    const jobs=[];
    for(const site of places){
      const distance=Math.abs(site.x-p.x)/640;
      const add=(goal,steps,priority)=>{
        const task=steps[0],neural=scores?.[actions.indexOf(task)]||0;
        const recent=p.memory.slice(-3).filter(e=>e.event===task).length;
        jobs.push({site,goal,steps,priority:priority-distance*.45+neural*.12+(p.preferences[task]||0)*.2-recent*.05});
      };
      if(site.fire>0&&site.water>0)
        add("apagar fuego",["extinguish"],3+site.fire);
      if(site.damage>0&&site.wood>0)
        add("reparar",["repair"],.45+site.damage*.17+(p.job==="caretaker"||p.job==="carpenter"?.28:0));
      if(site.moisture<.35&&site.plants>0)
        add("regar",["water"],.35+(.35-site.moisture)+(p.job==="gardener"?.3:0));
      if(site.plants<5&&site.moisture>.3)
        add("plantar",["plant"],.25+(5-site.plants)*.04+(p.job==="gardener"?.25:0));
      if(site.food<5)
        add("preparar comida",["cook"],.3+(5-site.food)*.08+(p.job==="cook"?.3:0));
    }
    if(jobs.length){
      jobs.sort((a,b)=>b.priority-a.priority);
      const job=jobs[0];return make(job.goal,job.site,job.steps);
    }
    if(p.stock<1){
      const wood=nearest(places.filter(s=>s.wood>0));
      if(wood)return make("recoger madera",wood,["collect"]);
    }
    if(p.job==="artisan"&&friend&&p.stock>0)return make("regalo",home,["assemble","deliverGift"],friend.id);
    if(p.job==="carpenter"&&p.stock>0){
      const build=nearest(places.filter(s=>(s.built||0)<4));
      if(build)return make("construir",build,["assemble","build"]);
    }
    const leisure=[["decorate","decorar"],["read","leer"],["stargaze","mirar el cielo"],["walk","pasear"]];
    const value=a=>(scores?.[actions.indexOf(a)]||0)+(p.preferences[a]||0)
      +(p.recalled||[]).filter(e=>e.task===a).reduce((s,e)=>s+(e.ok?.04:-.06)*Math.max(0,e.similarity),0)
      -(p.memory.slice(-3).some(e=>e.event===a)?.18:0);
    leisure.sort((a,b)=>value(b[0])-value(a[0]));
    return make(leisure[0][1],home,[leisure[0][0]]);
  }
  function complete(p,task,site,people,t,other){
    if(!site)return false;
    let ok=true;
    switch(task){
      case "extinguish":if(site.fire>0&&site.water>0){site.water--;site.fire--;site.reserved=null;p.work++;
        if(site.fire===0){site.damage=Math.min(3,site.damage+1);site.extinguished=t;}
      }else ok=false;break;
      case "read":case "stargaze":case "walk":p.energy=Math.min(1,p.energy+.04);break;
      case "eat": if(site.food>0){site.food--;p.hunger=Math.max(0,p.hunger-.65);}else ok=false;break;
      case "rest":p.energy=Math.min(1,p.energy+.65);break;
      case "collect":if(site.wood>0){site.wood--;p.stock++;}else ok=false;break;
      case "assemble":if(p.stock>0){p.stock--;p.crafts++;}else ok=false;break;
      case "build":if(p.crafts>0&&(site.built||0)<4){p.crafts--;site.built=(site.built||0)+1;site.builtAt=t;p.work++;}else ok=false;break;
      case "cook":site.food=Math.min(12,site.food+2);p.work++;break;
      case "water":if(site.plants>0&&site.moisture<1){site.moisture=Math.min(1,site.moisture+.65);site.watered=t;p.work++;}else ok=false;break;
      case "plant":if(site.plants<8){site.plants++;site.moisture=Math.max(.4,site.moisture);site.planted=t;p.work++;}else ok=false;break;
      case "repair":if(site.damage>0&&site.wood>0){site.wood--;site.damage--;site.repaired=t;p.work++;}else ok=false;break;
      case "decorate":site.decor=Math.min(12,site.decor+1);p.work++;break;
      case "deliverGift":{
        const q=people.find(v=>v.id===other);
        if(p.crafts>0&&q&&Math.abs(q.x-p.x)<35){p.crafts--;p.trust[q.id]=Math.min(5,(p.trust[q.id]||0)+2);q.trust[p.id]=Math.min(5,(q.trust[p.id]||0)+2);remember(q,"receivedGift",t,p.id);q.pending="receivedGift";}
        else ok=false;
        break;
      }
      // A gift or a conversation strengthens the relationship with a real neighbor.
      case "chat":{
        const q=people.find(v=>v.id===other);
        if(q&&Math.abs(q.x-p.x)<35){p.trust[q.id]=Math.min(5,(p.trust[q.id]||0)+1);q.trust[p.id]=Math.min(5,(q.trust[p.id]||0)+1);p.social=Math.max(0,p.social-.6);remember(q,task,t,p.id);}
        else ok=false;
        break;
      }
      default:ok=false;
    }
    if(ok){p.mood=Math.min(1,p.mood+.025);p.stress=Math.max(0,p.stress-.025);}
    else {p.mood=Math.max(0,p.mood-.03);p.stress=Math.min(1,p.stress+.04);}
    remember(p,ok?task:"failed:"+task,t,other);recordEpisode(p,task,ok);return ok;
  }
  const lines={
    fire:["¡Hay fuego!","¡Necesitamos agua!","¡Al cubo de agua!"],
    damage:["Esa casa necesita arreglo.","Se rompió una tabla.","Avisaré al carpintero."],
    extinguish:["¡Agua aquí!","El fuego disminuye.","¡Protejamos la casa!","¡Más agua!","Ya casi está."],
    eat:["¡Qué rico!","Necesitaba comer."],rest:["Un descanso...","Recupero fuerzas."],
    collect:["Esta madera servirá.","Ya tengo material."],assemble:["Va tomando forma.","Casi terminado."],
    build:["¡Quedó firme!","Arreglemos la casa."],cook:["La comida está lista.","Huele delicioso."],
    water:["Un poco de agua.","Cuidemos las plantas.","La tierra estaba seca.","Así crecerán mejor."],plant:["Aquí crecerá algo.","Una planta más."],
    repair:["Esto necesita arreglo.","Ya está reparado.","La pared quedó firme.","Una tabla menos por reparar.","El techo aguanta bien."],decorate:["¡Qué bonito!","Una luz más."],
    receivedGift:["¡Gracias por el regalo!","¡Qué detalle!","Lo guardaré con cariño.","Me encantó la sorpresa."],chat:["¿Cómo estás?","Qué gusto verte.","¿Cómo van tus proyectos?","¿Necesitas ayuda?","Bonita tarde, vecino."],deliverGift:["¡Es para ti!","Te traje un regalo."]
  };
  function dialogue(p,task,t){
    const options=lines[task];if(!options)return null;
    if(t-p.lastSpoken<(task==="fire"?3:14))return null;
    const contextual=p.interest==="social"&&task==="chat"?["Me alegra verte.","¿Cómo va tu día?"]:
      p.interest==="craft"&&task==="repair"?["La casa quedará firme.","Necesito ajustar esta tabla."]:
      p.mood<.35&&task==="rest"?["Necesito calma.","Me siento cansado."]:
      p.forecast==="food"&&task==="cook"?["Falta comida, cocinaré.","Preparemos provisiones."]:
      task==="chat"&&Object.keys(p.trust).length?["Qué gusto verte otra vez.","Hola, amigo."]:options;
    const variants=contextual.filter(s=>s!==p.lastLine&&!(p.said||[]).includes(s));
    const choices=variants.length?variants:contextual.filter(s=>s!==p.lastLine);
    if(!choices.length)return null;
    const line=choices[(p.style+p.work+Math.floor(t/14))%choices.length];
    p.said=[...(p.said||[]),line].slice(-3);
    if(line===p.lastLine)return null;
    p.lastLine=line;p.lastSpoken=t;return line;
  }
  return {person,sites,replenish,incidents,reflect,interpret,tick,plan,complete,dialogue,titles};
});
