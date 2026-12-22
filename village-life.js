(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillageLife=factory();})(globalThis,function(){
  const jobs=["carpenter","gardener","cook","artisan","caretaker"];
  const titles={carpenter:"Carpintero",gardener:"Jardinero",cook:"Cocinero",artisan:"Artesano",caretaker:"Cuidador"};
  function person(id){
    return {id,job:jobs[id%jobs.length],hunger:(id%7)/10,energy:.65+(id%4)*.08,
      social:.25+(id%5)*.12,stock:0,crafts:0,trust:{},memory:[],plan:null,activity:null,
      lastLine:"",lastSpoken:-100,work:0,mood:.6,stress:.1,preferences:{},forecast:null,style: id%3};
  }
  function sites(homes){
    return homes.map((h,i)=>({x:h.x,wood:4+i%3,food:4+i%4,plants:2,damage:1+i%3,decor:0}));
  }
  function remember(p,event,t,other=null){
    p.memory.push({event,t,other});if(p.memory.length>12){p.memory.shift();p.feedbackIndex=Math.max(0,(p.feedbackIndex||0)-1);}
  }
  function replenish(places,dt){
    for(const s of places){
      s.growth=(s.growth||0)+dt;
      if(s.growth>=30){s.growth%=30;s.wood=Math.min(8,s.wood+1);s.food=Math.min(12,s.food+Math.floor(s.plants/2));}
    }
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
    if(p.forecast==="food"&&p.job==="cook"){
      const food=nearest(places.filter(s=>s.food<6));
      if(food)return make("preparar comida",food,["cook"]);
    }
    if(p.hunger>.72){
      const food=nearest(places.filter(s=>s.food>0));
      if(food)return make("comer",food,["eat"]);
    }
    if(p.energy<.24)return make("descansar",home,["rest"]);
    const friend=people.filter(q=>q.id!==p.id&&Math.abs(q.x-p.x)<75)
      .sort((a,b)=>(p.trust[b.id]||0)-(p.trust[a.id]||0)||Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    if(p.social>.78&&friend)return make("conversar",friend,["chat"],friend.id);
    if(p.job==="gardener"){
      const garden=places.filter(s=>s.plants<8);
      if(garden.length)return make("cuidar plantas",garden[offset%garden.length],["water","plant"]);
    }
    if(p.job==="cook"){
      const food=nearest(places.filter(s=>s.food<6))||home;
      if(food.food<12)return make("preparar comida",food,["cook"]);
    }
    if(p.job==="caretaker"){
      const damaged=nearest(places.filter(s=>s.damage>0));
      return make("reparar",damaged||home,damaged?["repair"]:["decorate"]);
    }
    if(p.stock<1){
      const wood=nearest(places.filter(s=>s.wood>0));
      if(wood)return make("recoger madera",wood,["collect"]);
    }
    if(p.job==="artisan"&&friend)return make("regalo",home,["assemble","deliverGift"],friend.id);
    const damaged=nearest(places.filter(s=>s.damage>0));
    if(damaged)return make("construir",damaged,["assemble","build"]);
    if(friend&&p.job==="artisan")return make("regalo",home,["assemble","deliverGift"],friend.id);
    if(home.wood<4)return make("reponer madera",nearest(places.filter(s=>s.wood>0))||home,["collect"]);
    const leisure=[["decorate","decorar"],["read","leer"],["stargaze","mirar el cielo"],["walk","pasear"]];
    const value=a=>(scores?.[actions.indexOf(a)]||0)+(p.preferences[a]||0)-(p.memory.slice(-3).some(e=>e.event===a)?.18:0);
    leisure.sort((a,b)=>value(b[0])-value(a[0]));
    return make(leisure[0][1],home,[leisure[0][0]]);
  }
  function complete(p,task,site,people,t,other){
    if(!site)return false;
    let ok=true;
    switch(task){
      case "read":case "stargaze":case "walk":p.energy=Math.min(1,p.energy+.04);break;
      case "eat": if(site.food>0){site.food--;p.hunger=Math.max(0,p.hunger-.65);}else ok=false;break;
      case "rest":p.energy=Math.min(1,p.energy+.65);break;
      case "collect":if(site.wood>0){site.wood--;p.stock++;}else ok=false;break;
      case "assemble":if(p.stock>0){p.stock--;p.crafts++;}else ok=false;break;
      case "build":if(p.crafts>0){p.crafts--;site.damage=Math.max(0,site.damage-1);p.work++;}else ok=false;break;
      case "cook":site.food=Math.min(12,site.food+2);p.work++;break;
      case "water":site.plants=Math.min(8,site.plants+1);break;
      case "plant":site.plants=Math.min(8,site.plants+1);p.work++;break;
      case "repair":site.damage=Math.max(0,site.damage-1);p.work++;break;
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
    remember(p,ok?task:"failed:"+task,t,other);return ok;
  }
  const lines={
    eat:["¡Qué rico!","Necesitaba comer."],rest:["Un descanso...","Recupero fuerzas."],
    collect:["Esta madera servirá.","Ya tengo material."],assemble:["Va tomando forma.","Casi terminado."],
    build:["¡Quedó firme!","Arreglemos la casa."],cook:["La comida está lista.","Huele delicioso."],
    water:["Un poco de agua.","Cuidemos las plantas."],plant:["Aquí crecerá algo.","Una planta más."],
    repair:["Esto necesita arreglo.","Ya está reparado."],decorate:["¡Qué bonito!","Una luz más."],
    receivedGift:["¡Gracias por el regalo!","¡Qué detalle!"],chat:["¿Cómo estás?","Qué gusto verte."],deliverGift:["¡Es para ti!","Te traje un regalo."]
  };
  function dialogue(p,task,t){
    const options=lines[task];if(!options)return null;
    if(t-p.lastSpoken<14)return null;
    const contextual=p.mood<.35&&task==="rest"?["Necesito calma.","Me siento cansado."]:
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
  return {person,sites,replenish,reflect,tick,plan,complete,dialogue,titles};
});
