(() => {
 "use strict";
 const screen=document.querySelector(".assembly-intro");
 if(!screen)return;
 const stage=screen.querySelector(".assembly-stage");
 const status=screen.querySelector(".intro-status");
 let closed=false;const timers=[];
 function finish(){
  if(closed)return;
  closed=true;for(const timer of timers)clearTimeout(timer);
  screen.remove();document.dispatchEvent(new Event("ai:intro-finished"));
 }
 const later=(ms,fn)=>timers.push(setTimeout(()=>{if(!closed)fn();},ms));
 screen.querySelector(".intro-skip")?.addEventListener("click",finish,{once:true});
 if(!stage||matchMedia("(prefers-reduced-motion: reduce)").matches){finish();return;}
 const ns="http://www.w3.org/2000/svg";
 const colors=["#b8d995","#d7b779","#b65a55","#eee2c6","#ad9ac5"];
 // Each layer has static SVG artwork. CSS moves the HTML wrapper as one unit.
 for(let j=0;j<3;j++){
  const layer=document.createElement("div");layer.className="assembly-orbit orbit-"+j;
  const svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","-200 -200 400 400");
  for(let i=0;i<8;i++){
   const angle=(i/8+j/24)*Math.PI*2,r=125+j*28;
   const x=Math.round(Math.cos(angle)*r),y=Math.round(Math.sin(angle)*r);
   const shape=document.createElementNS(ns,i%3===0?"polygon":"rect");
   if(i%3===0)shape.setAttribute("points",`${x},${y-8} ${x-7},${y+6} ${x+7},${y+6}`);
   else {
    shape.setAttribute("x",x-5);shape.setAttribute("y",y-5);
    shape.setAttribute("width",i%3===1?10:15);shape.setAttribute("height",i%3===1?10:5);shape.setAttribute("rx","2");
   }
   shape.setAttribute("fill",colors[(i+j)%colors.length]);svg.append(shape);
  }
  layer.append(svg);stage.append(layer);
 }
 const core=document.createElement("div");core.className="assembly-core";
 const logo=document.createElement("img");logo.className="assembly-logo";logo.alt="";
 logo.src="assets/logo-3d-384.webp";core.append(logo);
 const border=document.createElement("div");border.className="assembly-border";core.append(border);stage.append(core);
 const burst=document.createElement("div");burst.className="assembly-burst";
 const sparks=document.createElementNS(ns,"svg");sparks.setAttribute("viewBox","-100 -100 200 200");
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,r=45+(i%3)*15,rect=document.createElementNS(ns,"rect");
  rect.setAttribute("x",Math.cos(a)*r);rect.setAttribute("y",Math.sin(a)*r);
  rect.setAttribute("width","4");rect.setAttribute("height","4");rect.setAttribute("fill",colors[i%5]);sparks.append(rect);
 }
 burst.append(sparks);stage.append(burst);
 screen.addEventListener("animationend",e=>{
  if(e.target===screen&&e.animationName==="assembly-exit")finish();
 });
 later(1800,()=>{if(status)status.textContent="Iniciando servicios…";});
 later(4450,()=>{
  if(status)status.textContent="Preparando la página…";
  screen.classList.add("is-revealing");
  later(1400,finish);
 });
 later(7500,finish);
})();
