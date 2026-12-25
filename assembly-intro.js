(() => {
 const screen=document.querySelector(".assembly-intro");
 if(!screen)return;
 const stage=screen.querySelector(".assembly-stage");
 const status=screen.querySelector(".intro-status");
 const animations=[];
 let closed=false, revealTimer=0, fallback=0, labelTimer=0;
 function close(){
  if(closed)return;
  closed=true;clearTimeout(revealTimer);clearTimeout(fallback);clearTimeout(labelTimer);
  screen.remove();
  for(const animation of animations)animation.cancel();
  document.dispatchEvent(new Event("ai:intro-finished"));
 }
 function animate(element,frames,options){
  const animation=element.animate(frames,{fill:"both",...options});
  animations.push(animation);return animation;
 }
 screen.querySelector(".intro-skip")?.addEventListener("click",close);
 if(matchMedia("(prefers-reduced-motion: reduce)").matches||!Element.prototype.animate||!stage){close();return;}
 const w=screen.clientWidth,h=screen.clientHeight;
 if(!w||!h){close();return;}
 const backdrop=document.createElement("div");
 backdrop.className="assembly-backdrop";backdrop.setAttribute("aria-hidden","true");screen.prepend(backdrop);
 const size=Math.min(250,Math.max(100,Math.min(w,h)*.34));
 const colors=["#b8d995","#d7b779","#b65a55","#eee2c6","#ad9ac5"];
 const core=document.createElement("div");core.className="assembly-core";
 core.style.setProperty("--core-size",size+"px");stage.append(core);
 const logo=document.createElement("img");logo.src="assets/logo-3d-384.webp";
 logo.alt="";logo.className="assembly-logo";core.append(logo);
 const border=document.createElement("div");border.className="assembly-border";core.append(border);
 const count=w<700?14:20;
 for(let i=0;i<count;i++){
  const el=document.createElement("span");
  el.className="assembly-shape "+(i%3===0?"is-triangle":i%3===1?"is-square":"is-bar");
  el.style.setProperty("--shape-color",colors[i%colors.length]);stage.append(el);
  const angle=i*2.399963+Math.random()*.4;
  const radius=Math.max(w,h)*(.48+Math.random()*.2);
  const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;
  const start=`translate3d(${x}px,${y}px,0) rotate(${i*39}deg) scale(.8)`;
  const middle=`translate3d(${x*.32}px,${y*.32}px,0) rotate(${i*17}deg) scale(1)`;
  animate(el,[{transform:start,opacity:0,offset:0},{transform:start,opacity:1,offset:.15},
   {transform:middle,opacity:1,offset:.68},{transform:"translate3d(0,0,0) rotate(0deg) scale(.15)",opacity:0,offset:1}
  ],{duration:2450,delay:(i%7)*135,easing:"cubic-bezier(.22,.7,.25,1)"});
 }
 animate(border,[{opacity:0,transform:"scale(.82)"},{opacity:1,transform:"scale(1)",offset:.2},
  {opacity:0,transform:"scale(1.06)"}],{duration:2900,easing:"ease-out"});
 animate(logo,[{opacity:0,transform:"scale(.72)"},{opacity:0,transform:"scale(.72)",offset:.38},
  {opacity:1,transform:"scale(1.04)",offset:.72},{opacity:1,transform:"scale(1)"}],{duration:3200,easing:"ease-out"});
 labelTimer=setTimeout(()=>{if(status)status.textContent="Iniciando servicios…";},1900);
 const dx=48-w/2,dy=h-58-h/2;
 const center="translate(-50%,-50%) scale(1)";
 const corner=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.17)`;
 animate(core,[{transform:center},{transform:center,offset:.66},{transform:corner}],
  {duration:4450,easing:"cubic-bezier(.25,.7,.2,1)"});
 revealTimer=setTimeout(()=>{
  if(closed)return;
  if(status)status.textContent="Preparando la página…";
  screen.classList.add("is-revealing");
  for(let i=0;i<(w<700?10:16);i++){
   const el=document.createElement("span");el.className="assembly-spark";
   el.style.background=colors[i%colors.length];el.style.left="48px";el.style.top=(h-58)+"px";stage.append(el);
   const a=i*2.39996,dist=80+Math.random()*Math.max(w,h)*.55;
   animate(el,[{transform:"translate3d(0,0,0) scale(1)",opacity:1},
    {transform:`translate3d(${Math.cos(a)*dist}px,${Math.sin(a)*dist}px,0) scale(.2)`,opacity:0}
   ],{duration:850,easing:"cubic-bezier(.12,.65,.2,1)"});
  }
  const fade=animate(backdrop,[{opacity:1},{opacity:0}],{duration:850,easing:"ease-out"});
  animate(core,[{opacity:1},{opacity:0}],{duration:220,easing:"ease-out"});
  fade.finished.then(close,close);
  fallback=setTimeout(close,1400);
 },4450);
 })();
