(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillagePolicy=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
  const actions=["walk","eat","build","chat","play","rest","decorate","dance","visit","home","gift","receive","hang","sing","read","sweep","water","plant","inspect","wave","gather","cook","wrap","listen","explore","repair","stargaze","greet","share","stretch","shovel","paint","check","collect","arrange","ponder","celebrate","help","knit","deliver","gatherWood","light","extinguish","sketch","juggle","bow","comfort","practice","organize","wander","scout","stockpile","forge","assemble","deliverGift","teach","reconcile","restock","tend","celebrateTogether","inspectRoof","fetchWater","shareFood","signalHelp","prepareTools","checkGarden","teachCraft","restockFood","inspectStock","coordinate","carryWater","patchRoof","tendDry","prepareMeal","repairTools","shareTools"];
  const inputCount=112;
  function targets(x){
    const [h,f,s,fest,so,en,cr,du,crowd,home,tree,n,curiosity,kind,patience,food,materials,plants,damage,music,quiet,gifts,weather,day,joy,stress,friend,work,light,task,trust,lonely,stock,cold,novel,success,goal,progress,supplies,finished,friendNear,request,obstacle,visited,inventory,shared,urgency,curiosity2,helped,route,roof,water,foodShare,alarm,tools,garden,skill,provisions,stockLow,team,waterNeed,roofRisk,dry,mealNeed,toolWear,toolShare]=x;
    const [experience=0,failRate=0,helpHistory=0,relationships=0,repairSkill=0,waterSkill=0,cookSkill=0,chatSkill=0,localLight=1,localFire=0,localDamage=0,drySoil=0,foodNeed=0,woodNeed=0,occupied=0,recall=0]=x.slice(88);
    const [anger=0,annoyance=0,touches=0,mood=0,dispute=0,daylight=0,screenDamage=0,repairDuty=0]=x.slice(104);
    return [
      .25+.35*en+.18*n-.15*f, .12+.95*h+.12*food-.15*f,
      .12+.45*du+.25*en+.2*materials-.2*f, .1+.55*s+.32*so-.3*crowd,
      .12+.45*en+.3*n-.25*f, .08+.95*f-.18*en,
      .1+.48*fest+.3*cr-.15*tree, .08+.4*fest+.3*en+.2*so,
      .1+.48*s+.24*so-.15*home, .08+.5*f+.3*home,
      .1+.43*so+.25*fest+.2*gifts-.18*crowd, .1+.38*s+.25*n+.2*kind,
      .1+.45*fest+.3*du-.15*tree, .1+.4*fest+.3*so+.15*en,
      .1+.55*patience+.22*quiet-.15*h, .1+.45*du+.28*damage,
      .1+.55*plants+.2*du, .1+.48*plants+.28*cr,
      .1+.55*curiosity+.22*n, .1+.4*so+.3*kind-.2*crowd,
      .1+.45*materials+.3*en, .1+.48*food+.3*h,
      .1+.5*gifts+.25*cr, .1+.5*music+.25*patience,
      .1+.5*curiosity+.25*n-.15*weather, .1+.5*damage+.28*du,
      .08+.5*(1-light)+.25*curiosity, .1+.4*s+.3*friend,
      .1+.45*kind+.3*stock, .1+.5*f+.2*stress,
      .1+.45*work+.3*cold, .1+.45*cr+.3*fest,
      .1+.5*damage+.25*task, .1+.45*materials+.3*stock,
      .1+.45*du+.3*task, .1+.45*curiosity+.25*quiet,
      .1+.45*joy+.3*success, .1+.4*kind+.3*lonely+.2*trust,
      .1+.4*patience+.3*cr, .1+.45*task+.25*en,
      .1+.45*materials+.3*du, .1+.45*(1-light)+.3*task,
      .1+.4*light+.3*weather, .1+.45*cr+.3*quiet,
      .1+.4*en+.3*novel, .1+.45*kind+.3*friend,
      .1+.45*lonely+.3*trust, .1+.45*success+.3*patience,
      .1+.4*du+.3*task, .1+.4*curiosity+.3*novel,
      .1+.5*curiosity2+.25*(1-visited), .1+.5*supplies+.3*urgency,
      .1+.5*inventory+.25*goal, .1+.5*progress+.3*inventory,
      .1+.55*finished+.3*friendNear, .1+.45*helped+.3*friendNear,
      .1+.5*request+.3*shared, .1+.5*supplies+.3*(1-inventory),
      .1+.5*obstacle+.3*urgency, .1+.5*shared+.3*friendNear,
      .1+.55*roof+.25*du,.1+.5*water+.3*urgency,.1+.5*foodShare+.3*kind,
      .1+.5*alarm+.3*friendNear,.1+.5*tools+.3*du,.1+.5*garden+.3*cr,
      .1+.5*skill+.3*kind,.1+.5*provisions+.3*h,
      .1+.5*stockLow+.3*task,.1+.5*team+.3*request,.1+.5*waterNeed+.3*urgency,
      .1+.5*roofRisk+.3*du,.1+.5*dry+.3*plants,.1+.5*mealNeed+.3*h,
      .1+.5*toolWear+.3*skill,.1+.5*toolShare+.3*friendNear
    ].map((v,i)=>{
      const context={
        repair:localDamage*.12+repairSkill*.08+recall*.04+screenDamage*.08+repairDuty*.08,
        patchRoof:localDamage*.15+repairSkill*.08,
        extinguish:localFire*.25,fetchWater:localFire*.15+waterSkill*.05,
        water:drySoil*.12+waterSkill*.04,plant:drySoil*.05,
        cook:foodNeed*.12+cookSkill*.04,prepareMeal:foodNeed*.15,
        collect:woodNeed*.12,inspectStock:woodNeed*.1,
        teachCraft:experience*.06+repairSkill*.06,
        coordinate:occupied*.08+helpHistory*.05,
        ponder:failRate*.06+anger*.08,rest:failRate*.04+anger*.08,
        reconcile:dispute*.15+annoyance*.05,
        repairTools:repairDuty*.05,
        greet:anger*.01+relationships*.04,
        chat:mood*.04+relationships*.05+chatSkill*.04-anger*.08,
        inspect:touches*.03,light:(1-localLight)*.15+(1-daylight)*.04
      };
      return v+(context[actions[i]]||0);
    });
  }
  function evaluate(brain,x){
    // Reuse scratch space per model. Accumulate without per-neuron callbacks.
    let scratch=brain._scratch;
    if(!scratch){
      scratch={hidden:new Float64Array(brain.a.length)};
      Object.defineProperty(brain,"_scratch",{value:scratch});
    }
    const hidden=scratch.hidden;
    for(let j=0;j<brain.a.length;j++){
      const w=brain.a[j];let sum=brain.c[j];
      for(let k=0;k<w.length;k++)sum+=w[k]*x[k];
      hidden[j]=Math.tanh(sum);
    }
    const scores=new Array(brain.b.length);
    for(let j=0;j<brain.b.length;j++){
      const w=brain.b[j];let sum=brain.d[j];
      for(let k=0;k<w.length;k++)sum+=w[k]*hidden[k];
      scores[j]=sum;
    }
    const signature=new Array(32).fill(0),counts=new Uint32Array(32);
    for(let j=0;j<hidden.length;j++){const i=j%32;signature[i]+=hidden[j];counts[i]++;}
    for(let i=0;i<32;i++)signature[i]/=Math.max(1,counts[i]);
    const value=name=>Math.max(0,Math.min(1,scores[actions.indexOf(name)]||0));
    return {scores,signature,signals:{
      social:(value("chat")+value("greet"))/2,
      recovery:(value("rest")+value("stretch"))/2,
      craft:(value("build")+value("repair")+value("assemble"))/3,
      care:(value("water")+value("plant")+value("tend"))/3,
      curiosity:(value("explore")+value("inspect")+value("ponder"))/3,
      festive:(value("decorate")+value("celebrate")+value("sing"))/3
    }};
  }
  function similarity(a,b){
    if(!a||!b||a.length!==b.length)return 0;
    let dot=0,aa=0,bb=0;
    for(let i=0;i<a.length;i++){dot+=a[i]*b[i];aa+=a[i]*a[i];bb+=b[i]*b[i];}
    return aa&&bb?dot/Math.sqrt(aa*bb):0;
  }
  function infer(brain,x){return evaluate(brain,x).scores;}
  return {actions,inputCount,targets,infer,evaluate,similarity};
});
