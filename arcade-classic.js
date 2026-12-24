(() => {
  "use strict";
  const canvas=document.getElementById("village");
  const ctx=canvas.getContext("2d",{alpha:false});
  const W=640,H=360; canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;
  const load=src=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src;});
  const assets=Promise.all(["assets/village/landscape.webp","assets/village/tree.png","assets/village/sun-pixel.png","assets/village/moon-pixel.png"].map(load));
  const people=Array.from({length:20},(_,i)=>({x:12+(i*73)%616,dir:i%2?1:-1,lane:i%3,speed:5+i%5,seed:i*1.7}));
  const coats=["#a83e32","#568052","#c18948","#774858","#4b6662"];
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let images,raf=0,last=0,t=0;
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
  function draw(){
    if(!images)return;
    ctx.fillStyle="#302d43";ctx.fillRect(0,0,W,H);
    const [land,tree,sun,moon]=images;
    if(land)ctx.drawImage(land,0,0,W,H);
    const hour=new Date().getHours()+new Date().getMinutes()/60;
    const night=hour<6||hour>=19, phase=((hour-(night?19:6))+24)%24/(night?11:13);
    const orb=night?moon:sun;
    if(orb)ctx.drawImage(orb,Math.round(55+Math.min(1,phase)*530)-32,Math.round(74-Math.sin(Math.min(1,phase)*Math.PI)*43)-32);
    if(tree)ctx.drawImage(tree,0,0,W,H);
    people.slice().sort((a,b)=>a.lane-b.lane).forEach((p,i)=>{
      const x=Math.round(p.x),y=220+p.lane*4,step=Math.floor(t*6+p.seed)%2;
      rect(x-3,y,7,1,"#50483e");rect(x-2,y-7,4,3,"#dba875");
      rect(x-3,y-9,5,2,"#a44839");rect(x-2,y-10,3,1,"#e4c5a1");
      rect(x+(p.dir>0?1:-2),y-6,1,1,"#392e29");rect(x-2,y-4,4,3,coats[i%5]);
      rect(x-2,y-1,1,1+step,"#49382e");rect(x+1,y-1,1,2-step,"#49382e");
    });
    for(let i=0;i<85;i++){const x=(i*79+Math.floor(t*(2+i%3)))%W,y=(i*53+Math.floor(t*(4+i%3)))%225;rect(x,y,i%5?1:2,1,"#d7c9b4");}
  }
  function frame(now){raf=0;const dt=Math.min(.15,(now-(last||now))/1000);last=now;t+=dt;
    for(const p of people){p.x+=p.dir*p.speed*dt;if(p.x<8){p.x=8;p.dir=1;}if(p.x>632){p.x=632;p.dir=-1;}}
    draw();if(!document.hidden&&!reduced.matches)raf=requestAnimationFrame(frame);
  }
  function resume(){if(!raf&&!document.hidden){last=0;if(reduced.matches)draw();else raf=requestAnimationFrame(frame);}}
  assets.then(a=>{images=a;draw();resume();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else resume();});
  reduced.addEventListener?.("change",()=>{cancelAnimationFrame(raf);raf=0;resume();});
  const full=document.getElementById("fullscreen");
  full.addEventListener("click",async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else full.textContent="Pantalla completa no disponible";}catch{full.textContent="Pantalla completa no disponible";}});
  document.addEventListener("fullscreenchange",()=>{full.textContent=document.fullscreenElement?"Salir de pantalla completa":"Pantalla completa";});
})();
