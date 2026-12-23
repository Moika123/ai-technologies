(() => {
  "use strict";
  const canvas=document.querySelector(".world-canvas");
  if(!canvas)return;
  const W=640,H=360;
  canvas.width=W;canvas.height=H;
  const stage=canvas.parentElement;
  const fullscreen=document.getElementById("game-fullscreen");
  if(fullscreen){
    fullscreen.addEventListener("click",async()=>{
      try{
        if(document.fullscreenElement)await document.exitFullscreen();
        else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
        else fullscreen.textContent="Pantalla completa no disponible";
      }catch{fullscreen.textContent="Pantalla completa no disponible";}
    });
    document.addEventListener("fullscreenchange",()=>{
      fullscreen.textContent=document.fullscreenElement?"Salir de pantalla completa":"Pantalla completa";
    });
  }
  const ctx=canvas.getContext("2d",{alpha:false});
  ctx.imageSmoothingEnabled=false;
  let cameraX=W/2;
  const cameraControls=document.createElement("div");
  cameraControls.className="village-camera";
  cameraControls.setAttribute("aria-label","Mover vista del pueblo");
  const cameraButtons=[-1,1].map(direction=>{
    const button=document.createElement("button");button.type="button";
    button.textContent=direction<0?"‹":"›";
    button.setAttribute("aria-label",direction<0?"Ver izquierda":"Ver derecha");
    button.addEventListener("click",()=>{cameraX+=direction*viewport().width*.7;fitCanvas();});
    cameraControls.append(button);return button;
  });
  stage.append(cameraControls);
  function viewport(){
    const r=canvas.getBoundingClientRect(),scale=Math.max(r.width/W,r.height/H)||1;
    const width=Math.min(W,r.width/scale),height=Math.min(H,r.height/scale);
    const center=Math.max(width/2,Math.min(W-width/2,cameraX));
    return {r,scale,width,height,center,left:center-width/2,top:(H-height)/2};
  }
  function fitCanvas(){
    const v=viewport();cameraX=v.center;
    const position=W>v.width?(v.left/(W-v.width))*100:50;
    canvas.style.objectPosition=position+"% 50%";
    cameraControls.hidden=W-v.width<1;
    cameraButtons[0].disabled=v.left<1;
    cameraButtons[1].disabled=v.left+v.width>W-1;
  }
  fitCanvas();window.addEventListener("resize",fitCanvas,{passive:true});
  if(typeof ResizeObserver!=="undefined")new ResizeObserver(fitCanvas).observe(stage);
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
  function cottage(x,y,damage=0){
    const wood=pick(["#925b40","#865044","#a16a49","#755143"],x,4);
    // Snow and worn stone on the level doorstep.
    rect(x-17,y-1,34,2,"#b59a88");
    for(let dx=-16;dx<17;dx+=3)rect(x+dx,y-1,2,1,pick(["#d8bfa4","#947c70","#c5a78d"],x,dx));
    rect(x-15,y-3,30,4,"#544648");
    for(let dx=-14;dx<14;dx+=3)rect(x+dx,y-2,2,2,pick(["#9b8271","#796b62","#b19a84"],dx,x));
    if(damage>=2){
      // Exposed interior and broken wall silhouettes replace the intact house.
      rect(x-13,y-12,26,9,"#493734");
      for(let dx=-13;dx<13;dx++){
        const height=2+Math.floor(hash(x+dx,81)*5)+(Math.abs(dx)>9?4:0);
        rect(x+dx,y-3-height,1,height,dx%3===0?"#795341":"#634535");
      }
      for(let row=0;row<9;row++){
        const w=2+row;
        for(let dx=-w;dx<=w;dx++){
          const survives=damage===2?(dx< -3-row*.25||dx>5+row*.2):(dx< -5-row*.45);
          if(survives)rect(x+dx,y-22+row,1,1,row%3===0?"#d2af8c":"#a98b76");
        }
      }
      for(let i=0;i<damage*7;i++){
        const dx=Math.floor(hash(x+i,82)*37)-18,dy=Math.floor(hash(x+i,83)*5);
        rect(x+dx,y-3+dy,2+ i%3,1+i%2,["#77513b","#a57b59","#50403a","#c49b72"][i%4]);
      }
      return;
    }
    rect(x-13,y-13,26,10,wood);
    for(let row=0;row<5;row++){
      rect(x-13,y-13+row*2,26,1,row%2?"#b87b50":"#c18c60");
      for(let dx=-11;dx<12;dx+=5)rect(x+dx+(row%2),y-12+row*2,1,1,"#694332");
    }
    for(let row=0;row<9;row++){
      const w=2+row;
      rect(x-w-1,y-22+row,w*2+3,1,"#604342");
      rect(x-w,y-22+row,w*2+1,1,row%3===0?"#f1d9b4":row%3===1?"#d6b795":"#bfa58e");
      for(let dx=-w+1;dx<w;dx+=4)if(hash(dx+x,row)>.5)rect(x+dx,y-22+row,1,1,"#ead1ae");
    }
    rect(x+7,y-22,3,6,"#775443");rect(x+6,y-23,5,2,"#e4c7a3");
    for(let row=0;row<7;row++){
      const w=2+row;
      for(let dx=-w;dx<=w;dx+=3)
        if(hash(x+dx,row)>.68)rect(x+dx,y-21+row,2,1,"#e4c7aa");
    }
    rect(x-3,y-9,6,6,"#503832");rect(x-2,y-8,4,5,"#89573e");rect(x+1,y-6,1,1,"#e7bd69");
    for(const dx of [-11,6]){
      rect(x+dx,y-11,5,5,"#583d36");rect(x+dx+1,y-10,3,3,"#f0b75e");
      rect(x+dx+2,y-10,1,3,"#a86c38");rect(x+dx+1,y-8,3,1,"#a86c38");
      rect(x+dx-1,y-6,7,1,"#c78b59");
      // Shutters and snow caps stay aligned to the world pixel grid.
      rect(x+dx-2,y-10,1,4,"#52715a");
      rect(x+dx+5,y-10,1,4,"#52715a");
      rect(x+dx-1,y-7,6,1,"#e0d3bd");
    }
    for(let k=0;k<9;k++){
      const dx=-8+k*2,dy=Math.abs(dx)*.45;
      rect(x+dx,y-15+Math.round(dy),1,1,k%2?"#eebc62":"#c76150");
    }
  }
  function christmasTree(x,y){
    // A single snow-covered base conceals the terrain seam behind the tree.
    rect(x-25,y-4,51,5,"#655044");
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
  const winterDecor = [[[2,8,"#849668"],[3,8,"#e7d5b6"],[6,8,"#e7d5b6"],[7,8,"#536b50"],[11,8,"#849668"],[12,8,"#e7d5b6"],[2,9,"#c3a174"],[3,9,"#536b50"],[6,9,"#536b50"],[7,9,"#849668"],[8,9,"#c3a174"],[10,9,"#849668"],[11,9,"#c3a174"],[12,9,"#536b50"],[2,10,"#536b50"],[3,10,"#849668"],[4,10,"#c3a174"],[5,10,"#536b50"],[6,10,"#849668"],[7,10,"#c3a174"],[8,10,"#536b50"],[10,10,"#c3a174"],[11,10,"#536b50"],[12,10,"#849668"],[13,10,"#c3a174"],[2,11,"#849668"],[3,11,"#c3a174"],[4,11,"#536b50"],[5,11,"#849668"],[6,11,"#c3a174"],[7,11,"#536b50"],[8,11,"#849668"],[9,11,"#e7d5b6"],[10,11,"#536b50"],[11,11,"#849668"],[12,11,"#c3a174"],[13,11,"#536b50"],[2,12,"#c3a174"],[3,12,"#536b50"],[4,12,"#849668"],[5,12,"#c3a174"],[6,12,"#536b50"],[7,12,"#849668"],[8,12,"#c3a174"],[9,12,"#536b50"],[10,12,"#849668"],[11,12,"#c3a174"],[12,12,"#536b50"],[13,12,"#849668"],[2,13,"#536b50"],[3,13,"#849668"],[4,13,"#c3a174"],[5,13,"#536b50"],[6,13,"#849668"],[7,13,"#c3a174"],[8,13,"#536b50"],[9,13,"#849668"],[10,13,"#c3a174"],[11,13,"#536b50"],[12,13,"#849668"],[13,13,"#c3a174"],[1,14,"#81736d"],[2,14,"#81736d"],[3,14,"#81736d"],[4,14,"#81736d"],[5,14,"#81736d"],[6,14,"#81736d"],[7,14,"#81736d"],[8,14,"#81736d"],[9,14,"#81736d"],[10,14,"#81736d"],[11,14,"#81736d"],[12,14,"#81736d"],[13,14,"#81736d"],[14,14,"#81736d"]],[[3,8,"#536b50"],[4,8,"#849668"],[8,8,"#e7d5b6"],[9,8,"#536b50"],[12,8,"#536b50"],[13,8,"#849668"],[3,9,"#849668"],[4,9,"#c3a174"],[5,9,"#e7d5b6"],[7,9,"#c3a174"],[8,9,"#536b50"],[9,9,"#849668"],[12,9,"#849668"],[13,9,"#c3a174"],[2,10,"#e7d5b6"],[3,10,"#c3a174"],[4,10,"#536b50"],[5,10,"#849668"],[7,10,"#536b50"],[8,10,"#849668"],[9,10,"#c3a174"],[10,10,"#536b50"],[11,10,"#e7d5b6"],[12,10,"#c3a174"],[13,10,"#536b50"],[2,11,"#c3a174"],[3,11,"#536b50"],[4,11,"#849668"],[5,11,"#c3a174"],[6,11,"#536b50"],[7,11,"#849668"],[8,11,"#c3a174"],[9,11,"#536b50"],[10,11,"#849668"],[11,11,"#c3a174"],[12,11,"#536b50"],[13,11,"#849668"],[2,12,"#536b50"],[3,12,"#849668"],[4,12,"#c3a174"],[5,12,"#536b50"],[6,12,"#849668"],[7,12,"#c3a174"],[8,12,"#536b50"],[9,12,"#849668"],[10,12,"#c3a174"],[11,12,"#536b50"],[12,12,"#849668"],[13,12,"#c3a174"],[2,13,"#849668"],[3,13,"#c3a174"],[4,13,"#536b50"],[5,13,"#849668"],[6,13,"#c3a174"],[7,13,"#536b50"],[8,13,"#849668"],[9,13,"#c3a174"],[10,13,"#536b50"],[11,13,"#849668"],[12,13,"#c3a174"],[13,13,"#536b50"],[1,14,"#81736d"],[2,14,"#81736d"],[3,14,"#81736d"],[4,14,"#81736d"],[5,14,"#81736d"],[6,14,"#81736d"],[7,14,"#81736d"],[8,14,"#81736d"],[9,14,"#81736d"],[10,14,"#81736d"],[11,14,"#81736d"],[12,14,"#81736d"],[13,14,"#81736d"],[14,14,"#81736d"]],[[5,8,"#536b50"],[6,8,"#849668"],[9,8,"#849668"],[10,8,"#e7d5b6"],[2,9,"#849668"],[4,9,"#e7d5b6"],[5,9,"#849668"],[6,9,"#c3a174"],[9,9,"#c3a174"],[10,9,"#536b50"],[11,9,"#849668"],[13,9,"#e7d5b6"],[2,10,"#c3a174"],[4,10,"#849668"],[5,10,"#c3a174"],[6,10,"#536b50"],[7,10,"#e7d5b6"],[8,10,"#c3a174"],[9,10,"#536b50"],[10,10,"#849668"],[11,10,"#c3a174"],[13,10,"#849668"],[2,11,"#536b50"],[3,11,"#849668"],[4,11,"#c3a174"],[5,11,"#536b50"],[6,11,"#849668"],[7,11,"#c3a174"],[8,11,"#536b50"],[9,11,"#849668"],[10,11,"#c3a174"],[11,11,"#536b50"],[12,11,"#849668"],[13,11,"#c3a174"],[2,12,"#849668"],[3,12,"#c3a174"],[4,12,"#536b50"],[5,12,"#849668"],[6,12,"#c3a174"],[7,12,"#536b50"],[8,12,"#849668"],[9,12,"#c3a174"],[10,12,"#536b50"],[11,12,"#849668"],[12,12,"#c3a174"],[13,12,"#536b50"],[2,13,"#c3a174"],[3,13,"#536b50"],[4,13,"#849668"],[5,13,"#c3a174"],[6,13,"#536b50"],[7,13,"#849668"],[8,13,"#c3a174"],[9,13,"#536b50"],[10,13,"#849668"],[11,13,"#c3a174"],[12,13,"#536b50"],[13,13,"#849668"],[1,14,"#81736d"],[2,14,"#81736d"],[3,14,"#81736d"],[4,14,"#81736d"],[5,14,"#81736d"],[6,14,"#81736d"],[7,14,"#81736d"],[8,14,"#81736d"],[9,14,"#81736d"],[10,14,"#81736d"],[11,14,"#81736d"],[12,14,"#81736d"],[13,14,"#81736d"],[14,14,"#81736d"]],[[2,8,"#849668"],[3,8,"#e7d5b6"],[6,8,"#e7d5b6"],[7,8,"#536b50"],[11,8,"#849668"],[12,8,"#e7d5b6"],[2,9,"#c3a174"],[3,9,"#536b50"],[6,9,"#536b50"],[7,9,"#849668"],[8,9,"#c3a174"],[10,9,"#849668"],[11,9,"#c3a174"],[12,9,"#536b50"],[2,10,"#536b50"],[3,10,"#849668"],[4,10,"#c3a174"],[5,10,"#536b50"],[6,10,"#849668"],[7,10,"#c3a174"],[8,10,"#536b50"],[10,10,"#c3a174"],[11,10,"#536b50"],[12,10,"#849668"],[13,10,"#c3a174"],[2,11,"#849668"],[3,11,"#c3a174"],[4,11,"#536b50"],[5,11,"#849668"],[6,11,"#c3a174"],[7,11,"#536b50"],[8,11,"#849668"],[9,11,"#e7d5b6"],[10,11,"#536b50"],[11,11,"#849668"],[12,11,"#c3a174"],[13,11,"#536b50"],[2,12,"#c3a174"],[3,12,"#536b50"],[4,12,"#849668"],[5,12,"#c3a174"],[6,12,"#536b50"],[7,12,"#849668"],[8,12,"#c3a174"],[9,12,"#536b50"],[10,12,"#849668"],[11,12,"#c3a174"],[12,12,"#536b50"],[13,12,"#849668"],[2,13,"#536b50"],[3,13,"#849668"],[4,13,"#c3a174"],[5,13,"#536b50"],[6,13,"#849668"],[7,13,"#c3a174"],[8,13,"#536b50"],[9,13,"#849668"],[10,13,"#c3a174"],[11,13,"#536b50"],[12,13,"#849668"],[13,13,"#c3a174"],[1,14,"#81736d"],[2,14,"#81736d"],[3,14,"#81736d"],[4,14,"#81736d"],[5,14,"#81736d"],[6,14,"#81736d"],[7,14,"#81736d"],[8,14,"#81736d"],[9,14,"#81736d"],[10,14,"#81736d"],[11,14,"#81736d"],[12,14,"#81736d"],[13,14,"#81736d"],[14,14,"#81736d"]]];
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
          // Narrow sunlit seams follow the slope, on the same pixel grid.
          if(depth>18&&hash(Math.floor((x+y*.7)/3),Math.floor(y/4))>.92)
            rect(x,y,1,1,m.rock[2]);
          if(depth>6&&depth<25&&hash(x,Math.floor(y/3))>.94)
            rect(x,y,1,2,m.snow[1]);
          // Broken strata follow each ridge instead of a uniform noise texture.
          const ledge=(y+Math.floor(x*.32)+Math.floor(3*Math.sin(x/13)))%13;
          if(depth>20&&ledge===0&&hash(Math.floor(x/7),Math.floor(y/13))>.32)
            rect(x,y,1,1,m.rock[3]);
          if(depth>12&&depth<43&&hash(Math.floor(x/4),Math.floor(y/3))>.95)
            rect(x,y,1,2,m.snow[2]);
        }
      }
    }
    for(let i=0;i<125;i++){
      const x=Math.floor(hash(i,4)*W),y=154+Math.floor(hash(i,5)*27);
      pine(x,y,10+Math.floor(hash(i,6)*15),true);
    }
    const ground=x=>222+Math.round(8*Math.sin(x/48)+5*Math.sin(x/21));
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
    for(const o of objects)if(o.type==="tree")pine(o.x,o.y,o.h);
    // Small stones, snow tufts and warm ground reflections add detail between homes.
    for(let i=0;i<850;i++){
      const x=Math.floor(hash(i,601)*W);
      if(homes.some(h=>Math.abs(h.x-x)<16)||Math.abs(x-320)<28)continue;
      const y=ground(x)+2+Math.floor(hash(i,602)*35);
      rect(x,y,1+Math.floor(hash(i,603)*3),1,pick(["#d9bca0","#b48d78","#8b7269","#e8cdae","#735c60"],i,604));
    }
    // Godot-exported winter tiles, editable as a PNG in Pixelorama.
    for(let i=0;i<190;i++){
      const x=Math.floor(hash(i,710)*W),y=ground(x)+4+Math.floor(hash(i,711)*27);
      if(homes.some(h=>Math.abs(h.x-x)<16)||Math.abs(x-320)<28)continue;
      const tile=winterDecor[Math.floor(hash(i,712)*winterDecor.length)];
      for(const [px,py,color] of tile)rect(x+px-8,y+py-14,1,1,color);
    }
    christmasTree(320,215);
    for(const h of homes){lamp(h.x-13,h.y);lamp(h.x+13,h.y);}
  }
  // The exported static layer avoids rebuilding the landscape on every visit.
  // Keep the procedural renderer as an offline or decoding fallback.
  const scenery=new Image();
  const sceneryReady=new Promise(resolve=>{
    scenery.onload=()=>{b.drawImage(scenery,0,0,W,H);resolve();};
    scenery.onerror=()=>{terrain();resolve();};
    scenery.src="assets/village-prerender.webp";
  });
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
  const life=globalThis.VillageLife, places=life.sites(homes);
  const policy=globalThis.VillagePolicy;
  // Evaluate the large shared network off the rendering thread.
  let worker=null;
  try{worker=new Worker("village-worker.js?v=0.7.60");}catch{}
  const pending=new Set();
  if(worker){
    worker.onmessage=e=>{
      pending.delete(e.data.id);
      if(e.data.error){
        worker?.terminate();worker=null;pending.clear();
        return;
      }
      if(e.data.evaluation){
        const m=minds[e.data.id];m.scores=e.data.evaluation.scores;
        life.interpret(m,e.data.evaluation,policy,previous);
      }
    };
    worker.onerror=()=>{worker.terminate();worker=null;pending.clear();};
  }
  const minds=villagers.map(v=>life.person(v.id));
  // Keep positions live as villagers move.
  minds.forEach((m,i)=>Object.defineProperty(m,"x",{get:()=>villagers[i].x,configurable:true}));
  const bubbles=Array.from({length:5},()=>{
    const el=document.createElement("div");el.className="village-speech";el.hidden=true;
    el.setAttribute("aria-hidden","true");stage.append(el);return {el,until:0,person:null};
  });
  function speak(v,task,t){
    const slot=bubbles.find(b=>b.until<=t);if(!slot)return;
    const m=minds[v.id];
    const line=globalThis.VillageSpeech.generate(m,task,t,globalThis.VillageLanguageModel,{damage:places.find(s=>Math.abs(s.x-m.x)<16)?.damage,
        house:places.findIndex(s=>Math.abs(s.x-m.x)<16)>=0?places.findIndex(s=>Math.abs(s.x-m.x)<16):null})
      ||life.dialogue(m,task,t);if(!line)return;
    slot.el.textContent=line;slot.person=v;slot.until=t+3;slot.el.hidden=false;
  }
  function updateVillager(v,t,dt){
    const m=minds[v.id];life.tick(m,dt);
    if(m.paused){
      if(m.plan){life.release(m);m.plan=null;}
      v.goal=null;v.taskUntil=undefined;v.action="rest";return;
    }
    if(screenCrack&&t>repairAt&&!m.plan&&repairWorker===null){
      repairWorker=v.id;v.goal=320;v.screenRepair=true;
    }
    if(v.screenRepair){
      if(Math.abs(v.x-320)>3){
        v.dir=Math.sign(320-v.x);v.x+=v.dir*Math.min(Math.abs(320-v.x),v.speed*(m.speedMultiplier||1)*dt);
        v.action="travel";return;
      }
      v.action="repair";v.repairUntil??=t+3;
      if(t>=v.repairUntil){
        screenCrack=Math.max(0,screenCrack-1);repairAt=t+2;
        v.screenRepair=false;v.repairUntil=undefined;repairWorker=null;
      }
      return;
    }
    if(v.inside){
      if(t<v.inside)return;
      v.inside=0;v.action="walk";v.until=t;
    }
    if(!m.plan&&v.taskUntil!==undefined)v.taskUntil=undefined;
    if(m.pending){speak(v,m.pending,t);m.pending=null;}
    if(m.plan&&m.plan.site.fire>0&&m.plan.goal!=="apagar fuego"){
      if(m.plan.site.reserved===m.id)m.plan.site.reserved=null;
      life.release(m);m.plan=null;v.taskUntil=undefined;
    }
    if(!m.plan){
      const features=Array(policy.inputCount).fill(.5);
      features[0]=m.hunger;features[1]=1-m.energy;features[2]=m.social;
      features[3]=.6;features[4]=Object.keys(m.trust).length/20;
      features[5]=m.energy;features[8]=Math.min(1,minds.filter(p=>p!==m&&Math.abs(p.x-m.x)<22).length/8);
      features[15]=Math.min(1,m.stock/3);features[33]=Math.min(1,m.work/10);
      features[24]=m.mood;features[25]=m.stress;features[29]=Math.min(1,m.social);
      features[34]=m.plan?1:0;features[36]=Math.min(1,m.stock/3);
      features[38]=Math.min(1,Object.keys(m.trust).length/5);
      features[47]=Math.min(1,m.work/12);features[63]=Math.min(1,m.memory.length/12);
      features[16]=Math.min(1,places.reduce((s,p)=>s+p.plants,0)/(places.length*8));
      features[17]=Math.min(1,places.reduce((s,p)=>s+p.damage,0)/(places.length*3));
      features[36]=Math.min(1,m.stock/3);features[45]=Math.min(1,m.crafts/3);
      features[41]=Math.min(1,places.filter(s=>s.fire>0).length/3);
      features[7]=Math.min(1,m.work/20);features[14]=Math.min(1,places.reduce((a,s)=>a+s.food,0)/(places.length*12));
      features[18]=Math.min(1,m.skills.repair||0);features[28]=Math.min(1,m.skills.chat||0);
      features[35]=Math.min(1,m.assignments/30);features[37]=Math.min(1,m.helped/10);
      features[39]=Math.min(1,m.failures/10);features[40]=Math.min(1,places.filter(s=>s.worker!=null).length/10);
      features[46]=Math.min(1,m.skills.water||0);features[48]=Math.min(1,m.skills.cook||0);
      features[64]=Math.min(1,places.reduce((a,s)=>a+s.damage,0)/(places.length*3));
      features[65]=Math.min(1,places.reduce((a,s)=>a+s.water,0)/(places.length*5));
      features[66]=Math.min(1,m.helped/10);features[67]=Math.min(1,m.stress);
      features[68]=Math.min(1,(m.tools||0)/3);features[69]=Math.min(1,m.skills.plant||0);
      features[70]=Math.min(1,m.skills.repair||0);features[71]=Math.min(1,m.skills.cook||0);
      const local=places.reduce((a,b)=>Math.abs(a.x-m.x)<Math.abs(b.x-m.x)?a:b);
      features[72]=1-local.wood/8;features[73]=Math.min(1,places.filter(s=>s.worker!=null).length/10);
      features[74]=1-local.water/5;features[75]=local.damage/3;
      features[76]=1-local.moisture;features[77]=1-local.food/12;
      features[78]=1-Math.min(1,(m.tools||0)/3);features[79]=Math.min(1,Object.keys(m.trust).length/5);
      features[80]=m.hunger;features[81]=m.energy;features[82]=m.social;features[83]=m.stress;
      features[84]=Math.min(1,m.failures/10);features[85]=Math.min(1,m.helped/10);
      features[86]=Math.min(1,m.assignments/30);features[87]=Math.min(1,m.stock/3);
      // Personal experience and conditions at the nearest cottage.
      const recall=m.recalled||[],episodes=m.episodes||[];
      features[88]=Math.min(1,episodes.length/16);
      features[89]=episodes.length?episodes.filter(e=>!e.ok).length/episodes.length:0;
      features[90]=Math.min(1,m.helped/10);
      features[91]=Math.min(1,Object.keys(m.trust).length/8);
      features[92]=m.skills.repair||0;features[93]=m.skills.water||0;
      features[94]=m.skills.cook||0;features[95]=m.skills.chat||0;
      features[96]=local.light??1;features[97]=Math.min(1,(local.fire||0)/2);
      features[98]=local.damage/3;features[99]=1-local.moisture;
      features[100]=1-local.food/12;features[101]=1-local.wood/8;
      features[102]=Math.min(1,places.filter(s=>s.worker!=null).length/places.length);
      features[103]=recall.length?Math.max(0,Math.min(1,recall[0].similarity)):0;
      features[104]=m.anger||0;features[105]=m.annoyance||0;
      features[106]=Math.min(1,(m.touches||0)/4);features[107]=m.mood;
      features[108]=m.memory.some(e=>e.event==="dispute"||e.event==="insult"||e.event==="hit")?1:0;
      features[109]=forcedDay===null?(new Date().getHours()>=6&&new Date().getHours()<19?1:0):Number(forcedDay);
      features[110]=Math.min(1,screenCrack/5);features[111]=repairWorker===v.id?1:0;

      if(t-(m.neuralAt??-100)>12+m.id%7&&!pending.has(m.id)){
        m.neuralAt=t;
        if(worker){pending.add(m.id);worker.postMessage({id:m.id,features});}
        else if(!m.scores){
          // Safe lightweight fallback when workers are unavailable.
          m.scores=policy.targets(features);
        }
      }
      if(!m.scores)m.scores=policy.targets(features);
      life.reflect(m,places,minds,m.scores,policy.actions,t);
      m.plan=life.plan(m,places,minds,v.home.x,t,m.scores,policy.actions);
      if(!m.plan){v.action="walk";return;}
      v.goal=m.plan.x;
    }
    const plan=m.plan;
    // Replan when another neighbor has already resolved the need.
    if(!life.viable(m,plan)){
      life.release(m);m.plan=null;v.taskUntil=undefined;return;
    }
    if(plan.other!==null){
      const other=minds.find(p=>p.id===plan.other);
      if(other)v.goal=other.x;
    }
    if(Math.abs(v.goal-v.x)>3){
      v.dir=Math.sign(v.goal-v.x)||1;v.x+=v.dir*Math.min(Math.abs(v.goal-v.x),v.speed*(m.speedMultiplier||1)*dt);
      v.action="travel";return;
    }
    v.x=v.goal;
    const task=plan.steps[plan.index];v.action=task;

    if(v.taskUntil===undefined)v.taskUntil=t+2+hash(v.id,Math.floor(t))*2;
    if(t<v.taskUntil)return;
    const ok=life.complete(m,task,plan.site,minds,t,plan.other);
    if(ok)speak(v,task,t);
    v.taskUntil=undefined;
    if(!ok||++plan.index>=plan.steps.length){life.release(m);m.plan=null;}
  }
  const cottageSprites=new Map();
  function drawCottage(x,y,damage){
    const key=x+":"+damage;
    let sprite=cottageSprites.get(key);
    if(!sprite){
      sprite=document.createElement("canvas");sprite.width=64;sprite.height=40;
      const previousTarget=target;
      target=sprite.getContext("2d");target.translate(32-x,30-y);
      cottage(x,y,damage);target=previousTarget;cottageSprites.set(key,sprite);
    }
    target.drawImage(sprite,x-32,y-30);
  }
  const incidentClock={clock:0,index:0,time:0};
  function drawVillageDetails(t){
    for(const site of places){
      const x=site.x,y=215;
      drawCottage(x,y,site.damage);
      if(site.shop&&site.damage<2){
        rect(x-14,y-18,28,15,"#673d35");
        rect(x-12,y-16,24,10,"#c58a53");
        rect(x-15,y-20,30,3,"#b34d3b");
        for(let k=0;k<10;k++)rect(x-14+k*3,y-17,3,3,k%2?"#f0d09a":"#b34d3b");
        rect(x-8,y-25,16,5,"#56362e");
        rect(x-7,y-24,14,3,"#eac37c");
        for(let k=0;k<Math.min(5,site.shop.stock);k++)rect(x-10+k*4,y-10,3,3,k%2?"#ddae55":"#a6b76c");
      }
      if(site.scorch){
        for(let i=0;i<site.scorch*12;i++){
          const dx=Math.floor(hash(x+i,94)*37)-18,dy=Math.floor(hash(x+i,95)*5);
          rect(x+dx,y-2+dy,2,1,["#3a302d","#59403a","#705045"][i%3]);
        }
      }
      const blastAge=t-(site.blastAt??-1000);
      if(blastAge>=0&&blastAge<3){
        // Integer-grid expanding flash, flying fragments and rising smoke.
        const a=blastAge, radius=3+Math.floor(Math.min(a,1)*29);
        if(a<1){
          for(let i=0;i<36;i++){
            const angle=i*Math.PI*2/36;
            const dx=Math.round(Math.cos(angle)*radius),dy=Math.round(Math.sin(angle)*radius*.7);
            rect(x+dx,y-12+dy,3,3,a<.4?"#ffe59a":"#e88b42");
          }
        }
        if(a<.55){
          for(let dx=-radius;dx<=radius;dx+=2)for(let dy=-radius;dy<=radius;dy+=2)
            if(dx*dx+dy*dy<radius*radius*.65)
              rect(x+dx,y-12+dy,2,2,["#fff1b5","#ffbd62","#e87735"][Math.floor(hash(dx+x,dy)*3)]);
        }
        for(let i=0;i<24;i++){
          const vx=(hash(x+i,96)-.5)*38,vy=-9-hash(x+i,97)*17;
          const dx=Math.round(vx*a),dy=Math.round(vy*a+7*a*a);
          if(a<2)rect(x+dx,y-12+dy,2,2,i%2?"#ad8058":"#63483b");
        }
        for(let i=0;i<16;i++){
          const dx=Math.round((hash(x+i,98)-.5)*(8+a*18));
          const dy=Math.round(a*9+hash(x+i,99)*a*8);
          rect(x+dx,y-17-dy,3+Math.floor(a*2),3,["#76635b","#88756a","#695952"][i%3]);
        }
      }
      if(site.shop&&site.damage<2){
        // Distinct pixel storefront with a striped awning.
        rect(x-13,y-9,26,2,"#5a3832");
        for(let i=0;i<13;i++)rect(x-13+i*2,y-9,2,3,i%2?"#f0c889":"#ad5544");
        rect(x-6,y-15,12,4,"#704638");rect(x-5,y-14,10,2,"#e2b86f");
        for(let i=0;i<Math.min(4,site.shop.stock);i++)rect(x-10+i*3,y-5,2,2,"#e7a44f");
      }
      // Garden beds and plants share the same pixel grid as the cottages.
      rect(x-12,y+4,24,4,"#654733");rect(x-11,y+4,22,2,"#886044");
      for(let i=0;i<site.plants;i++){
        const px=x-10+i*3,py=y+4;
        rect(px,py-3,1,4,"#527842");rect(px-1,py-3,3,2,"#83a85a");
        if(site.moisture>.5)rect(px,py-4,2,2,"#dbac5b");
      }
      // Brief pixel debris stays on the simulated cottage canvas.
      const scuffleAge=t-(site.scuffleAt??-1000);
      if(scuffleAge>=0&&scuffleAge<2){
        for(let i=0;i<9;i++){
          const dx=((i*7)%19)-9;
          const py=y-12-Math.round(Math.sin(Math.PI*scuffleAge/2)*(3+i%4));
          rect(x+dx,py,2,2,i%2?"#ba8859":"#e1b278");
        }
      }
      // Cracks disappear as repairs finish.
      for(let i=0;i<(site.damage===1?1:0);i++){
        const cx=x-9+i*7;
        rect(cx,y-19,2,4,"#382b2c");rect(cx+1,y-15,2,3,"#382b2c");
        rect(cx-1,y-12,2,3,"#382b2c");
      }
      if(site.built)for(let i=0;i<site.built;i++){
        // A completed wooden planter grows beside the cottage.
        const bx=x-14+i*7;
        rect(bx,y+9,6,4,"#78523a");rect(bx,y+9,6,1,"#c69766");
        rect(bx+2,y+6,2,3,"#779953");
      }
      if(site.fire>0){
        for(let j=0;j<18;j++){
          const fx=x-12+(j*7)%25,phase=(t*3+j*2)%10;
          const fy=y-8-Math.floor(phase)-((j%3)*3);
          rect(fx,fy,3,4,j%3===0?"#ffd46b":j%3===1?"#ed793b":"#c8442e");
          rect(fx+1,fy-2,1,3,"#ffad4d");
        }
        for(let j=0;j<7;j++){
          const phase=(t*.27+j/7)%1;
          rect(x-7+Math.floor(hash(x+j,104)*14+phase*7),y-25-Math.floor(phase*21),
            3+Math.floor(phase*3),3,["#78655b","#89766b","#64564f"][j%3]);
        }
        // Small pixel light pools around the fire without covering the scene.
        for(let dy=-10;dy<=10;dy+=3)for(let dx=-16;dx<=16;dx+=3){
          const d=dx*dx+dy*dy*2;
          if(d<250)rect(x+dx,y-13+dy,3,3,"rgba(255,151,53,"+(.28*(1-d/250)).toFixed(3)+")");
        }
      }
      if(site.moisture>.55)rect(x-12,y+5,24,1,"#554c40");
      if(t-(site.repaired??-100)<3||t-(site.builtAt??-100)<3){
        rect(x-4,y-21,2,2,"#ffdb86");rect(x+4,y-17,2,2,"#ffdb86");
      }
      if(t-(site.watered??-100)<3){
        const phase=Math.floor(t*5)%3;
        for(let i=0;i<4;i++)rect(x-8+i*5,y+phase-1,1,2,"#92bdcf");
      }
    }
  }
  function person(v,t){
    if(v.inside)return;
    const x=Math.round(v.x),y=216,walk=v.action==="walk"||v.action==="play"||v.action.startsWith("travel");
    const stride=walk?Math.floor(t*12+v.phase)%2:0;
    // Mirror the face and accessories around the character's center.
    target.save();
    target.translate(x,0);target.scale(v.dir<0?-1:1,1);target.translate(-x,0);
    const skin=["#e4b38b","#c8916d","#a96e50","#efc49b"][v.id%4];
    const scarf=["#e6aa55","#bd5341","#9ab779","#e3c89b","#bd8190"][v.id%5];
    rect(x-1,y-7,3,3,skin);rect(x-2,y-8,4,2,v.coat);
    rect(x-2,y-9,3,1,scarf);rect(x-1,y-5,3,1,scarf);
    rect(x+2,y-6,1,1,"#d5a17e");rect(x+1,y-6,1,1,"#493432");
    rect(x-1,y-4,3,3,v.coat);rect(x-2,y-4,1,3,v.coat);rect(x+2,y-4,1,3,v.coat);
    rect(x-1,y-4,3,1,scarf);
    rect(x-1,y-3,1,2,"#d7a46b");rect(x+2,y-4,1,2,skin);
    rect(x-1-stride,y-1,1,2,"#302d40");rect(x+stride,y-1,1,2,"#302d40");
    if(v.action==="eat")rect(x+2,y-4+Math.floor(t*3)%2,1,2,"#e4ad63");
    if(v.action==="spar")rect(x+v.dir*(2+Math.floor(t*7)%2),y-4,2,2,"#d5a17e");
    if(v.action==="build"){
      rect(x+3,y-6+Math.floor(t*5)%3,3,2,"#a77c59");
      rect(x+5,y-2,4,2,"#886146");
    }
    if(v.action==="extinguish"){rect(x+2,y-5,5,3,"#9d9c87");rect(x+7,y-6,3,2,"#8fc7d8");}
    if(v.action==="repair"||v.action==="water"||v.action==="plant"){
      const phase=Math.floor(t*5)%3;
      if(v.action==="repair"){rect(x+3,y-8+phase,2,5,"#ad8153");rect(x+2,y-9+phase,5,2,"#b5a9a0");}
      else if(v.action==="water"){rect(x+2,y-5,5,3,"#799b9a");rect(x+7,y-5+phase,2,1,"#a2c8d4");}
      else {rect(x+3,y-4+phase,2,3,"#83a85a");}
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
    if(v.giftUntil>t){
      rect(x+3,y-6,4,4,"#bd5341");rect(x+4,y-6,1,4,"#f0c66d");rect(x+3,y-5,4,1,"#f0c66d");
    }
    if(v.angry>t){
      rect(x+1,y-7,2,1,"#8f302b");rect(x-3,y-11,1,2,"#f08355");
      rect(x+3,y-11,1,2,"#f08355");
    }
    if(v.bump>t){rect(x-4,y-10,2,2,"#ffce6e");rect(x+3,y-11,2,2,"#ffce6e");}
    target.restore();
  }
  // Sandbox tools operate on the same coordinates used by the simulation.
  let tool="move",held=null,hover=null;
  const tools=document.createElement("div");tools.className="sandbox-tools";
  tools.setAttribute("aria-label","Herramientas de la aldea");
  const toolList=[["move","Mover"],["gift","Regalo"],["tap","Toque"],["hit","Golpe"],["chat","Hablar"],["insult","Broma"]];
  for(const [id,label] of toolList){
    const button=document.createElement("button");button.type="button";button.textContent=label;
    button.setAttribute("aria-pressed",String(id===tool));
    button.addEventListener("click",()=>{
      tool=id;tools.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
    });tools.append(button);
  }
  stage.after(tools);
  const command=document.querySelector(".village-director-panel");
  const log=command.querySelector(".director-log");
  const input=command.querySelector("input");
  function message(who,text){
    const row=document.createElement("p");row.textContent=who+": "+text;log.append(row);
    while(log.children.length>8)log.firstElementChild.remove();
    log.scrollTop=log.scrollHeight;
  }
  let forcedDay=null,forcedSnow=null,screenCrack=0,repairAt=0,repairWorker=null,thrown=null,selected=null;
  function interact(v,kind,text,t){
    if(!v)return;
    const result=life.interact?.(minds[v.id],kind,text,t);
    if(!result)return;
    if(result.command==="day")forcedDay=true;
    if(result.command==="night")forcedDay=false;
    if(result.command==="snow")forcedSnow=true;
    if(result.command==="clear")forcedSnow=false;
    if(result.command==="repair"){repairAt=t;screenCrack=Math.max(0,screenCrack);}
    if(result.command==="lights")for(const site of places)site.light=1;
    if(result.crack){screenCrack=Math.min(5,screenCrack+1);repairAt=t+12;}
    if(result.throwItem)thrown={t,x:v.x};
    if(result.angry){v.angry=t+5;v.bump=t+1;}
    const slot=bubbles.find(b=>b.person===v)||bubbles.find(b=>b.until<=t)||bubbles[0];
    if(result.line){slot.el.textContent=result.line;slot.person=v;slot.until=t+3;slot.el.hidden=false;}
  }
  command.addEventListener("submit",e=>{
    e.preventDefault();
    const text=input.value.trim();if(!text)return;
    message("Tú",text);
    const normalized=text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    const rescue=/\b(rescata|rescate|emergencia|salva)\b/.test(normalized);
    const order=(rescue&&!/\b(no|nunca|tampoco)\b/.test(normalized)?globalThis.VillagePlanner.rescue(places):null)||
      globalThis.VillagePlanner.plan(text,globalThis.VillageDirector)||
      globalThis.VillageDirector.parse(text)||
      globalThis.VillageIntent?.suggest(text,globalThis.VillageIntentModel,globalThis.VillageDirector);
    if(order){
      const environment={};
      const result=globalThis.VillageDirector.apply(order,places,minds,previous,environment);
      if(environment.day!==undefined)forcedDay=environment.day;
      if(environment.snow!==undefined)forcedSnow=environment.snow;
      if(environment.screenRepair){repairAt=previous;screenCrack=Math.max(0,screenCrack);}
      const slot=bubbles.find(b=>b.until<=previous)||bubbles[0];
      const reply=result?(globalThis.VillageSpeech.answer(order,result,globalThis.VillageLanguageModel)||order.line):"No encontré esa casa. Elige un número válido.";
      message("Guía",reply);
      slot.el.textContent=reply;slot.person=selected||villagers[0];
      slot.until=previous+4;slot.el.hidden=false;
      if(result)for(const v of villagers){
        if(minds[v.id].plan&&["gatherMeal","gatherStay"].includes(minds[v.id].directive)){
          life.release(minds[v.id]);minds[v.id].plan=null;v.taskUntil=undefined;
        }
      }
    }else {
      message("Guía","No entendí esa orden. Puedes preguntar por el estado, reparar casas, cambiar el clima o reunir a los vecinos. También puedes encadenar órdenes con «luego».");
    }
    input.value="";
  });
  function point(e){
    const v=viewport();
    return {x:v.left+(e.clientX-v.r.left)/v.scale,y:v.top+(e.clientY-v.r.top)/v.scale};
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
  let hoverPerson=null,hoverSince=0;
  function touchPerson(v,t){
    const reaction=life.touch(minds[v.id],t);if(!reaction)return;
    const slot=bubbles.find(b=>b.until<=t||b.person===v);
    if(slot){slot.el.textContent=reaction.line;slot.person=v;slot.until=t+3;slot.el.hidden=false;}
    v.bump=t+1.5;v.angry=t+(reaction.angry?5:2);
    if(reaction.angry){
      const m=minds[v.id];life.release(m);m.plan=null;v.taskUntil=undefined;
      const away=v.x<320?-1:1;
      v.x=Math.max(8,Math.min(W-8,v.x+away*8));v.dir=away;
    }
  }
  window.addEventListener("pointerdown",e=>{
    if(e.target!==canvas)return;
    if(e.target.closest("a,button,input,form,header,footer,.sandbox-tools,.arc-hero,.lobby-heading,main p"))return;
    const p=point(e),v=nearest(p);if(!v)return;
    const now=previous;
    selected=v;
    if(tool==="hit"||tool==="chat"||tool==="insult"){
      if(tool==="chat"||tool==="insult"){
        const text=window.prompt(tool==="chat"?"¿Qué quieres decirle?":"Escribe una broma para el habitante");
        if(text===null)return;
        interact(v,tool,text,now);
      }else interact(v,"hit","",now);
      return;
    }
    if(tool==="gift"){
      const m=minds[v.id],line=life.receivePlayerGift(m,now);
      v.angry=0;v.bump=0;v.giftUntil=now+3;
      const slot=bubbles.find(b=>b.person===v)||bubbles.find(b=>b.until<=now)||bubbles[0];
      slot.el.textContent=line;slot.person=v;slot.until=now+3;slot.el.hidden=false;
      return;
    }
    touchPerson(v,now);
    if(tool==="move"){held=v;v.dragged=true;react(v,"rest",now);e.preventDefault();}
    else{v.bump=now+1;react(v,"play",now);v.dir*=-1;}
  });
  window.addEventListener("pointermove",e=>{
    if(!held&&e.target!==canvas)return;
    hover=point(e);
    if(e.pointerType==="mouse"&&!held&&tool==="tap"){
      const person=nearest(hover);
      if(person!==hoverPerson){hoverPerson=person;hoverSince=previous;}
      else if(person&&previous-hoverSince>1.2){touchPerson(person,previous);hoverSince=previous;}
    }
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
    const now=new Date(),hour=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600,day=forcedDay??(hour>=6&&hour<19);
    if(day){
      for(let y=0;y<33;y++)rect(0,y,W,1,["#659cc5","#75a9cf","#8db9d7","#a6c9df"][Math.min(3,Math.floor(y/9))]);
    }
    const phase=day?Math.max(0,Math.min(1,(hour-6)/13)):Math.max(0,Math.min(1,((hour+5)%24)/11));
    const cx=28+Math.round(phase*(W-56));
    const sunX=Math.min(W-25,cx),sunY=28;
    for(let dy=-14;dy<=14;dy++)for(let dx=-14;dx<=14;dx++){
      const d=dx*dx+dy*dy;
      if(d>169)continue;
      if(day){
        const c=d>135?"#d88843":d>90?"#efb555":hash(dx,dy)>.8?"#fff1ad":"#ffda79";
        rect(sunX+dx,sunY+dy,1,1,c);
      }else{
        const crater=(dx+4)**2+(dy-2)**2<12||(dx-5)**2+(dy+5)**2<7;
        const c=d>135?"#a49e87":crater?"#a8a697":hash(dx,dy)>.7?"#e0d7b6":"#c9c6ae";
        rect(sunX+dx,sunY+dy,1,1,c);
      }
    }
    if(day){ctx.fillStyle="rgba(236,179,102,.12)";ctx.fillRect(0,33,W,H-33);}
    for(const h of homes){
      if((places.find(s=>s.x===h.x)?.damage||0)<2)for(let i=0;i<5;i++){
        const p=(t*.14+i/5)%1;
        rect(h.x+10+Math.floor(p*8),h.y-29-Math.floor(p*15),2+Math.floor(p*3),2+Math.floor(p*2),["#9aaac2","#899bb6","#7487a5"][Math.min(2,Math.floor(p*3))]);
      }
      const site=places.find(s=>s.x===h.x);
      for(const lx of [h.x-13,h.x+13]){
        const strength=(.12+.06*Math.sin(t*1.3+lx))*(site?.light??1);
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
    drawVillageDetails(t);
    const dt=Math.max(0,Math.min(.25,t-previous));previous=t;
    if(!reduced){
      life.replenish(places,dt);incidentClock.time=t;
      const incident=life.incidents(places,dt,incidentClock);
      if(incident){
        const site=places[(incidentClock.index-1)%places.length];
        for(const m of minds)if(Math.abs(m.x-site.x)<100)m.pending=incident;
      }
    }
    villagers.forEach(v=>{if(!reduced&&!v.dragged)updateVillager(v,t,dt);person(v,t);});
    if(thrown){
      const age=t-thrown.t;
      if(age<1.5){
        const x=thrown.x+(hover?.x??320)-thrown.x;
        const f=age/1.5;
        rect(thrown.x+(x-thrown.x)*f,200-65*Math.sin(f*Math.PI),4,4,"#bd915c");
      }else thrown=null;
    }
    // Damage is drawn only inside the village canvas.
    for(let n=0;n<screenCrack;n++){
      const ox=80+n*115,oy=40+n%2*70;
      for(let i=0;i<15;i++){
        rect(ox+i*2,oy+i*2+(i%3),2,2,"#594a48");
        if(i<8)rect(ox-i*2,oy+i*2,2,2,"#594a48");
      }
    }
    for(let i=0;i<(forcedSnow===false?0:forcedSnow===true?220:110);i++){
      const x=(Math.floor(hash(i,31)*W+t*(2+hash(i,32)*4)))%W;
      const y=(Math.floor(hash(i,33)*H+t*(3+hash(i,34)*4)))%H;
      rect(x,y,i%4===0?2:1,i%4===0?2:1,"#d0dcef");
    }
    const view=viewport(),bounds=view.r,scale=view.scale;
    for(const bubble of bubbles){
      if(!bubble.person||bubble.until<=t){bubble.el.hidden=true;continue;}
      const v=bubble.person;
      const screenX=(v.x-view.left)*scale;
      if(screenX<0||screenX>bounds.width){bubble.el.hidden=true;continue;}
      bubble.el.hidden=false;
      const half=Math.max(0,Math.min(bounds.width/2-4,bubble.el.offsetWidth/2||65));
      bubble.el.style.left=Math.max(half+4,Math.min(bounds.width-half-4,screenX))+"px";
      const height=bubble.el.offsetHeight||24;
      bubble.el.style.top=Math.max(height/2+4,Math.min(bounds.height-height/2-4,(202-view.top)*scale))+"px";
    }
  }
  let last=-1;
  function frame(ms){
    const tick=Math.floor(ms/125);
    if(tick!==last){draw(tick*.125);last=tick;}
  }
  let animationFrame=0, sceneryLoaded=false;
  function resume(){
    if(sceneryLoaded&&!reduced&&!document.hidden&&!animationFrame)
      animationFrame=requestAnimationFrame(runFrame);
  }
  function runFrame(ms){animationFrame=0;frame(ms);if(!reduced&&!document.hidden)animationFrame=requestAnimationFrame(runFrame);}
  sceneryReady.then(()=>{sceneryLoaded=true;draw(0);resume();});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){cancelAnimationFrame(animationFrame);animationFrame=0;}
    else resume();
  });
})();

