(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillageSpeech=factory();})(globalThis,function(){
  const phrases={
    inspectRoof:["Revisaré el techo","Hay una tabla floja"],
    fetchWater:["Traeré agua para el jardín","Ya tenemos más agua"],
    shareFood:["Compartiré la comida","Hay provisiones para todos"],
    signalHelp:["Necesito ayuda con esta casa","Vecinos, ayúdenme aquí"],
    prepareTools:["Prepararé mis herramientas","Mis herramientas están listas"],
    checkGarden:["Revisaré la tierra","Estas plantas necesitan cuidado"],
    teachCraft:["Te enseñaré a fabricar una pieza","Así se ajusta la tabla"],
    restockFood:["Prepararé más provisiones","La despensa tiene comida"],
    repair:["Revisaré las tablas de esta casa","El techo necesita un arreglo","Una tabla más y estará firme","Ya terminé de reparar la pared"],
    extinguish:["Necesito agua para apagar el fuego","El fuego está bajando","Traigan más agua a la casa"],
    fire:["¡Hay fuego en esa casa!","¡Necesitamos agua aquí!"],
    damage:["Una casa necesita reparación","Avisaré al carpintero"],
    water:["La tierra está seca, traeré agua","Estas plantas necesitan agua","La tierra ya está húmeda"],
    plant:["Aquí crecerá una planta nueva","Voy a plantar junto a la casa"],
    cook:["Prepararé comida para los vecinos","La comida ya está lista"],
    eat:["Tenía hambre, esto ayudará","Qué rica está la comida"],
    rest:["Necesito descansar un poco","Ya recupero mis fuerzas"],
    collect:["Voy a recoger madera","Esta madera servirá para construir"],
    assemble:["Estoy preparando las piezas","La pieza está casi terminada"],
    build:["La jardinera está terminada","Quedó firme esta construcción"],
    decorate:["Una luz más para la fiesta","Qué bonita quedó la decoración"],
    chat:["¿Cómo va tu día?","¿En qué estás trabajando?","¿Necesitas ayuda?"],
    deliverGift:["Preparé este regalo para ti","Espero que te guste"],
    receivedGift:["Gracias por el regalo","Qué detalle tan bonito"],
    touched:["¿Qué pasa?","Por favor, déjame trabajar","¡Deja de tocarme!"]
  };
  const starts=["","Vecino, ","Por aquí, ","Un momento, "];
  const clauses={
    repair:["Revisaré la pared","Necesito madera","El techo necesita un arreglo"],
    water:["La tierra está seca","Traeré agua","Las plantas necesitan agua"],
    cook:["Prepararé comida","Hay vecinos con hambre","La comida ya está lista"],
    chat:["Qué gusto verte","Cómo va tu día","Necesitas ayuda"],
    extinguish:["Necesitamos agua","El fuego está bajando","Voy a apagar el fuego"],
    rest:["Estoy cansado","Necesito descansar","Ya recupero mis fuerzas"]
  };
  const endings=["","Necesito ayuda","Todo estará bien","Voy a intentarlo","Ya casi termino"];
  function combinations(task){
    const parts=clauses[task]||[];
    return parts.flatMap(a=>endings.filter(b=>b&&b!==a).map(b=>a+". "+b+"."));
  }
  function corpus(){
    return Object.entries(phrases).flatMap(([task,lines])=>[...lines,...combinations(task)].map(text=>({task,text})));
  }
  function tokens(s){return s.toLowerCase().replace(/[¡!¿?,.]/g,"").split(/\s+/).filter(Boolean);}
  function contextual(p,task,t,context={},model=null){
    if(t-(p.lastSpoken??-100)<(task==="fire"?3:12))return null;
    const house=Number.isInteger(context.house)?context.house+1:null;
    const place=house?"la casa "+house:"esta casa";
    const variants={
      repair:["Revisar� "+place+" antes de seguir.","Necesito madera para "+place+".",
        "Ya casi termino el arreglo de "+place+"."],
      extinguish:["�Agua para "+place+"!","El fuego de "+place+" sigue activo.","Voy a apagar las llamas."],
      water:["La tierra necesita agua aqu�.","Regar� las plantas de esta zona."],
      cook:["Preparar� comida para los vecinos.","Hay que revisar las provisiones."],
      chat:["�C�mo va tu trabajo?","�Necesitas que te ayude?","�C�mo te encuentras hoy?"],
      rest:["Necesito descansar un momento.","Recuperar� fuerzas aqu�."],
      shareFood:["Voy a revisar la comida de la tienda.","Quedan provisiones para compartir."],
      restockFood:["Repondr� las provisiones de la tienda.","Voy a llenar los estantes."]
    }[task];
    if(!variants)return null;
    const recent=p.spoken||[];
    const choices=variants.filter(v=>!recent.includes(v));
    const pool=choices.length?choices:variants.filter(v=>v!==recent.at(-1));
    // Rank contextual variants with the trained language model when available.
    const ranked=pool.map((line,index)=>{
      let prev=0,total=0,count=0;
      if(model?.context?.[task])for(const word of tokens(line)){
        const id=model.vocab.indexOf(word);
        if(id<0){prev=0;continue;}
        const h=model.emb[prev].map((v,k)=>Math.tanh(v+model.context[task][k]));
        const logits=model.out.map((w,j)=>w.reduce((sum,v,k)=>sum+v*h[k],model.bias[j]));
        const max=Math.max(...logits);
        total+=logits[id]-max-Math.log(logits.reduce((n,z)=>n+Math.exp(z-max),0));
        count++;prev=id;
      }
      return {line,score:count?total/count:0,index};
    }).sort((a,b)=>b.score-a.score);
    const line=ranked[((p.id||0)+Math.floor(t/12))%ranked.length].line;
    p.spoken=[...recent,line].slice(-5);p.lastSpoken=t;
    return line;
  }
  function generate(p,task,t,model,context={}){
    const contextualLine=contextual(p,task,t,context,model);
    if(contextualLine)return contextualLine;
    const base=phrases[task];
    if(!base||!model?.context[task])return null;
    if(t-(p.lastSpoken??-100)<(task==="fire"?3:12))return null;
    // Mix compatible clauses using the trained vocabulary and score each path.
    const paths=[...base,...combinations(task)].map(tokens);
    if(task==="repair"&&context.damage>1)paths.push(tokens("Esta pared necesita varios arreglos"));
    if(task==="chat"&&Object.keys(p.trust||{}).length)paths.push(tokens("Qué gusto verte de nuevo vecino"));
    let beams=[{ids:[],words:[],score:0,paths}];
    for(let step=0;step<16;step++){
      const next=[];
      for(const beam of beams){
        if(beam.done){next.push(beam);continue;}
        const prev=beam.ids.at(-1)||0;
        const h=model.emb[prev].map((v,k)=>Math.tanh(v+model.context[task][k]));
        const logits=model.out.map((w,j)=>w.reduce((s,v,k)=>s+v*h[k],model.bias[j]));
        const max=Math.max(...logits),norm=max+Math.log(logits.reduce((s,v)=>s+Math.exp(v-max),0));
        const options=new Set(beam.paths.map(path=>path[step]||"</s>"));
        for(const word of options){
          const id=model.vocab.indexOf(word);if(id<0)continue;
          const done=word==="</s>",words=done?beam.words:[...beam.words,word];
          const remaining=beam.paths.filter(path=>(path[step]||"</s>")===word);
          let score=beam.score+logits[id]-norm;
          if(done&&p.spoken?.includes(words.join(" ")))score-=8;
          next.push({ids:[...beam.ids,id],words,score,paths:remaining,done});
        }
      }
      beams=next.sort((a,b)=>b.score/(b.words.length+1)-a.score/(a.words.length+1)).slice(0,8);
      if(beams.every(b=>b.done))break;
    }
    const best=beams.find(b=>b.done);if(!best)return null;
    const raw=best.words.join(" ");
    const original=base.find(line=>tokens(line).join(" ")===raw);
    const line=original||raw.charAt(0).toUpperCase()+raw.slice(1)+".";
    p.spoken=[...(p.spoken||[]),raw].slice(-5);p.lastSpoken=t;
    return line;
  }
  // Rank grounded answer variants with the trained token model. Counts come
  // from the live simulator and are never inferred from the language model.
  function answer(order,result,model){
    const fallback=result.line||order.line;
    if(!model?.context?.chat||!fallback)return fallback;
    let variants=[fallback];
    if(order.type==="status"){
      variants.push("He revisado el pueblo. "+fallback,"Este es el estado actual. "+fallback);
    }else if(result.affected>0&&!["help","sequence"].includes(order.type)){
      variants.push(fallback+" Hay trabajo en el pueblo.");
    }
    const score=line=>{
      let prev=0,total=0,count=0;
      for(const word of tokens(line)){
        const id=model.vocab.indexOf(word);
        if(id<0){prev=0;continue;}
        const h=model.emb[prev].map((v,k)=>Math.tanh(v+model.context.chat[k]));
        const logits=model.out.map((w,j)=>w.reduce((v,a,k)=>v+a*h[k],model.bias[j]));
        const max=Math.max(...logits);
        total+=logits[id]-max-Math.log(logits.reduce((v,z)=>v+Math.exp(z-max),0));
        prev=id;count++;
      }
      return count?total/count:-Infinity;
    };
    return variants.map(line=>({line,score:score(line)})).sort((a,b)=>b.score-a.score)[0].line;
  }
  return {corpus,tokens,generate,answer};
});
