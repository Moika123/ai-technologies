(() => {
  "use strict";
  const canvas=document.querySelector(".world-canvas");
  if(!canvas)return;
  const W=640,H=360;
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext("2d",{alpha:false});
  ctx.imageSmoothingEnabled=false;
  function fitCanvas(){
    const scale=Math.max(1,Math.ceil(Math.max(innerWidth/W,innerHeight/H)));
    canvas.style.width=W*scale+"px";canvas.style.height=H*scale+"px";
    canvas.style.left=Math.floor((innerWidth-W*scale)/2)+"px";
    canvas.style.top=Math.floor((innerHeight-H*scale)/2)+"px";
  }
  fitCanvas();window.addEventListener("resize",fitCanvas,{passive:true});
  const base=document.createElement("canvas");base.width=W;base.height=H;
  const b=base.getContext("2d",{alpha:false});
  let target=b;
  function rect(x,y,w,h,c){
    x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
    if(w<=0||h<=0)return;
    target.fillStyle=c;target.fillRect(x,y,w,h);
  }
  function hash(x,y){
    let n=Math.imul(x+173,374761393)^Math.imul(y+97,668265263);
    n=Math.imul(n^(n>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967296;
  }
  const pick=(a,x,y)=>a[Math.floor(hash(x,y)*a.length)];
  const mountains=[
    {points:[0,103,75,63,126,91,205,34,270,87,335,47,402,92,485,40,565,79,640,52],rock:["#684b55","#75535c","#805c61","#90676a"],snow:["#e0c9ae","#c4aa9e","#ae928b"]},
    {points:[0,128,60,101,110,118,178,77,238,119,302,82,360,115,439,76,510,116,580,85,640,112],rock:["#493b43","#54424b","#604b51","#70555a"],snow:["#c8b2a2","#ab9488","#937c73"]},
    {points:[0,151,70,122,142,148,215,112,288,145,360,115,430,148,500,119,570,143,640,120],rock:["#3b363b","#463c40","#514347","#605052"],snow:["#627e9f","#526f93","#496488"]}
  ];
  function ridge(points,x){
    for(let i=0;i<points.length-2;i+=2){
      if(x<=points[i+2]){
        const f=(x-points[i])/(points[i+2]-points[i]);
        return Math.round(points[i+1]+f*(points[i+3]-points[i+1]));
      }
    }
    return points[points.length-1];
  }
  function pine(x,y,h,far=false){
    x=Math.round(x);y=Math.round(y);
    const w=Math.round(h*.42);
    rect(x-2,y-7,4,8,"#604943");
    const dark=far?"#263b51":"#254b46", mid=far?"#35536a":"#37635b";
    for(let tier=0;tier<5;tier++){
      const top=y-h+Math.round(tier*h*.15);
      const half=Math.round(w*(tier+1)/5);
      const height=Math.round(h*.29);
      for(let dy=0;dy<height;dy++){
        const span=Math.max(1,Math.round(half*dy/height));
        rect(x-span,top+dy,span*2+1,1,dark);
        rect(x-span,top+dy,span,1,mid);
        if(dy%3===0&&span>2)rect(x-span+1,top+dy,Math.max(1,Math.floor(span*.8)),1,far?"#7896ae":"#9cb7b7");
      }
    }
  }
  function lamp(x,y){
    rect(x-1,y-15,2,15,"#62483c");rect(x-3,y-19,6,6,"#493745");
    rect(x-2,y-18,4,4,"#f4b45d");rect(x-1,y-18,2,3,"#ffe4a0");
    rect(x-4,y-20,8,2,"#65718b");
  }
  const homes=[18,48,78,108,138,168,198,228,258,288,352,382,412,442,472,502,532,562,592,622].map(x=>({x,y:215}));
  function house(x,y){
    // Every building rests on a level terrace.
    rect(x-36,y-5,73,7,"#52536a");
    for(let dx=-35;dx<36;dx+=4)rect(x+dx,y-3,3,3,pick(["#77758a","#62647c","#848299"],dx,x));
    rect(x-31,y-28,62,24,"#583d3a");
    for(let row=0;row<6;row++){
      rect(x-30,y-27+row*4,60,3,row%2?"#855445":"#98634f");
      for(let dx=-26;dx<30;dx+=13)rect(x+dx,y-27+row*4,2,2,"#ae775c");
    }
    for(let row=0;row<15;row++){
      const half=3+row*2;
      rect(x-half-2,y-46+row,half*2+4,2,"#514055");
      rect(x-half-1,y-47+row,half*2+2,2,row%3===0?"#d1dbea":"#a8bdd5");
    }
    rect(x+17,y-45,6,13,"#64556a");rect(x+16,y-46,8,2,"#bdcadd");
    rect(x-5,y-20,10,16,"#48323b");rect(x-4,y-19,8,15,"#795044");rect(x+1,y-12,2,2,"#efbd72");
    for(const dx of [-23,13]){
      rect(x+dx,y-23,10,10,"#443743");rect(x+dx+1,y-22,8,8,"#eab56a");
      rect(x+dx+4,y-22,2,8,"#825640");rect(x+dx+1,y-19,8,2,"#825640");
    }
  }
  function christmasTree(x,y){
    // A single snow-covered base conceals the terrain seam behind the tree.
    rect(x-25,y-4,51,7,"#655044");
    rect(x-27,y-5,55,3,"#dfc9aa");
    rect(x-21,y-7,43,3,"#ead7b9");
    rect(x-3,y-12,6,12,"#765142");
    for(let row=0;row<69;row++){
      const tier=Math.floor(row/11),w=Math.max(1,Math.round(row*.37)-(row%11<3?2:0));
      rect(x-w,y-78+row,w*2+1,1,"#254b37");
      for(let dx=-w+1;dx<w;dx+=2){
        const color=pick(["#386446","#487850","#527f53","#315b40","#6b9061"],dx+row*3,row);
        rect(x+dx,y-78+row,2,1,color);
      }
      if(row%11===9)rect(x-w,y-78+row,Math.max(1,w),1,"#a2af7c");
    }
    // Five point star, drawn on the same pixel grid.
    const star=["000010000","000111000","000111000","111111111","011111110","001111100","001101100","011000110","010000010"];
    star.forEach((row,sy)=>[...row].forEach((p,sx)=>{if(p==="1")rect(x+sx-4,y-87+sy,1,1,sy<4?"#ffe698":"#df9e42");}));
    for(let i=0;i<45;i++){
      const depth=12+Math.floor(hash(i,82)*58),span=Math.max(1,Math.floor(depth*.32));
      const dx=Math.floor(hash(i,83)*(span*2+1))-span;
      rect(x+dx,y-78+depth,2,2,["#ffbe61","#e66c5e","#a9dbba","#e9dcef"][i%4]);
    }
  }
  // Static terrain and buildings are rendered once at the same resolution.
  function terrain(){
    for(let y=0;y<H;y+=2){
      const sky=["#211923","#30212c","#422d36","#533b40","#70524d","#89665a"];
      rect(0,y,W,2,sky[Math.min(5,Math.floor(y/25))]);
    }
    for(let i=0;i<450;i++){
      const x=Math.floor(hash(i,1)*W),y=Math.floor(hash(i,2)*95);
      rect(x,y,i%17===0?2:1,1,pick(["#8496c4","#b2bddc","#e0d9ec","#627bb1"],i,3));
    }
    for(const m of mountains){
      for(let x=0;x<W;x++){
        const top=ridge(m.points,x)+Math.floor(hash(x,14)*3);
        for(let y=top;y<240;y+=2){
          const depth=y-top;
          const slope=Math.floor((x+y*1.3)/8);
          const v=hash(slope,Math.floor(y/5));
          const c=depth<9+hash(x,7)*12?m.snow[Math.min(2,Math.floor(v*3))]:m.rock[Math.min(3,Math.floor(v*4))];
          rect(x,y,1,2,c);
        }
      }
    }
    for(let i=0;i<125;i++){
      const x=Math.floor(hash(i,4)*W),y=154+Math.floor(hash(i,5)*27);
      pine(x,y,10+Math.floor(hash(i,6)*15),true);
    }
    const ground=x=>226+Math.round(8*Math.sin(x/48)+5*Math.sin(x/21));
    for(let x=0;x<W;x++){
      let y=ground(x);
      for(const home of homes)if(Math.abs(x-home.x)<=17)y=home.y;
      rect(x,y,1,H-y,"#47435a");
      rect(x,y,1,5,"#e5d2b7");rect(x,y+5,1,3,"#aa9180");
      for(let yy=y+8;yy<H;yy+=2)rect(x,yy,1,2,pick(["#48455d","#514d65","#5b576e","#37394f","#69647b"],Math.floor(x/3),Math.floor(yy/3)));
    }
    const trees=[];
    for(let i=0;i<60;i++){
      const x=Math.floor(hash(i,22)*W),y=ground(x);
      if(homes.some(h=>Math.abs(x-h.x)<18)||Math.abs(x-320)<45)continue;
      trees.push({x,y,h:19+Math.floor(hash(i,23)*20)});
    }
    const objects=[...trees.map(v=>({...v,type:"tree"})),...homes.map(v=>({...v,type:"home"}))].sort((a,b)=>a.y-b.y);
    for(const o of objects)if(o.type==="tree")pine(o.x,o.y,o.h);else{
      // Cottages share the same small pixel scale.
      const small=document.createElement("canvas");small.width=90;small.height=60;
      const saved=target;target=small.getContext("2d");house(45,54);target=saved;
      target.imageSmoothingEnabled=false;target.drawImage(small,o.x-16,o.y-22,32,22);
    }
    christmasTree(320,215);
    for(const h of homes){lamp(h.x-13,h.y);lamp(h.x+13,h.y);}
  }
  terrain();
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(!reduced){
    const intro=document.createElement("div");intro.className="village-intro";intro.setAttribute("aria-hidden","true");
    for(let i=0;i<48;i++){
      const tile=document.createElement("i");
      tile.style.left=(i%8)*12.5+"%";tile.style.top=Math.floor(i/8)*100/6+"%";
      tile.style.setProperty("--delay",(Math.floor(i/8)*.035+hash(i,91)*.18)+"s");
      intro.append(tile);
    }
    document.body.append(intro);setTimeout(()=>intro.remove(),1100);
  }
  let name="";
  try{name=(localStorage.getItem("aiTechnologies.displayName")||"").trim().slice(0,24);}catch{}
  // Local agents choose actions from timers and nearby neighbours.
  const zones=homes.map(h=>({left:h.x-30,right:h.x+30,y:h.y+1}));
  const policy=globalThis.VillagePolicy, brain=globalThis.VillageBrain;
  const actions=policy.actions;
  const coats=["#b76554","#a95043","#c29a55","#658051","#a77b91","#d0ad83"];
  const villagers=Array.from({length:20},(_,i)=>{
    const zone=zones[i%zones.length];
    return {zone,x:zone.left+Math.floor(hash(i,42)*60),dir:i%2?1:-1,
      speed:18+Math.floor(hash(i,43)*12),coat:coats[i%coats.length],
      home:homes[i%homes.length],inside:0,goal:null,action:"walk",until:0,nextTalk:2+i*.57,phase:hash(i,44)*8,id:i,
      traits:Array.from({length:8},(_,k)=>hash(i,101+k)),chosen:"walk", mood:.4+hash(i,303)*.5, stress:hash(i,304)*.3, friends:new Set(), successes:0, memory:[], plan:null, stock:0, crafted:0,
      requests:0, visited:new Set(), lastResult:null,
      needs:{eat:hash(i,51),rest:hash(i,52),chat:hash(i,53),decorate:hash(i,54)},recent:[],lastNeed:0};
  });
  const reactions={
    walk:["♪","¡Vamos!"],eat:["🍪","¡Rico!"],build:["🔨","¡Listo!"],
    chat:["💬","¡Hola!"],play:["❄️","¡Jaja!"],rest:["💤","Ufff"],
    decorate:["🎄","¡Brilla!"],hang:["✨","¡Una luz!"],dance:["🎵","¡Vamos!"],
    gift:["🎁","¡Para ti!"],receive:["❤️","¡Gracias!"],sing:["♫","La la la"],
    visit:["👋","¡Hola!"],home:["🏠","Hasta luego"]
  };
  const bubbles=Array.from({length:5},()=>{
    const el=document.createElement("div");el.className="village-speech";el.hidden=true;
    el.setAttribute("aria-hidden","true");document.body.append(el);return {el,until:0,person:null};
  });
  function decide(v,t){
    const step=Math.floor(t*3);
    const elapsed=Math.max(0,t-v.lastNeed);v.lastNeed=t;
    for(const key of Object.keys(v.needs))v.needs[key]=Math.min(1,v.needs[key]+elapsed*.012);
    if(v.needs[v.chosen]!==undefined)v.needs[v.chosen]*=.35;
    const crowd=Math.min(1,villagers.filter(p=>p!==v&&!p.inside&&Math.abs(p.x-v.x)<22).length/8);
    const x=[v.needs.eat,v.needs.rest,v.needs.chat,v.needs.decorate,...v.traits.slice(0,4),crowd,
      Math.min(1,Math.abs(v.x-v.home.x)/180),Math.min(1,Math.abs(v.x-320)/240),hash(v.id,step+45),
      ...v.traits.slice(4,7),v.needs.eat,
      .25+.75*(v.recent.includes("build")||v.recent.includes("collect")?0:1),
      .5+.4*Math.sin(t*.06),.3+.5*hash(Math.floor(v.x/30),204),
      v.traits[7],1-crowd,Math.min(1,v.friends.size/5),
      .5+.4*Math.sin(t*.08),(Math.cos(t*.03)+1)/2,
      v.mood,v.stress,Math.min(1,v.friends.size/5),v.recent.filter(a=>["build","repair","sweep"].includes(a)).length/3,
      t%120<60?.2:.8,Math.min(1,Math.abs(v.x-v.home.x)/100),
      Math.min(1,v.friends.size/3),v.needs.chat,hash(v.id,406),
      .5+.4*Math.sin(t*.08),hash(v.id,408+Math.floor(t/15)),Math.min(1,v.successes/20),
      v.energy??v.traits[1],v.needs.rest,v.traits[3],v.traits[0],1-crowd,
      Math.min(1,v.friends.size/5),hash(v.id,510),hash(Math.floor(v.x/20),511),
      v.mood,v.stress,hash(v.id,514),hash(v.id,515+Math.floor(t/20)),
      v.traits[7],Math.min(1,v.successes/20),
      v.plan?1:0,v.plan?v.plan.index/v.plan.steps.length:0,Math.min(1,v.stock/3),
      Math.min(1,v.crafted/3),Math.min(1,villagers.filter(p=>v.friends.has(p.id)&&!p.inside&&Math.abs(p.x-v.x)<30).length),
      Math.min(1,v.requests/3),crowd,Math.min(1,v.visited.size/8),Math.min(1,v.stock/4),
      v.lastResult===true?1:.2,Math.min(1,(v.needs.eat+v.needs.rest)/2),
      v.traits[4],Math.min(1,v.friends.size/4),Math.min(1,Math.abs(v.x-v.home.x)/200)];
    const scores=policy.infer(brain,x);
    let best=-Infinity,choice="walk";
    for(let i=0;i<actions.length;i++){
      const action=actions[i];
      let score=scores[i]+hash(v.id+step,i+45)*.12;
      if(v.recent.includes(action))score-=.24;
      if(score>best){best=score;choice=action;}
    }
    // Maintain a small goal across decisions and finish its steps in order.
    if(!v.plan && (choice==="gift"||choice==="forge"||choice==="help"||choice==="build")){
      v.plan={index:0,steps:v.stock>0?["assemble","deliverGift"]:["scout","collect","assemble","deliverGift"],index:0};
    }
    if(v.plan){
      choice=v.plan.steps[v.plan.index++];
      if(v.plan.index>=v.plan.steps.length)v.plan=null;
    }
    v.action=choice;v.chosen=choice;
    if(["collect","gatherWood","stockpile","restock"].includes(choice))v.stock=Math.min(5,v.stock+1);
    if(["assemble","forge","build"].includes(choice)&&v.stock>0){v.stock--;v.crafted++;}
    if(choice==="deliverGift"||choice==="help")v.requests=Math.max(0,v.requests-1);
    v.visited.add(Math.round(v.x/30));v.lastResult=choice!=="walk";
    if(choice==="teach"||choice==="reconcile"){
      const neighbor=villagers.find(p=>p!==v&&!p.inside&&Math.abs(p.x-v.x)<25);
      if(neighbor){v.friends.add(neighbor.id);neighbor.friends.add(v.id);neighbor.requests=Math.max(0,neighbor.requests-1);}
    }
    if(choice==="explore"&&hash(v.id,step+3)>.7)v.requests=Math.min(3,v.requests+1);
    v.memory.push({action:choice,time:t});if(v.memory.length>8)v.memory.shift();
    v.successes++;v.mood=Math.max(0,Math.min(1,v.mood+(hash(v.id,step+801)-.45)*.12));
    v.stress=Math.max(0,Math.min(1,v.stress+(crowd-.35)*.08));
    if(["chat","gift","help","share"].includes(choice)){
      const friend=villagers.find(p=>p!==v&&!p.inside&&Math.abs(p.x-v.x)<22);
      if(friend)v.friends.add(friend.id);
    }
    v.recent.push(v.action);if(v.recent.length>3)v.recent.shift();
    v.until=t+1.5+hash(v.id,step)*3;
    if(v.action==="chat"||v.action==="wave"||v.action==="listen")v.nextTalk=t;
    if(v.action==="play")v.dir*=-1;
    if(v.action==="home"){v.goal=v.home.x;v.action="travel-home";}
    if(["decorate","dance","visit","gift","receive","hang","sing","plant","water","gather","explore","repair","sweep","stargaze","share","shovel","paint","check","collect","arrange","help","celebrate","knit","deliver","gatherWood","light","extinguish","sketch","juggle","bow","comfort","practice","organize","wander","scout","stockpile","forge","assemble","deliverGift","teach","reconcile","restock","tend","celebrateTogether"].includes(v.action)){
      // Prefer nearby cottages and local gathering spots, with occasional tree visits.
      const candidates=homes.filter(h=>Math.abs(h.x-v.x)>18);
      const treeVisit=hash(v.id+17,step) < (v.action==="decorate"||v.action==="hang" ? .25 : .04);
      const destination=treeVisit ? 320 : candidates[Math.floor(hash(v.id,step+73)*candidates.length)].x;
      v.destinationZone=treeVisit ? {left:295,right:345,y:216}
        : {left:Math.max(8,destination-24),right:Math.min(W-8,destination+24),y:216};
      v.goal=Math.max(8,Math.min(W-8,destination+Math.floor(hash(v.id,step+19)*15)-7));
      v.arrival=v.action;v.action="travel";
    }else if(v.action!=="travel-home"){
      v.goal=null;
    }
    if(v.action==="spar"){
      const partner=villagers.find(p=>p!==v&&p.zone===v.zone&&Math.abs(p.x-v.x)<12);
      if(partner){partner.action="spar";partner.until=v.until;}else v.action="play";
    }
  }
  function updateVillager(v,t,dt){
    if(v.inside){
      if(t<v.inside)return;
      v.inside=0;v.zone=zones[v.id%zones.length];v.x=v.home.x;v.action="walk";v.until=t+2;
    }
    if(v.action==="travel"||v.action==="travel-home"){
      const delta=v.goal-v.x;
      v.dir=Math.sign(delta)||1;
      if(Math.abs(delta)<=v.speed*dt){
        v.x=v.goal;v.zone=v.destinationZone||zones[v.id%zones.length];
        if(v.action==="travel-home"){v.inside=t+3+hash(v.id,71)*5;v.action="home";}
        else v.action=v.arrival;
        v.until=t+2+hash(v.id,72)*3;v.goal=null;
      }else v.x+=v.dir*v.speed*dt;
    }
    if(t>=v.until&&!v.action.startsWith("travel"))decide(v,t);
    if(v.action==="walk"||v.action==="play"||v.action==="visit"||v.action==="dance"){
      v.x+=v.dir*v.speed*dt*(v.action==="play"?1.5:1);
      if(v.x<=v.zone.left||v.x>=v.zone.right){
        v.x=Math.max(v.zone.left,Math.min(v.zone.right,v.x));v.dir*=-1;
      }
    }
    if(t>=v.nextTalk){
      const slot=bubbles.find(b=>b.until<=t);
      if(slot){
      const lines=["¡Hola"+(name?", "+name:"")+"!","¡Qué buen día!","¡Feliz Navidad!","¡Vamos a construir!","Tengo hambre.","¡Qué frío!","¡Hola, vecino!","¡Decoremos el árbol!","¡Bailemos!","¡Qué bonitas luces!"];
        const action=v.action==="travel"?v.arrival:v.action;
        const options=reactions[action]||["¡Bien!","¡Vamos!"];
        const line=options&&hash(v.id,Math.floor(t)+9)>.25
          ? options[Math.floor(hash(v.id,Math.floor(t)+11)*options.length)]
          : lines[Math.floor(hash(v.id,Math.floor(t))*lines.length)];
        slot.el.textContent=line;slot.person=v;slot.until=t+2.8;slot.el.hidden=false;
      }
      v.nextTalk=t+4+hash(v.id,Math.floor(t))*7;
    }
  }
  function person(v,t){
    if(v.inside)return;
    const x=Math.round(v.x),y=216,walk=v.action==="walk"||v.action==="play"||v.action.startsWith("travel");
    const stride=walk?Math.floor(t*12+v.phase)%2:0;
    // Mirror the face and accessories around the character's center.
    target.save();
    target.translate(x,0);target.scale(v.dir<0?-1:1,1);target.translate(-x,0);
    rect(x-1,y-7,3,3,"#d5a17e");rect(x-2,y-8,4,2,v.coat);
    rect(x+2,y-6,1,1,"#d5a17e");rect(x+1,y-6,1,1,"#493432");
    rect(x-1,y-4,3,3,v.coat);rect(x-2,y-4,1,3,v.coat);rect(x+2,y-4,1,3,v.coat);
    rect(x-1,y-4,3,1,"#e6bd74");
    rect(x-1-stride,y-1,1,2,"#302d40");rect(x+stride,y-1,1,2,"#302d40");
    if(v.action==="eat")rect(x+2,y-4+Math.floor(t*3)%2,1,2,"#e4ad63");
    if(v.action==="spar")rect(x+v.dir*(2+Math.floor(t*7)%2),y-4,2,2,"#d5a17e");
    if(v.action==="build"){
      rect(x+3,y-6+Math.floor(t*5)%3,3,2,"#a77c59");
      rect(x+5,y-2,4,2,"#886146");
    }
    if(v.action==="rest")rect(x-3,y+1,7,1,"#7b8299");
    if(v.action==="decorate")rect(x+2,y-5+Math.floor(t*4)%2,2,2,"#ffcf69");
    if(v.action==="hang")rect(x+2,y-8+Math.floor(t*4)%2,2,2,"#ec8b65");
    if(v.action==="gift"||v.action==="receive"){
      rect(x+2,y-5,4,3,"#b95545");rect(x+3,y-5,1,3,"#f3ce79");
    }
    if(v.action==="sing")rect(x+3,y-9+Math.floor(t*3)%2,2,2,"#f0c679");
    if(v.action==="dance")rect(x-3,y-5+Math.floor(t*6)%2*3,1,2,v.coat);
    // Larger animated props make activities readable at the village scale.
    const bob=Math.floor(t*4+v.phase)%2;
    if(v.action==="build"){rect(x+4,y-7+bob*2,2,5,"#9f7047");rect(x+3,y-8+bob*2,5,2,"#c3b5a0");}
    if(v.action==="eat"){rect(x+3,y-5+bob,3,2,"#e6ae60");}
    if(v.action==="decorate"||v.action==="hang"){rect(x+3,y-8+bob,3,3,"#e7a64d");rect(x+4,y-9+bob,1,1,"#fff0ad");}
    if(["read","cook","wrap","listen","wave","sweep","water","plant","inspect","gather","repair","explore","stargaze","greet","share","stretch","shovel","paint","check","collect","arrange","ponder","celebrate","help","knit","deliver","gatherWood","light","extinguish","sketch","juggle","bow","comfort","practice","organize","wander","scout","stockpile","forge","assemble","deliverGift","teach","reconcile","restock","tend","celebrateTogether"].includes(v.action)){
      const props={scout:"#c1a071",stockpile:"#bd915c",forge:"#a5a09a",assemble:"#bd915c",deliverGift:"#c75b49",teach:"#e8bc79",reconcile:"#e6b58b",restock:"#bd915c",tend:"#82a05d",celebrateTogether:"#f4c679",knit:"#b65f51",deliver:"#c75b49",gatherWood:"#a98657",light:"#f4c679",extinguish:"#a4bd9a",sketch:"#e8bc79",juggle:"#d7a75c",bow:"#e6b58b",comfort:"#e6b58b",practice:"#e8bc79",organize:"#bd915c",wander:"#c1a071",stargaze:"#efd598",greet:"#e6b58b",share:"#c75b49",stretch:"#e6b58b",shovel:"#a98657",paint:"#c75b49",check:"#a5a09a",collect:"#bd915c",arrange:"#e8bc79",ponder:"#e8bc79",celebrate:"#e8bc79",help:"#bd915c",read:"#e8bc79",cook:"#c89163",wrap:"#c75b49",listen:"#e4c285",wave:"#e6b58b",
        sweep:"#a98657",water:"#81aa9a",plant:"#82a05d",inspect:"#e8c687",gather:"#bd915c",repair:"#a5a09a",explore:"#c1a071"};
      rect(x+2,y-5+bob,3,2,props[v.action]);
      if(["sweep","water","plant","repair"].includes(v.action))rect(x+4,y-6+bob,1,5,"#a98657");
    }
    if(v.bump>t){rect(x-4,y-10,2,2,"#ffce6e");rect(x+3,y-11,2,2,"#ffce6e");}
    target.restore();
  }
  // Sandbox tools operate on the same coordinates used by the simulation.
  let tool="move",held=null,hover=null;
  const tools=document.createElement("div");tools.className="sandbox-tools";
  tools.setAttribute("aria-label","Herramientas de la aldea");
  const toolList=[["move","Mover"],["gift","Regalo"],["tap","Toque"]];
  for(const [id,label] of toolList){
    const button=document.createElement("button");button.type="button";button.textContent=label;
    button.setAttribute("aria-pressed",String(id===tool));
    button.addEventListener("click",()=>{
      tool=id;tools.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
    });tools.append(button);
  }
  document.body.append(tools);
  function point(e){
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
  }
  function nearest(p){
    let found=null,dist=14;
    for(const v of villagers){
      if(v.inside)continue;
      const d=Math.hypot(v.x-p.x,212-p.y);
      if(d<dist){found=v;dist=d;}
    }
    return found;
  }
  function react(v,action,t){
    v.action=action;v.until=t+3;v.nextTalk=t;
    v.goal=null;v.arrival=null;
  }
  window.addEventListener("pointerdown",e=>{
    if(e.target.closest("a,button,header,footer,.sandbox-tools,.arc-hero,.lobby-heading,main p"))return;
    const p=point(e),v=nearest(p);if(!v)return;
    const now=previous;
    if(tool==="move"){held=v;v.dragged=true;react(v,"rest",now);e.preventDefault();}
    else if(tool==="gift"){react(v,"receive",now);v.bump=now+1.5;}
    else{v.bump=now+1;react(v,"play",now);v.dir*=-1;}
  });
  window.addEventListener("pointermove",e=>{
    hover=point(e);
    if(held){held.x=Math.max(5,Math.min(W-5,hover.x));e.preventDefault();}
  },{passive:false});
  function release(){if(held){held.dragged=false;held=null;}}
  window.addEventListener("pointerup",release);window.addEventListener("pointercancel",release);
  let previous=0;
  function glow(x,y,radius,strength){
    for(let dy=-radius;dy<=radius;dy+=2)for(let dx=-radius;dx<=radius;dx+=2){
      const d=Math.sqrt(dx*dx+dy*dy)/radius;
      if(d<1)rect(x+dx,y+dy,2,2,"rgba(255,179,75,"+(strength*(1-d)**2).toFixed(3)+")");
    }
  }
  function draw(t){
    target=ctx;ctx.drawImage(base,0,0);
    const hour=new Date().getHours(),day=hour>=6&&hour<19;
    if(day){
      for(let y=0;y<33;y++)rect(0,y,W,1,["#659cc5","#75a9cf","#8db9d7","#a6c9df"][Math.min(3,Math.floor(y/9))]);
    }
    const cx=day?80+Math.floor((hour-6)*38):80+Math.floor(((hour+24-19)%24)*38);
    const sunX=Math.min(W-25,cx),sunY=28;
    for(let dy=-12;dy<=12;dy++)for(let dx=-12;dx<=12;dx++){
      const d=dx*dx+dy*dy;
      if(d<145)rect(sunX+dx,sunY+dy,1,1,day?(d>100?"#e6a65b":"#ffe5a1"):(hash(dx,dy)>.75?"#a9bbdb":"#d2def0"));
    }
    if(day){ctx.fillStyle="rgba(236,179,102,.12)";ctx.fillRect(0,33,W,H-33);}
    for(const h of homes){
      for(let i=0;i<5;i++){
        const p=(t*.14+i/5)%1;
        rect(h.x+10+Math.floor(p*8),h.y-29-Math.floor(p*15),2+Math.floor(p*3),2+Math.floor(p*2),["#9aaac2","#899bb6","#7487a5"][Math.min(2,Math.floor(p*3))]);
      }
      for(const lx of [h.x-13,h.x+13]){
        const strength=.12+.06*Math.sin(t*1.3+lx);
        for(let dy=-10;dy<=12;dy+=2)for(let dx=-15;dx<=15;dx+=2){
          const d=dx*dx+dy*dy;
          if(d<220)rect(lx+dx,h.y-16+dy,2,2,"rgba(255,180,75,"+(strength*(1-d/240)).toFixed(2)+")");
        }
      }
      glow(h.x-8,h.y-11,12,.48+.07*Math.sin(t*1.4+h.x));
      glow(h.x+7,h.y-11,11,.42+.06*Math.sin(t*1.1+h.x));
    }
    glow(320,140,23,.42+.12*Math.sin(t*2));
    glow(320,206,46,.45+.06*Math.sin(t));
    for(const x of [285,355]){
      // Pixel beams from small spotlights aimed at the tree.
      for(let row=0;row<30;row++){
        const center=x+(320-x)*row/40,width=1+Math.floor(row/5);
        rect(center-width,210-row,width*2,1,"rgba(255,207,111,"+(.12*(1-row/40)).toFixed(3)+")");
      }
      rect(x-3,209,6,4,"#735239");rect(x-2,208,4,2,"#ffd17a");
    }
    const dt=Math.max(0,Math.min(.25,t-previous));previous=t;
    villagers.forEach(v=>{if(!reduced&&!v.dragged)updateVillager(v,t,dt);person(v,t);});
    for(let i=0;i<110;i++){
      const x=(Math.floor(hash(i,31)*W+t*(2+hash(i,32)*4)))%W;
      const y=(Math.floor(hash(i,33)*H+t*(3+hash(i,34)*4)))%H;
      rect(x,y,i%4===0?2:1,i%4===0?2:1,"#d0dcef");
    }
    const bounds=canvas.getBoundingClientRect(),scale=bounds.width/W;
    for(const bubble of bubbles){
      if(!bubble.person||bubble.until<=t){bubble.el.hidden=true;continue;}
      const v=bubble.person;
      bubble.el.style.left=Math.max(65,Math.min(innerWidth-65,bounds.left+v.x*scale))+"px";
      bubble.el.style.top=Math.max(65,Math.min(innerHeight-40,bounds.top+202*scale))+"px";
    }
  }
  let last=-1;
  function frame(ms){
    const tick=Math.floor(ms/125);
    if(tick!==last){draw(tick*.125);last=tick;}
    if(!reduced&&!document.hidden)requestAnimationFrame(frame);
  }
  draw(0);
  if(!reduced)requestAnimationFrame(frame);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!reduced)requestAnimationFrame(frame);});
})();

