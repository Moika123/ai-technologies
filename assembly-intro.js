(() => {
 const screen=document.querySelector(".assembly-intro");
 if(!screen)return;
 const stage=screen.querySelector(".assembly-stage");
 const status=screen.querySelector(".intro-status");
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const animations=[];
 let closed=false, timer=0;
 function close(){
  if(closed)return;
  closed=true;clearTimeout(timer);
  for(const animation of animations)animation.cancel();
  screen.remove();document.dispatchEvent(new Event("ai:intro-finished"));
 }
 function animate(element,frames,options){
  const a=element.animate(frames,{fill:"forwards",...options});
  animations.push(a);return a;
 }
 screen.querySelector(".intro-skip")?.addEventListener("click",close);
 if(reduced.matches||!Element.prototype.animate||!stage){close();return;}
 const backdrop=document.createElement("div");
 backdrop.className="assembly-backdrop";backdrop.setAttribute("aria-hidden","true");
 screen.prepend(backdrop);
 const w=screen.clientWidth,h=screen.clientHeight;
 if(!w||!h){close();return;}
 const size=Math.min(250,Math.max(128,Math.min(w,h)*.34));
 const colors=["#b8d995","#d7b779","#b65a55","#eee2c6","#ad9ac5"];
 const core=document.createElement("div");core.className="assembly-core";
 core.style.setProperty("--core-size",size+"px");stage.append(core);
 const logo=document.createElement("img");logo.src="assets/logo-3d-384.webp";
 logo.alt="";logo.className="assembly-logo";core.append(logo);
 const border=document.createElement("div");border.className="assembly-border";core.append(border);
 // Smaller devices use fewer independent animated elements.
 const count=w<700?14:20;
 for(let i=0;i<count;i++){
  const el=document.createElement("span");
  el.className="assembly-shape "+(i%3===0?"is-triangle":i%3===1?"is-square":"is-bar");
  el.style.setProperty("--shape-color",colors[i%colors.length]);stage.append(el);
  const angle=i*2.399963+Math.random()*.4;
  const radius=Math.max(w,h)*(.48+Math.random()*.2);
  const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;
  animate(el,[
   {transform:`translate3d(${x}px,${y}px,0) rotate(${i*39}deg) scale(.8)`,opacity:0},
   {opacity:1,offset:.12},
   {transform:`translate3d(${x*.32}px,${y*.32}px,0) rotate(${i*17}deg) scale(1)`,opacity:1,offset:.68},
   {transform:"translate3d(0,0,0) rotate(0deg) scale(.15)",opacity:0}
  ],{duration:1250,delay:(i%7)*75+Math.random()*100,easing:"cubic-bezier(.22,.7,.25,1)"});
 }
 animate(border,[{opacity:0,transform:"scale(.82)"},{opacity:1,transform:"scale(1)",offset:.2},{opacity:0,transform:"scale(1.06)"}],{duration:1550,easing:"ease-out"});
 animate(logo,[{opacity:0,transform:"scale(.72)"},{opacity:0,offset:.52},{opacity:1,transform:"scale(1.04)",offset:.82},{opacity:1,transform:"scale(1)"}],{duration:1750,easing:"ease-out"});
 const dx=48-w/2,dy=h-58-h/2;
 animate(core,[
  {transform:"translate(-50%,-50%) scale(1)"},
  {transform:"translate(-50%,-50%) scale(1)",offset:.57},
  {transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.17)`}
 ],{duration:2450,easing:"cubic-bezier(.25,.7,.2,1)"});
 timer=setTimeout(()=>{
  if(closed)return;
  if(status)status.textContent="Preparando la página…";
  screen.classList.add("is-revealing");
  for(let i=0;i<(w<700?10:16);i++){
   const el=document.createElement("span");el.className="assembly-spark";
   el.style.background=colors[i%colors.length];el.style.left="48px";el.style.top=(h-58)+"px";stage.append(el);
   const a=i*2.39996,dist=80+Math.random()*Math.max(w,h)*.55;
   animate(el,[{transform:"translate3d(0,0,0) scale(1)",opacity:1},
    {transform:`translate3d(${Math.cos(a)*dist}px,${Math.sin(a)*dist}px,0) scale(.2)`,opacity:0}
   ],{duration:650,easing:"cubic-bezier(.12,.65,.2,1)"});
  }
  // Fade the backdrop independently so the particles stay visible over the page.
  const fade=animate(backdrop,[{opacity:1},{opacity:0}],{duration:650,easing:"ease-out"});
  const end=animate(core,[{opacity:1},{opacity:0}],{duration:180,easing:"ease-out"});
  fade.finished.then(close,close);
  timer=setTimeout(close,1000);
 },2450);
})();
