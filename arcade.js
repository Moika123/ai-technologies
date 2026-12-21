(() => {
  "use strict";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion) {
    const scenery = document.createElement("div");
    scenery.className = "village-effects";
    scenery.setAttribute("aria-hidden","true");
    // Positions follow the village artwork.
    for (const [x,y] of [[19,30],[27,43],[36,41],[47,57],[56,59],[71,43],[83,38],[91,53],[95,30]]) {
      const light=document.createElement("i");light.className="village-light";
      light.style.left=x+"%";light.style.top=y+"%";
      light.style.animationDelay=(-x%7)+"s";scenery.append(light);
    }
    for(const [x,y] of [[18,20],[74,34],[90,22]]){
      const chimney=document.createElement("span");chimney.className="chimney";
      chimney.style.left=x+"%";chimney.style.top=y+"%";
      for(let n=0;n<7;n++){
        const puff=document.createElement("i");
        puff.style.animationDelay=(-n*.8)+"s";chimney.append(puff);
      }
      scenery.append(chimney);
    }
    document.body.prepend(scenery);
    let queued=false;
    const updateScroll=()=>{
      const offset=Math.min(window.scrollY,500);
      scenery.style.transform="translateY("+(-Math.round(offset*.12/4)*4)+"px)";
      queued=false;
    };
    window.addEventListener("scroll",()=>{
      if(!queued){queued=true;requestAnimationFrame(updateScroll);}
    },{passive:true});
    updateScroll();
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){entry.target.classList.add("pixel-visible");observer.unobserve(entry.target);}
      });
    },{threshold:.08});
    document.addEventListener("DOMContentLoaded",()=>{});
    window.addEventListener("load",()=>{
      document.querySelectorAll(".game-card,.lobby-heading,#player").forEach(el=>{el.classList.add("pixel-reveal");observer.observe(el);});
    },{once:true});
  }
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const snow = document.createElement("div");
    snow.className = "snowfall";
    snow.setAttribute("aria-hidden","true");
    for(let i=0;i<36;i++){
      const flake=document.createElement("i");
      flake.style.left=((i*37)%100)+"%";
      flake.style.setProperty("--size",(2+i%3)*2+"px");
      flake.style.setProperty("--speed",(9+i%8)+"s");
      flake.style.setProperty("--delay",-(i%13)+"s");
      flake.style.setProperty("--drift",(i%2?35:-35)+"px");
      snow.append(flake);
    }
    document.body.append(snow);
  }
  let introSeen = false;
  try { introSeen = sessionStorage.getItem("arcadePixelIntro") === "1"; } catch {}
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && !introSeen) {
    const intro = document.createElement("div");
    intro.className = "pixel-intro";
    intro.setAttribute("aria-hidden", "true");
    const palette = ["#496c42","#76964e","#92ad62","#ad8a55","#354e35","#8db9a0"];
    for (let y=0;y<8;y++) for(let x=0;x<8;x++){
      const tile=document.createElement("i");
      tile.style.setProperty("--x",x*12.5+"%");
      tile.style.setProperty("--y",y*12.5+"%");
      tile.style.setProperty("--pixel",palette[(x*7+y*3)%palette.length]);
      tile.style.setProperty("--dx",(x-3.5)*22+"px");
      tile.style.setProperty("--dy",(y-3.5)*18+"px");
      tile.style.setProperty("--delay",((x+y)%5)*.035+"s");
      intro.append(tile);
    }
    document.body.append(intro);
    window.setTimeout(()=>intro.remove(),1200);
    try { sessionStorage.setItem("arcadePixelIntro","1"); } catch {}
  }
  const $ = id => document.getElementById(id);
  const canvas = $("screen"), ctx = canvas.getContext("2d"), W = 640, H = 480;
  const games = [
    {id:"snake",name:"Serpiente",desc:"Come y crece sin chocar.",tone:"#475839",glow:"#92ba6366",tag:"Reflejos",art:"snake",help:"Usa las flechas o desliza para cambiar de dirección."},
    {id:"break",name:"Rompe bloques",desc:"Destruye la pared con tu pelota.",tone:"#65403c",glow:"#e2855966",tag:"Arcade",art:"break",help:"Mueve la barra con el dedo o las flechas izquierda y derecha."},
    {id:"space",name:"Defensa espacial",desc:"Esquiva y derrota a la flota.",tone:"#493b62",glow:"#ad83df66",tag:"Acción",art:"space",help:"Muévete a los lados y dispara con espacio o el botón."},
    {id:"memory",name:"Memoria",desc:"Encuentra las parejas ocultas.",tone:"#624b35",glow:"#e5b86c66",tag:"Puzle",art:"memory",help:"Toca dos cartas o elige sus números con los botones para encontrar parejas."},
    {id:"tiles",name:"2048",desc:"Combina números hasta llegar a 2048.",tone:"#5d3938",glow:"#dc777066",tag:"Estrategia",art:"tiles",help:"Desliza o usa las flechas para mover y combinar las fichas."},
    {id:"pong",name:"Pong",desc:"Juega contra la computadora.",tone:"#344b40",glow:"#69b89566",tag:"Deporte",art:"pong",help:"Mueve tu barra arriba y abajo con el dedo o las flechas."}
  ];
  const colors = ["#efbd70","#de785e","#9dbb73","#b296d7","#69b6a3","#e49aaf","#f2d793","#a6aa83"];
  const rect = (x,y,w,h,c) => {ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const circle = (x,y,r,c) => {
    ctx.fillStyle=c;
    const unit=3;
    for(let dy=-r;dy<r;dy+=unit){
      const half=Math.floor(Math.sqrt(Math.max(0,r*r-dy*dy))/unit)*unit;
      if(half)ctx.fillRect(Math.round(x-half),Math.round(y+dy),half*2,unit);
    }
  };
  const label = (s,x,y,size=22,c="#f4e8cd") => {ctx.fillStyle=c;ctx.font="600 "+size+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(s,x,y);};
  const shuffle = a => {for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const rand = n => Math.floor(Math.random()*n);
  const art = {
    snake: '<path d="M38 76h65q18 0 18-18t-18-18H85" fill="none" stroke="#a9cb78" stroke-width="17" stroke-linecap="round"/><circle cx="83" cy="40" r="12" fill="#d0df98"/><circle cx="79" cy="36" r="2" fill="#263126"/><circle cx="153" cy="64" r="9" fill="#dd805d"/>',
    break: '<g fill="#d98765"><rect x="34" y="24" width="38" height="15" rx="4"/><rect x="78" y="24" width="38" height="15" rx="4"/><rect x="122" y="24" width="38" height="15" rx="4"/></g><g fill="#e6b879"><rect x="49" y="45" width="38" height="14" rx="4"/><rect x="93" y="45" width="38" height="14" rx="4"/><circle cx="118" cy="76" r="6"/><rect x="67" y="91" width="68" height="8" rx="4"/></g>',
    space: '<path d="M96 20l25 45-25-9-25 9z" fill="#bb9bdc"/><path d="M88 65l8 20 8-20" fill="#f1ae72"/><g fill="#e6c688"><circle cx="49" cy="31" r="3"/><circle cx="147" cy="43" r="4"/><circle cx="129" cy="22" r="2"/></g>',
    memory: '<g fill="#a77c52" stroke="#e2bd83" stroke-width="2"><rect x="48" y="23" width="42" height="62" rx="7" transform="rotate(-9 69 54)"/><rect x="103" y="23" width="42" height="62" rx="7" transform="rotate(9 124 54)"/></g><g fill="#f0d49d"><path d="M69 38l11 17-11 17-11-17z"/><path d="M124 38l11 17-11 17-11-17z"/></g>',
    tiles: '<g fill="#d57d69"><rect x="48" y="24" width="43" height="34" rx="6"/><rect x="98" y="24" width="43" height="34" rx="6"/></g><g fill="#d8a676"><rect x="48" y="64" width="43" height="34" rx="6"/><rect x="98" y="64" width="43" height="34" rx="6"/></g><g fill="#38291f" font-size="20" font-weight="bold" text-anchor="middle"><text x="69" y="48">2</text><text x="119" y="48">4</text><text x="69" y="88">8</text><text x="119" y="88">16</text></g>',
    pong: '<g fill="#a3c798"><rect x="39" y="32" width="10" height="48" rx="5"/><rect x="143" y="46" width="10" height="48" rx="5"/><circle cx="99" cy="54" r="8"/></g><path d="M96 19v78" stroke="#a3c798" stroke-dasharray="5 6" opacity=".5"/>'
  };
  games.forEach(g => {
    const b=document.createElement("button");b.className="game-card";b.type="button";
    b.innerHTML='<div class="game-art" style="--tone:'+g.tone+';--glow:'+g.glow+'"><svg viewBox="0 0 192 110" aria-hidden="true">'+art[g.art]+'</svg></div><span class="game-copy"><b>'+g.name+'</b><small>'+g.desc+'</small><em>'+g.tag+' · Jugar →</em></span>';
    const svg=b.querySelector("svg");
    svg.setAttribute("xmlns","http://www.w3.org/2000/svg");
    const bitmap=new Image();
    bitmap.onload=()=>{
      const pixel=document.createElement("canvas");pixel.width=64;pixel.height=37;
      pixel.setAttribute("aria-hidden","true");
      const brush=pixel.getContext("2d");brush.imageSmoothingEnabled=false;
      brush.drawImage(bitmap,0,0,64,37);svg.replaceWith(pixel);
    };
    bitmap.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(svg));
    b.addEventListener("click",()=>open(g));$("game-grid").append(b);
  });
  let game=null,s={},running=false,frame=0,last=0,score=0,best=0,keys=new Set(),pointer=null;
  const storageKey = () => "aiTechnologies.arcade.best."+game.id;
  function readBest(){try{return Number(localStorage.getItem(storageKey()))||0;}catch{return 0;}}
  function points(n){score+=n;if(score>best){best=score;try{localStorage.setItem(storageKey(),String(best));}catch{}}hud();}
  function hud(){$("score").textContent=score;$("best").textContent=best;}
  function stop(){running=false;cancelAnimationFrame(frame);keys.clear();pointer=null;}
  function overlay(title,copy,button){$("overlay-title").textContent=title;$("overlay-text").textContent=copy;$("start").textContent=button;$("overlay").hidden=false;}
  function end(message){stop();overlay(message,"Puntos: "+score,"Jugar otra vez");}
  function open(g){stop();game=g;best=readBest();score=0;hud();$("lobby").hidden=true;$("player").hidden=false;$("game-title").textContent=g.name;$("instructions").textContent=g.help;$("arc-status").textContent="";makeControls();init();draw();overlay(g.name,g.help,"Jugar");canvas.focus({preventScroll:true});}
  function close(){stop();game=null;$("player").hidden=true;$("lobby").hidden=false;$("game-grid").querySelector("button")?.focus({preventScroll:true});}
  function init(){
    score=0;hud();s={time:0};
    if(game.id==="snake")Object.assign(s,{body:[[10,10],[9,10],[8,10]],dir:[1,0],next:[1,0],food:[20,10],tick:0});
    if(game.id==="break")Object.assign(s,{p:260,x:320,y:320,vx:180,vy:-225,bricks:Array.from({length:50},(_,i)=>({x:16+(i%10)*61,y:30+Math.floor(i/10)*23,alive:true}))});
    if(game.id==="space")Object.assign(s,{p:320,shots:[],enemies:Array.from({length:24},(_,i)=>({x:70+(i%8)*66,y:50+Math.floor(i/8)*40,alive:true})),enemyShots:[],cool:0,fire:false,dir:1,life:3});
    if(game.id==="memory")Object.assign(s,{cards:shuffle([...Array(16)].map((_,i)=>i%8)),open:[],matched:new Set(),delay:0,moves:0});
    if(game.id==="tiles"){s.board=Array(16).fill(0);addTile();addTile();}
    if(game.id==="pong")Object.assign(s,{p:200,ai:200,x:320,y:240,vx:220,vy:130,op:0});
    $("extra").textContent="";
  }
  function addTile(){const empty=s.board.map((v,i)=>v?null:i).filter(i=>i!==null);if(empty.length)s.board[empty[rand(empty.length)]]=Math.random()<.9?2:4;}
  function moveTile(d){
    const old=s.board.join(),b=s.board.slice();let gain=0;
    for(let line=0;line<4;line++){
      const ids=Array.from({length:4},(_,j)=>d==="left"?line*4+j:d==="right"?line*4+3-j:d==="up"?j*4+line:(3-j)*4+line);
      const vals=ids.map(i=>b[i]).filter(Boolean),out=[];
      for(let j=0;j<vals.length;j++){if(vals[j]===vals[j+1]){out.push(vals[j]*2);gain+=vals[j]*2;j++;}else out.push(vals[j]);}
      ids.forEach((i,j)=>s.board[i]=out[j]||0);
    }
    if(old!==s.board.join()){points(gain);addTile();draw();}
    if(s.board.includes(2048)){end("¡Llegaste a 2048!");return;}
    if(!s.board.includes(0)&&!s.board.some((v,i)=>(i%4<3&&v===s.board[i+1])||(i<12&&v===s.board[i+4])))end("Sin movimientos");
  }
  function update(dt){
    s.time+=dt;
    if(game.id==="snake"){
      if(s.time<.13)return;s.time=0;s.dir=s.next;const h=[s.body[0][0]+s.dir[0],s.body[0][1]+s.dir[1]];
      const eat=h[0]===s.food[0]&&h[1]===s.food[1],body=eat?s.body:s.body.slice(0,-1);
      if(h[0]<0||h[0]>=24||h[1]<0||h[1]>=18||body.some(p=>p[0]===h[0]&&p[1]===h[1])){end("Fin de partida");return;}
      s.body.unshift(h);if(!eat)s.body.pop();else{points(10);const free=[];for(let y=0;y<18;y++)for(let x=0;x<24;x++)if(!s.body.some(p=>p[0]===x&&p[1]===y))free.push([x,y]);if(!free.length){end("¡Tablero completo!");return;}s.food=free[rand(free.length)];}
    }
    if(game.id==="break"){
      if(keys.has("left"))s.p-=360*dt;if(keys.has("right"))s.p+=360*dt;s.p=Math.max(0,Math.min(W-120,s.p));
      const ox=s.x,oy=s.y;s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(s.x<7||s.x>W-7){s.vx*=-1;s.x=Math.max(7,Math.min(W-7,s.x));}if(s.y<7){s.vy=Math.abs(s.vy);s.y=7;}
      if(s.vy>0&&s.y>=432&&oy<444&&s.x>=s.p-7&&s.x<=s.p+127){s.vy=-Math.abs(s.vy);s.vx=(s.x-s.p-60)*5;s.y=431;}
      for(const b of s.bricks)if(b.alive&&s.x+7>b.x&&s.x-7<b.x+56&&s.y+7>b.y&&s.y-7<b.y+18){b.alive=false;points(5);if(oy<b.y||oy>b.y+18)s.vy*=-1;else{s.vx*=-1;s.x=ox;}break;}
      if(s.y>H){end("Pelota perdida");return;}if(s.bricks.every(b=>!b.alive))end("¡Pared destruida!");
    }
    if(game.id==="space"){
      if(keys.has("left"))s.p-=300*dt;if(keys.has("right"))s.p+=300*dt;s.p=Math.max(18,Math.min(W-18,s.p));
      s.cool-=dt;if((keys.has("fire")||s.fire)&&s.cool<=0){s.shots.push({x:s.p,y:425});s.cool=.22;}
      s.shots.forEach(b=>b.y-=420*dt);s.shots=s.shots.filter(b=>b.y>0);
      s.enemyShots.forEach(b=>b.y+=180*dt);s.enemyShots=s.enemyShots.filter(b=>b.y<H);
      let edge=false;for(const e of s.enemies)if(e.alive){e.x+=s.dir*48*dt;if(e.x<18||e.x>W-18)edge=true;
        for(const b of s.shots)if(b.y>e.y-12&&b.y<e.y+14&&Math.abs(b.x-e.x)<19){e.alive=false;b.y=-100;points(10);break;}}
      if(edge){s.dir*=-1;s.enemies.forEach(e=>{e.y+=14;e.x=Math.max(18,Math.min(W-18,e.x));});}
      if(Math.floor(s.time*2)!==s.lastFire){s.lastFire=Math.floor(s.time*2);const alive=s.enemies.filter(e=>e.alive);if(alive.length){const e=alive[rand(alive.length)];s.enemyShots.push({x:e.x,y:e.y});}}
      for(const b of s.enemyShots)if(b.y>419&&b.y<450&&Math.abs(b.x-s.p)<20){b.y=H;s.life--;}
      $("extra").textContent="Vidas: "+s.life;if(s.life<=0||s.enemies.some(e=>e.alive&&e.y>400)){end("Defensa terminada");return;}if(s.enemies.every(e=>!e.alive))end("¡Flota derrotada!");
    }
    if(game.id==="memory"&&s.delay>0){s.delay-=dt;if(s.delay<=0){if(s.cards[s.open[0]]===s.cards[s.open[1]]){s.open.forEach(i=>s.matched.add(i));points(10);}s.open=[];if(s.matched.size===16)end("¡Parejas completas!");}}
    if(game.id==="pong"){
      if(keys.has("up"))s.p-=320*dt;if(keys.has("down"))s.p+=320*dt;s.p=Math.max(0,Math.min(H-80,s.p));
      s.ai+=Math.sign(s.y-(s.ai+40))*165*dt;s.ai=Math.max(0,Math.min(H-80,s.ai));s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(s.y<8||s.y>H-8){s.vy*=-1;s.y=Math.max(8,Math.min(H-8,s.y));}
      if(s.vx<0&&s.x<35&&s.x>16&&s.y>s.p-8&&s.y<s.p+88){s.vx=Math.abs(s.vx)*1.04;s.vy=(s.y-s.p-40)*5;}
      if(s.vx>0&&s.x>W-35&&s.x<W-16&&s.y>s.ai-8&&s.y<s.ai+88){s.vx=-Math.abs(s.vx)*1.04;s.vy=(s.y-s.ai-40)*5;}
      if(s.x<0||s.x>W){const lost=s.x<0;if(!lost)points(1);else s.op++;if(s.op>=5||score>=5){end(score>=5?"¡Ganaste!":"Fin de partido");return;}s.x=320;s.y=240;s.vx=lost?220:-220;s.vy=130;}
      $("extra").textContent="Rival: "+s.op;
    }
  }
  function draw(){
    rect(0,0,W,H,"#22251e");for(let x=0;x<W;x+=32)rect(x,0,1,H,"#ffffff08");for(let y=0;y<H;y+=32)rect(0,y,W,1,"#ffffff08");
    if(!game)return;
    if(game.id==="snake"){const ox=32,oy=24;circle(ox+s.food[0]*24+12,oy+s.food[1]*24+12,9,colors[1]);s.body.forEach(([x,y],i)=>rect(ox+x*24+2,oy+y*24+2,20,20,i?colors[2]:"#d5e59b"));}
    if(game.id==="break"){s.bricks.filter(b=>b.alive).forEach(b=>rect(b.x,b.y,56,18,colors[Math.floor((b.y-30)/23)%8]));rect(s.p,440,120,12,colors[0]);circle(s.x,s.y,7,"#f5dfac");}
    if(game.id==="space"){s.enemies.filter(e=>e.alive).forEach(e=>{rect(e.x-16,e.y-9,32,18,colors[3]);rect(e.x-9,e.y+9,18,5,colors[1]);});s.shots.forEach(b=>rect(b.x-2,b.y,4,13,colors[0]));s.enemyShots.forEach(b=>circle(b.x,b.y,4,colors[1]));rect(s.p-17,425,34,20,colors[2]);}
    if(game.id==="memory")s.cards.forEach((v,i)=>{const x=82+(i%4)*120,y=12+Math.floor(i/4)*116,shown=s.open.includes(i)||s.matched.has(i);rect(x,y,108,104,shown?colors[v]:"#414334");label(shown?["●","◆","▲","■","✚","♥","★","⬟"][v]:"?",x+54,y+52,36,shown?"#25231b":"#d7c8a7");});
    if(game.id==="tiles")s.board.forEach((v,i)=>{const x=82+(i%4)*120,y=12+Math.floor(i/4)*116;rect(x,y,108,104,v?colors[Math.min(7,Math.log2(v)-1)]:"#393b30");if(v)label(v,x+54,y+52,30,"#27251c");});
    if(game.id==="pong"){for(let y=0;y<H;y+=24)rect(319,y,2,12,"#79765e");rect(18,s.p,12,80,colors[2]);rect(W-30,s.ai,12,80,colors[1]);circle(s.x,s.y,8,colors[0]);}
  }
  function loop(t){if(!running)return;const dt=Math.min(.04,(t-last)/1000||0);last=t;update(dt);draw();if(running)frame=requestAnimationFrame(loop);}
  function start(){if(!game)return;init();$("overlay").hidden=true;running=true;last=performance.now();frame=requestAnimationFrame(loop);canvas.focus({preventScroll:true});}
  function direction(d){
    if(!running)return;
    if(game.id==="snake"){const v={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[d];if(v&&v[0]*s.dir[0]+v[1]*s.dir[1]!==-1)s.next=v;}
    if(game.id==="tiles")moveTile(d);
  }
  function makeControls(){
    $("controls").replaceChildren();const dirs=game.id==="snake"||game.id==="tiles"?["up","left","down","right"]:game.id==="pong"?["up","down"]:game.id==="break"?["left","right"]:game.id==="space"?["left","fire","right"]:[];
    if(game.id==="memory"){
      for(let i=0;i<16;i++){
        const b=document.createElement("button");b.type="button";b.textContent=String(i+1);b.setAttribute("aria-label","Carta "+(i+1));
        b.addEventListener("click",()=>flipCard(i));$("controls").append(b);
      }
    }
    const names={up:"↑",down:"↓",left:"←",right:"→",fire:"Disparar"};
    dirs.forEach(d=>{const b=document.createElement("button");b.type="button";b.textContent=names[d];b.setAttribute("aria-label",d);b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(d);direction(d);});const release=()=>keys.delete(d);b.addEventListener("pointerup",release);b.addEventListener("pointercancel",release);b.addEventListener("click",e=>{if(e.detail===0)direction(d);});$("controls").append(b);});
  }
  const keyMap={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",a:"left",d:"right",w:"up",s:"down"," ":"fire"};
  document.addEventListener("keydown",e=>{if(!running||!keyMap[e.key]||e.target.closest("button,a"))return;const d=keyMap[e.key];e.preventDefault();if(!keys.has(d))direction(d);keys.add(d);});
  document.addEventListener("keyup",e=>keys.delete(keyMap[e.key]));window.addEventListener("blur",()=>keys.clear());
  function pos(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
  function place(x,y){if(game.id==="break")s.p=x-60;if(game.id==="space"){s.p=x;s.fire=true;}if(game.id==="pong")s.p=y-40;}
  function flipCard(i){if(running&&game.id==="memory"&&s.delay<=0&&!s.matched.has(i)&&!s.open.includes(i)){s.open.push(i);if(s.open.length===2)s.delay=.75;draw();}}
  canvas.addEventListener("pointerdown",e=>{if(!running)return;const [x,y]=pos(e);pointer=[x,y];canvas.setPointerCapture(e.pointerId);place(x,y);
    if(game.id==="memory"){const col=Math.floor((x-82)/120),row=Math.floor((y-12)/116);if(col>=0&&col<4&&row>=0&&row<4)flipCard(row*4+col);}});
  canvas.addEventListener("pointermove",e=>{if(running&&pointer)place(...pos(e));});
  const release=e=>{if(!pointer)return;const [x,y]=pos(e),dx=x-pointer[0],dy=y-pointer[1];if(running&&(game.id==="snake"||game.id==="tiles")&&Math.max(Math.abs(dx),Math.abs(dy))>20)direction(Math.abs(dx)>Math.abs(dy)?dx>0?"right":"left":dy>0?"down":"up");pointer=null;if(s)s.fire=false;};
  canvas.addEventListener("pointerup",release);canvas.addEventListener("pointercancel",release);
  $("start").addEventListener("click",start);$("restart").addEventListener("click",()=>{stop();init();draw();overlay("Reiniciar",game.help,"Jugar");});$("back").addEventListener("click",close);
})();
