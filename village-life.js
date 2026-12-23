(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillageLife=factory();})(globalThis,function(){
  const jobs=["carpenter","gardener","cook","artisan","caretaker"];
  const titles={carpenter:"Carpintero",gardener:"Jardinero",cook:"Cocinero",artisan:"Artesano",caretaker:"Cuidador"};
  function person(id){
    return {id,job:jobs[id%jobs.length],hunger:(id%7)/10,energy:.65+(id%4)*.08,
      social:.25+(id%5)*.12,stock:0,crafts:0,trust:{},memory:[],plan:null,activity:null,
      assignments:0,failures:0,skills:{},lastGoal:null,helped:0,
      lastLine:"",lastSpoken:-100,work:0,mood:.6,stress:.1,preferences:{},forecast:null,style: id%3};
  }
  function sites(homes){
    return homes.map((h,i)=>({x:h.x,wood:4+i%3,food:4+i%4,water:4,plants:2+i%3,moisture:.25+(i%4)*.15,damage:0,scorch:0,decor:0,light:1,shop:i%3===0?{stock:6,visits:0,sales:0}:null}));
  }
  function remember(p,event,t,other=null){
    p.memory.push({event,t,other});if(p.memory.length>12){p.memory.shift();p.feedbackIndex=Math.max(0,(p.feedbackIndex||0)-1);}
  }
  function replenish(places,dt){
    for(const s of places){
      s.light=Math.max(0,(s.light??1)-dt*.0008);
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
  function receivePlayerGift(p,t){
    p.gifts=(p.gifts||0)+1;p.mood=Math.min(1,p.mood+.2);
    p.stress=Math.max(0,p.stress-.15);p.annoyance=0;p.touches=0;
    p.lastTouch=-100;p.pending=null;
    remember(p,"receivedGift",t,"player");
    return ["¡Gracias por el regalo!","¡Qué bonito regalo!","¡Qué detalle!"][p.gifts%3];
  }
  function touch(p,t){
    if(t-(p.lastTouch??-100)<1.5)return null;
    const recent=t-(p.lastTouch??-100)<12;
    p.touches=recent?(p.touches||0)+1:1;p.lastTouch=t;
    const tolerance=.12+(p.id%5)*.04;
    p.annoyance=Math.max(0,Math.min(1,(p.annoyance||0)+tolerance));
    p.mood=Math.max(0,p.mood-.07);p.stress=Math.min(1,p.stress+.06);
    remember(p,"touched",t);
    if(p.annoyance>.65||p.touches>=4)return {line:"¡DEJA DE TOCARME!",angry:true};
    if(p.annoyance>.32)return {line:p.id%2?"¡Ya basta!":"¡Oye, ten cuidado!",angry:true};
    return {line:p.id%2?"¿Qué pasa?":"¡Eh, hola!",angry:false};
  }
  function tick(p,dt){
    p.anger=Math.max(0,(p.anger||0)-dt*.025);
    p.hunger=Math.min(1,p.hunger+dt*.012);
    p.energy=Math.max(0,p.energy-dt*.008);
    p.social=Math.min(1,p.social+dt*.006);
    p.annoyance=Math.max(0,(p.annoyance||0)-dt*.012);
  }
  function release(p){
    if(p.plan&&p.plan.site&&p.plan.site.worker===p.id)p.plan.site.worker=null;
  }
  function viable(p,plan){
    if(!plan||!plan.site)return false;
    const s=plan.site,task=plan.steps[plan.index];
    if(task!=="waitGather"&&s.worker!=null&&s.worker!==p.id&&s.id===undefined)return false;
    switch(task){
      case "repair":case "patchRoof":case "inspectRoof":return s.damage>0;
      case "extinguish":return s.fire>0;
      case "fetchWater":return s.fire>0||s.water<2;
      case "shareFood":return !!s.shop&&s.shop.stock>0;
      case "restockFood":return s.shop?s.shop.stock<8:s.food<12;
      case "water":case "tendDry":return s.plants>0&&s.moisture<1;
      case "light":return s.light<1;
      case "eat":return s.food>0;
      case "collect":return s.wood>0;
      default:return true;
    }
  }
  function plan(p,places,people,homeX,t,scores=null,actions=[]){
    const nearest=(list)=>list.slice().sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    const home=places.find(s=>s.x===homeX)||places[0];
    const make=(goal,site,steps,other=null)=>{
      if(site.id===undefined)site.worker=p.id;
      p.lastGoal=goal;p.assignments++;
      return {goal,x:site.x,site,steps,index:0,other};
    };
    const offset=Math.floor(t/35)+p.id;
    // Disputes affect the simulated cottage only, and can be repaired.
    const rival=people.find(q=>q.id>p.id&&Math.abs(q.x-p.x)<10
      &&q.stress>.7&&p.stress>.7&&(p.trust[q.id]||0)<1);
    if(rival&&t-(p.lastDispute??-100)>45&&t-(rival.lastDispute??-100)>45){
      const site=nearest(places);
      if(site&&Math.abs(site.x-p.x)<25){
        site.damage=Math.min(3,site.damage+1);site.scuffleAt=t;
        p.lastDispute=rival.lastDispute=t;
        p.stress=Math.max(0,p.stress-.2);rival.stress=Math.max(0,rival.stress-.2);
        remember(p,"dispute",t,rival.id);remember(rival,"dispute",t,p.id);
        p.pending="dispute";rival.pending="dispute";
      }
    }
    // Emergencies interrupt ordinary needs. Neighbors with water respond first.
    const burning=nearest(places.filter(s=>s.fire>0&&s.water>0&&(s.reserved==null||s.reserved===p.id)));
    if(burning){
      // Emergency work takes precedence over an ordinary job.
      if(burning.worker!=null&&burning.worker!==p.id){
        const worker=people.find(q=>q.id===burning.worker);
        if(worker){release(worker);worker.plan=null;}
      }
    }
    if(burning)burning.reserved=p.id;

    if(burning)return make("apagar fuego",burning,["extinguish"]);
    // A dry burning cottage needs water before the fire can be extinguished.
    const dryFire=nearest(places.filter(s=>s.fire>0&&s.water<=0&&(s.reserved==null||s.reserved===p.id)));
    if(dryFire){
      dryFire.reserved=p.id;
      return make("llevar agua al fuego",dryFire,["fetchWater","extinguish"]);
    }
    if(p.paused)return null;
    if(p.directive==="gatherStay"&&p.mealSite){
      const site=p.mealSite;
      if(Math.abs(p.x-(site.x+(p.id%9-4)*3))>3||t<(p.gatherUntil||0))
        return {goal:"reunión",x:site.x,site,steps:["waitGather"],index:0,other:null};
      p.directive=null;p.mealSite=null;
    }
    // Player requests become goals, subject to available resources.
    if(p.directive){
      const request=p.directive;p.directive=null;
      if(request==="gatherMeal"&&p.mealSite){
        const site=p.mealSite;p.mealSite=null;
        return {goal:"reunirse a comer",x:site.x,site,steps:["eat"],index:0,other:null};
      }
      const site=nearest(places.filter(s=>request==="repair"?s.damage>0&&(s.wood>0||p.stock>0):
        request==="water"?s.plants>0&&s.moisture<1:
        request==="light"?s.light<1:true));
      if(site&&["repair","water","light","cook","plant","rest"].includes(request)){
        return make("petición del visitante",site,[request]);
      }
    }
    if(p.hunger>.72){
      const shop=nearest(places.filter(s=>s.shop&&s.shop.stock>0));
      if(shop&&Math.abs(shop.x-p.x)<70)return make("comprar comida",shop,["shareFood"]);
      const food=nearest(places.filter(s=>s.food>0));
      if(food)return make("comer",food,["eat"]);
    }
    if(p.energy<.24)return make("descansar",home,["rest"]);
    const friend=people.filter(q=>q.id!==p.id&&Math.abs(q.x-p.x)<75)
      .sort((a,b)=>(p.trust[b.id]||0)-(p.trust[a.id]||0)||Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    if(p.social>.78&&friend)return make("conversar",friend,["chat"],friend.id);
    for(const site of places){
      if(site.worker!=null){
        const worker=people.find(q=>q.id===site.worker);
        if(!worker||(!worker.plan&&worker!==p))site.worker=null;
      }
    }
    const jobs=[];
    const wood=nearest(places.filter(s=>s.wood>0));
    for(const site of places){
      const distance=Math.abs(site.x-p.x)/640;
      const values=globalThis.VillageAgent&&globalThis.VillageValues
        ?globalThis.VillageAgent.evaluate(p,site,globalThis.VillageValues,
          people.filter(q=>q!==p&&Math.abs(q.x-site.x)<30).length):null;
      const add=(goal,steps,priority)=>{
        if(site.worker!=null&&site.worker!==p.id)return;
        const task=steps[0],neural=scores?.[actions.indexOf(task)]||0;
        const signal=task==="repair"?p.neural?.craft:task==="water"||task==="plant"?p.neural?.care:
          task==="cook"?p.neural?.recovery:p.neural?.curiosity;
        const recent=p.memory.slice(-4).filter(e=>e.event===task).length;
        const skill=p.skills[task]||0;
        const recalled=(p.recalled||[]).filter(e=>e.task===task)
          .reduce((sum,e)=>sum+(e.ok?1:-1)*Math.max(0,e.similarity),0);
        const confidence=Math.max(0,Math.min(1,neural));
        const repeated=p.lastGoal===goal?.08:0;
        const valueKey=({patchRoof:"repair",inspectRoof:"repair",tendDry:"water",prepareMeal:"cook",
          restockFood:"restock",shareFood:"shareFood",carryWater:"water",fetchWater:"water"})[task]||task;
        const learned=values?.[valueKey]??0;
        jobs.push({site,goal,steps,priority:priority-distance*.65+confidence*.45+
          Math.max(-.2,Math.min(.4,learned*.16))+
          (signal||0)*.18+(p.preferences[task]||0)*.25+skill*.12+
          Math.max(-.2,Math.min(.2,recalled*.08))-recent*.06-repeated});
      };
      if(site.shop&&site.shop.stock<3&&p.job==="cook")
        add("abastecer tienda",["restockFood"],.8);
      if(site.shop&&site.shop.stock>0&&p.hunger>.45)
        add("comprar comida",["shareFood"],.85);
      if(site.fire>0&&site.water>0)
        add("apagar fuego",["extinguish"],3+site.fire);
      if(site.damage>0&&t>=(site.repairAfter||0)&&site.wood>0&&p.job==="carpenter")
        add("reparar",["inspectRoof","patchRoof"],.7+site.damage*.15);
      if(site.light<.5&&p.job==="caretaker")add("encender luz",["light"],.72);
      if(site.water<2)add("buscar agua",["carryWater"],.75);
      if(site.damage>0&&site.wood===0&&p.stock===0&&wood)
        add("buscar madera",["collect"],.65+site.damage*.12);
      if(site.moisture<.25&&site.plants>0)add("cuidar jardín",["tendDry"],.65+(p.job==="gardener"?.2:0));
      if(site.food<4)add("preparar comida",["prepareMeal"],.6+(p.job==="cook"?.3:0));
      if(site.wood<2)add("revisar provisiones",["inspectStock"],.45);
      if(site.damage>0&&t>=(site.repairAfter||0)&&site.wood>0)add("inspeccionar techo",["inspectRoof","repair"],.42+site.damage*.12);
      if(site.water<2)add("reponer agua",["fetchWater"],.6+(p.job==="gardener"?.2:0));
      if(site.food<3&&p.job==="cook")add("reponer comida",["restockFood"],.75);
      if(site.moisture<.25&&p.job==="gardener")add("revisar jardín",["checkGarden","water"],.72);
      if(site.damage>1&&t>=(site.repairAfter||0)&&p.job==="caretaker")add("pedir ayuda",["signalHelp","repair"],.8);
      if(site.damage>0&&t>=(site.repairAfter||0)&&(site.wood>0||p.stock>0)){
        const steps=["repair"];
        add("reparar",steps,.45+site.damage*.17+(p.job==="caretaker"||p.job==="carpenter"?.28:0));
      }
      if(site.moisture<.35&&site.plants>0)
        add("regar",["water"],.35+(.35-site.moisture)+(p.job==="gardener"?.3:0));
      if(site.plants<5&&site.moisture>.3)
        add("plantar",["plant"],.25+(5-site.plants)*.04+(p.job==="gardener"?.25:0));
      if(site.shop&&site.shop.stock<6&&p.stock>0)
        add("reponer tienda",["restockFood"],.65);
      if(site.decor<6&&p.job==="artisan")
        add("decorar la plaza",["decorate"],.6);
      if(site.wood<3&&p.stock>0)
        add("guardar madera",["useStock"],.55);
      if(site.food<5)
        add("preparar comida",["cook"],.3+(5-site.food)*.08+(p.job==="cook"?.3:0));
    }
    if(jobs.length){
      // Avoid immediately retrying a recently failed task at the same site.
      for(const job of jobs){
        if(p.lastFailure&&t-p.lastFailure.t<12&&p.lastFailure.task===job.steps[0])job.priority-=.45;
      }
      jobs.sort((a,b)=>b.priority-a.priority);
      const job=jobs[0];return make(job.goal,job.site,job.steps);
    }
    if((p.tools||0)<1&&p.job==="carpenter")return make("preparar herramientas",home,["prepareTools"]);
    if(p.stock<1){
      if(wood)return make("recoger madera",wood,["collect"]);
    }
    if(friend&&Math.abs(friend.x-p.x)<25&&p.job==="carpenter"&&(p.skills.repair||0)>(friend.skills.repair||0)+.2)
      return make("enseñar",friend,["teachCraft"],friend.id);
    if(friend&&Math.abs(friend.x-p.x)<25&&(p.tools||0)>1&&(friend.tools||0)<1)
      return make("compartir herramientas",friend,["shareTools"],friend.id);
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
      case "waitGather":break;
      case "light":site.light=1;site.litAt=t;p.work++;break;
      case "inspectStock":site.checkedStock=t;p.work++;break;
      case "coordinate":site.coordinated=t;p.helped++;break;
      case "carryWater":site.water=Math.min(5,site.water+2);p.work++;break;
      case "patchRoof":if(t>=(site.repairAfter||0)&&site.damage>0&&(site.wood>0||p.stock>0)){
        if(site.wood>0)site.wood--;else p.stock--;
        site.damage--;site.repaired=t;p.work++;
        if(!site.damage)site.scorch=0;
      }else ok=false;break;
      case "tendDry":if(site.plants>0){site.moisture=Math.min(1,site.moisture+.65);site.watered=t;p.work++;}else ok=false;break;
      case "prepareMeal":site.food=Math.min(12,site.food+3);p.work++;break;
      case "repairTools":p.tools=Math.min(3,(p.tools||0)+1);p.work++;break;
      case "shareTools":{
        const q=people.find(v=>v.id===other);
        if(p.tools>1&&q&&Math.abs(q.x-p.x)<35&&(q.tools||0)<3){
          p.tools--;q.tools=(q.tools||0)+1;p.helped++;p.work++;
        }else ok=false;
        break;
      }
      case "inspectRoof":if(site.damage>0){site.inspected=t;p.work++;}else ok=false;break;
      case "fetchWater":site.water=Math.min(5,site.water+2);p.work++;break;
      case "shareFood":
        if(site.shop&&site.shop.stock>0){site.shop.stock--;site.shop.sales++;site.shop.visits++;
          p.hunger=Math.max(0,p.hunger-.5);}
        else if(p.stock>0){p.stock--;site.food=Math.min(12,site.food+1);}else ok=false;break;
      case "signalHelp":site.helpAt=t;p.work++;break;
      case "prepareTools":p.tools=Math.min(3,(p.tools||0)+1);p.work++;break;
      case "checkGarden":site.checked=t;p.work++;break;
      case "teachCraft":{
        const q=people.find(v=>v.id===other);
        if(q&&Math.abs(q.x-p.x)<35){
          q.skills.repair=Math.min(1,(q.skills.repair||0)+.12);
          p.helped++;p.work++;
        }else ok=false;
        break;
      }
      case "restockFood":
        if(site.shop)site.shop.stock=Math.min(8,site.shop.stock+3);
        else site.food=Math.min(12,site.food+3);
        p.work++;break;
      case "extinguish":if(site.fire>0&&site.water>0){site.water--;site.fire--;site.reserved=null;p.work++;
        if(site.fire===0){site.damage=Math.min(3,site.damage+1);site.scorch=Math.max(site.scorch||0,1);site.extinguished=t;site.repairAfter=Math.max(site.repairAfter||0,t+10);}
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
      case "useStock":if(p.stock>0){site.wood++;p.stock--;}else ok=false;break;
      case "repair":if(t>=(site.repairAfter||0)&&site.damage>0&&(site.wood>0||p.stock>0)){
        if(site.wood>0)site.wood--;else p.stock--;
        site.damage--;site.repaired=t;p.work++;
        if(!site.damage)site.scorch=0;
      }else ok=false;break;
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
    const skill=p.skills[task]||0;
    p.skills[task]=Math.max(0,Math.min(1,skill+(ok?.035:-.06)));
    if(!ok){p.failures++;p.lastFailure={task,t};}
    else if(task==="repair"||task==="extinguish")p.helped++;
    if(ok){p.mood=Math.min(1,p.mood+.025);p.stress=Math.max(0,p.stress-.025);}
    else {p.mood=Math.max(0,p.mood-.03);p.stress=Math.min(1,p.stress+.04);}
    remember(p,ok?task:"failed:"+task,t,other);recordEpisode(p,task,ok);return ok;
  }
  const lines={
    dispute:["¡Cuidado con la pared!","¡Necesitamos espacio!","¡Vamos a repararla!"],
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
    const contextual=p.failures>2&&task==="rest"?["Necesito pensar otro plan.","Intentaré ayudar de otra forma."]:
      p.helped>2&&task==="repair"?["Ya conozco estas casas.","Podemos arreglarla juntos."]:
      p.interest==="social"&&task==="chat"?["Me alegra verte.","¿Cómo va tu día?"]:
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
  function interact(p,kind,text="",t=0){
    const clean=String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    if(kind==="command"){
      if(/\b(dia|amanecer|soleado)\b/.test(clean))return {line:"¡Que salga el sol!",command:"day"};
      if(/\b(noche|oscurecer|luna)\b/.test(clean))return {line:"¡Que llegue la noche!",command:"night"};
      if(/\b(nieve|nevada|nevar)\b/.test(clean))return {line:"¡Que nieve!",command:"snow"};
      if(/\b(despejado|despeja|calma)\b/.test(clean))return {line:"¡Cielo despejado!",command:"clear"};
      if(/\b(reparar|repara|arregla)\b/.test(clean))return {line:"Voy a reparar la pantalla.",command:"repair"};
      if(/\b(luces|ilumina)\b/.test(clean))return {line:"¡Encendamos las luces!",command:"lights"};
      return {line:"Puedo cambiar el día, la noche, la nieve o las luces.",command:null};
    }
    if(kind==="hit"||kind==="insult"){
      p.anger=Math.min(1,(p.anger||0)+(kind==="hit"?.38:.24));
      p.mood=Math.max(0,p.mood-.08);p.stress=Math.min(1,p.stress+.12);
      remember(p,kind,t,"player");
      return {line:p.anger>.65?"¡Ya basta!":"¡Oye, cuidado!",angry:p.anger>.45,
        throwItem:p.anger>.65,crack:p.anger>.85};
    }
    const requests=[
      [/\b(repara|reparar|arregla)\b/,"repair"],[/\b(riega|regar)\b/,"water"],
      [/\b(enciende|ilumina)\b/,"light"],[/\b(cocina|cocinar)\b/,"cook"],
      [/\b(planta|plantar)\b/,"plant"],[/\b(descansa|descansar)\b/,"rest"]
    ];
    for(const [pattern,task] of requests)if(pattern.test(clean)){
      p.directive=task;remember(p,"request:"+task,t,"player");
      return {line:"Intentaré hacerlo.",angry:false};
    }
    const question=/que|como|quien/.test(clean);
    remember(p,"conversation",t,"player");
    let reply="¡Hola, vecino!";
    if(/como estas|que tal/.test(clean))reply=p.energy<.3?"Estoy cansado.":p.hunger>.7?"Tengo hambre.":p.mood>.65?"¡Estoy muy bien!":"Estoy tranquilo.";
    else if(/que haces|en que trabajas/.test(clean))reply=p.plan?"Estoy en una tarea de "+p.plan.goal+".":"Estoy buscando trabajo.";
    else if(/quien eres|como te llamas/.test(clean))reply="Soy "+titles[p.job].toLowerCase()+" del pueblo.";
    else if(/recuerdas|recuerdo/.test(clean))reply=p.memory.length?"Recuerdo mis últimas tareas.":"Todavía tengo pocos recuerdos.";
    else if(question)reply="Puedo ayudar a reparar, regar o cocinar.";
    return {line:(p.anger||0)>.4?"Necesito calmarme.":reply,angry:false};
  }
  return {person,sites,replenish,incidents,reflect,interpret,receivePlayerGift,touch,interact,tick,plan,release,viable,complete,dialogue,titles};
});
