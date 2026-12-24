(() => {
 const screen=document.querySelector(".assembly-intro");
 if(!screen)return;
 const canvas=screen.querySelector("canvas"),ctx=canvas.getContext("2d");
 const resizeCanvas=()=>{
  const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
  const width=Math.min(1920,Math.max(320,Math.round(r.width*d)));
  const height=Math.round(width*9/16);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
 };
 resizeCanvas();
 const status=screen.querySelector(".intro-status");
 const reduce=matchMedia("(prefers-reduced-motion: reduce)");
 const frames=Array.from({length:43},(_,i)=>i+1);
 const labels=["Cargando recursos…","Iniciando servicios…","Preparando la página…"];
 // Keep only nearby decoded frames; full-HD frames are expensive in memory.
 const cache=new Map();
 const asset=f=>"assets/intros/assembly/"+String(f).padStart(3,"0")+".webp";
 function load(f){
  if(cache.has(f))return cache.get(f);
  const im=new Image();im.decoding="async";im.src=asset(f);cache.set(f,im);return im;
 }
 function prepare(index){
  for(let i=Math.max(0,index-1);i<=Math.min(42,index+3);i++)load(frames[i]);
  for(const [f,im] of cache)if(f<Math.max(1,index) || f>index+5){im.src="";cache.delete(f);}
 }
 let raf=0,start=0,done=false,revealing=false,burstStart=0;
 const overlay=document.createElement("canvas");
 overlay.className="assembly-burst";overlay.setAttribute("aria-hidden","true");screen.append(overlay);
 const fx=overlay.getContext("2d");
 let particles=[];
 function burst(now){
  if(revealing)return;revealing=true;burstStart=now;
  const r=canvas.getBoundingClientRect(),s=screen.getBoundingClientRect();
  const x=r.left+r.width*.087,y=r.top+r.height*.85;
  overlay.width=Math.round(s.width);overlay.height=Math.round(s.height);
  particles=Array.from({length:96},(_,i)=>{
   const a=i*2.39996,rad=30+Math.random()*180;
   const target=document.querySelectorAll(".welcome-hero,.welcome-topbar,.welcome-main")[i%3]?.getBoundingClientRect();
   return {x,y,midX:x+Math.cos(a)*rad,midY:y+Math.sin(a)*rad,
    tx:target?target.left+Math.random()*target.width:Math.random()*s.width,
    ty:target?target.top+Math.random()*Math.min(target.height,s.height):Math.random()*s.height,
    size:2+Math.random()*5,color:["#b8d995","#d7b779","#b65a55","#eee2c6"][i%4]};
  });
  screen.classList.add("is-revealing");
 }
 function close(){
  if(done)return;done=true;cancelAnimationFrame(raf);clearTimeout(safety);window.removeEventListener("resize",resizeCanvas);
  for(const im of cache.values())im.src="";
  cache.clear();screen.remove();document.dispatchEvent(new Event("ai:intro-finished"));
 }
 function frame(now){
  if(done)return;
  if(!start)start=now;
  const t=Math.min(1,(now-start)/4200);
  screen.style.setProperty("--intro-backdrop",String(1-Math.max(0,Math.min(.72,(t-.55)*1.6))));
  const pos=t*42,index=Math.min(42,Math.floor(pos)),mix=pos-index;
  prepare(index);
  const a=load(frames[index]),b=load(frames[Math.min(42,index+1)]);
  if(a.complete&&a.naturalWidth){
   ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.globalAlpha=1;ctx.drawImage(a,0,0,canvas.width,canvas.height);
   if(b.complete&&b.naturalWidth&&mix>0){ctx.globalAlpha=mix;ctx.drawImage(b,0,0,canvas.width,canvas.height);ctx.globalAlpha=1;}
  }
  if(status){const label=labels[Math.min(2,Math.floor(t*3))];if(status.textContent!==label)status.textContent=label;}
  if(t>=1)burst(now);
  if(revealing){
   const f=Math.min(1,(now-burstStart)/850),e=1-(1-f)**3;
   fx.clearRect(0,0,overlay.width,overlay.height);
   for(const p of particles){
    const a=Math.min(1,e*2),b=Math.max(0,e*2-1);
    const x=(p.x+(p.midX-p.x)*a)*(1-b)+p.tx*b;
    const y=(p.y+(p.midY-p.y)*a)*(1-b)+p.ty*b;
    fx.globalAlpha=1-f;fx.fillStyle=p.color;fx.fillRect(x,y,p.size,p.size);
   }
   fx.globalAlpha=1;screen.style.opacity=String(1-f);
   if(f>=1){close();return;}
  }
  raf=requestAnimationFrame(frame);
 }
 window.addEventListener("resize",resizeCanvas,{passive:true});
 const safety=setTimeout(close,8500);
 screen.querySelector(".intro-skip")?.addEventListener("click",close);
 if(reduce.matches)close();else{prepare(0);raf=requestAnimationFrame(frame);}
})();
