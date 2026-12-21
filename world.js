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
    {points:[0,103,75,63,126,91,205,34,270,87,335,47,402,92,485,40,565,79,640,52],rock:["#424778","#4b5084","#535990","#62689d"],snow:["#a5afd8","#8799c9","#7589ba"]},
    {points:[0,128,60,101,110,118,178,77,238,119,302,82,360,115,439,76,510,116,580,85,640,112],rock:["#303e69","#384975","#40527e","#485d88"],snow:["#819ac0","#6887af","#58739e"]},
    {points:[0,151,70,122,142,148,215,112,288,145,360,115,430,148,500,119,570,143,640,120],rock:["#263652","#2a3d5b","#324665","#3b5070"],snow:["#627e9f","#526f93","#496488"]}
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
  const homes=[{x:85,y:207},{x:300,y:190},{x:525,y:218}];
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
  // Static terrain and buildings are rendered once at the same resolution.
  function terrain(){
    for(let y=0;y<H;y+=2){
      const sky=["#101735","#171e40","#22294e","#303b60","#405174","#516586"];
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
      for(const home of homes)if(Math.abs(x-home.x)<=42)y=home.y;
      rect(x,y,1,H-y,"#47435a");
      rect(x,y,1,5,"#bacbe0");rect(x,y+5,1,3,"#829ab7");
      for(let yy=y+8;yy<H;yy+=2)rect(x,yy,1,2,pick(["#48455d","#514d65","#5b576e","#37394f","#69647b"],Math.floor(x/3),Math.floor(yy/3)));
    }
    const trees=[];
    for(let i=0;i<60;i++){
      const x=Math.floor(hash(i,22)*W),y=ground(x);
      if(homes.some(h=>Math.abs(x-h.x)<46))continue;
      trees.push({x,y,h:19+Math.floor(hash(i,23)*20)});
    }
    const objects=[...trees.map(v=>({...v,type:"tree"})),...homes.map(v=>({...v,type:"home"}))].sort((a,b)=>a.y-b.y);
    for(const o of objects)if(o.type==="tree")pine(o.x,o.y,o.h);else house(o.x,o.y);
    for(const h of homes){lamp(h.x-39,h.y);lamp(h.x+39,h.y);}
  }
  terrain();
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let name="";
  try{name=(localStorage.getItem("aiTechnologies.displayName")||"").trim().slice(0,24);}catch{}
  const speech=document.createElement("div");
  speech.className="village-speech";speech.setAttribute("role","status");
  const toggle=document.createElement("button");toggle.type="button";toggle.className="village-toggle";toggle.textContent="Voces: sí";
  document.querySelector(".lobby-heading")?.append(toggle);
  let voices=true;
  toggle.addEventListener("click",()=>{voices=!voices;toggle.textContent=voices?"Voces: sí":"Voces: no";speech.hidden=!voices;});
  document.body.append(speech);
  let lastMessage=-1;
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
        rect(h.x+19+Math.floor(p*13),h.y-47-Math.floor(p*22),2+Math.floor(p*3),2+Math.floor(p*2),["#9aaac2","#899bb6","#7487a5"][Math.min(2,Math.floor(p*3))]);
      }
      for(const lx of [h.x-39,h.x+39]){
        const strength=.12+.06*Math.sin(t*1.3+lx);
        for(let dy=-10;dy<=12;dy+=2)for(let dx=-15;dx<=15;dx+=2){
          const d=dx*dx+dy*dy;
          if(d<220)rect(lx+dx,h.y-16+dy,2,2,"rgba(255,180,75,"+(strength*(1-d/240)).toFixed(2)+")");
        }
      }
      // Villager walks along the flat doorstep.
      const px=h.x+Math.round(Math.sin(t*.32+h.x)*24),py=h.y-5;
      rect(px-2,py-11,5,5,"#dfad86");rect(px-3,py-12,7,3,"#73483b");
      rect(px-3,py-6,7,5,"#bd7355");rect(px-2,py-1,2,3,"#3a3546");rect(px+1,py-1,2,3,"#3a3546");
    }
    for(let i=0;i<110;i++){
      const x=(Math.floor(hash(i,31)*W+t*(2+hash(i,32)*4)))%W;
      const y=(Math.floor(hash(i,33)*H+t*(3+hash(i,34)*4)))%H;
      rect(x,y,i%4===0?2:1,i%4===0?2:1,"#d0dcef");
    }
    const message=Math.floor(t/9);
    if(message!==lastMessage){
      lastMessage=message;
      const lines=["¡Qué buen día!","¡Feliz Navidad!","¡Hola"+(name?", "+name:"")+"!","La nieve está preciosa."];
      speech.textContent=lines[message%lines.length];speech.hidden=!voices;
      const h=homes[message%homes.length];
      const bounds=canvas.getBoundingClientRect();
      const scale=bounds.width/W;
      speech.style.left=Math.max(70,Math.min(innerWidth-70,bounds.left+h.x*scale))+"px";
      speech.style.top=Math.max(70,Math.min(innerHeight-45,bounds.top+(h.y-62)*scale))+"px";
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
