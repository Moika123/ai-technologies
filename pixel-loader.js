(() => {
 const canvas=document.getElementById('pixel-loader');
 if(!canvas || !canvas.transferControlToOffscreen || !window.Worker) return;
 let worker;
 try {
   worker=new Worker('pixel-loader-worker.js');
   const offscreen=canvas.transferControlToOffscreen();
   worker.postMessage({type:'init',canvas:offscreen,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,scene:new URL('loading-scene.webp',location.href).href},[offscreen]);
 } catch(e) { worker?.terminate(); return; }
 let resolveFinish, finished=false;
 worker.onmessage=({data})=>{
   if(data.type==='finished') { finished=true; worker.terminate(); resolveFinish?.(); }
   if(data.type==='error') { worker.terminate(); resolveFinish?.(); }
 };
 worker.onerror=()=>{worker.terminate();resolveFinish?.();};
 const stage=document.getElementById('loader-stage');
 const bar=document.getElementById('status-progress');
 window.pixelLoad={
   progress(current,total){
     if(!(total>0)||!Number.isFinite(current))return;
     const value=Math.max(0,Math.min(.90,current/total*.90));
     worker.postMessage({type:'progress',value});
     if(bar){bar.value=value;bar.max=1;}
     stage.textContent=value<.33?'Descargando recursos':value<.75?'Preparando la escena':value<1?'Cargando recursos':'Iniciando la aplicación…';
   },
   finish(){
     stage.textContent='Completado';
     if(finished)return Promise.resolve();
     return new Promise(resolve=>{
       let settled=false;
       resolveFinish=()=>{if(!settled){settled=true;worker.terminate();resolve();}};
       worker.postMessage({type:'finish'});
       setTimeout(resolveFinish,2500);
     });
   },
   stop(){worker.terminate();stage.textContent='No se pudo iniciar la aplicación';}
 };
})();

(() => {
  if(window.pixelLoad) return;
  const canvas=document.getElementById('pixel-loader');
  if(!canvas) return;
  const ctx=canvas.getContext('2d');
  const stage=document.getElementById('loader-stage');
  const progress=document.getElementById('status-progress');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const scene=new Image();
  const W=640,H=360,T=2,TH=4,cols=W/T,rows=H/TH;
  canvas.width=W; canvas.height=H;
  ctx.imageSmoothingEnabled=false;
  const entropy=new Uint32Array(1);
  if(globalThis.crypto?.getRandomValues) crypto.getRandomValues(entropy);
  else entropy[0]=Math.floor(Math.random()*4294967296);
  let seed=entropy[0];
  function random(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
  const assembled=document.createElement('canvas');
  assembled.width=W; assembled.height=H;
  const layer=assembled.getContext('2d');
  layer.imageSmoothingEnabled=false;
  let painted=0;
  const tiles=[];
  for(let y=0;y<rows;y++) for(let x=0;x<cols;x++) {
    // Shuffle spatially so every part of the scene can assemble from any direction.
    tiles.push({x:x*T,y:y*TH,order:random(),side:Math.floor(random()*4),delay:random(),spread:random()});
  }
  tiles.sort((a,b)=>a.order-b.order);
  let target=0,shown=0,finishing=false,failed=false,raf=0,last=0,start=0,ready=false,finishAt=0;
  let pointer=null;
  scene.onload=()=>{ready=true;};
  scene.onerror=()=>{stage.textContent='Preparando la experiencia';};
  scene.src='loading-scene.webp';
  function draw(now){
    if(failed) return;
    if(!start) start=now;
    const dt=Math.min(50,Math.max(1,now-(last||now-16))); last=now;
    // Exponential smoothing follows actual bytes without jumping or inventing progress.
    shown = reduced.matches ? target : shown + (target-shown)*(1-Math.exp(-dt/(finishing?65:180)));
    if(target-shown<0.0005) shown=target;
    ctx.fillStyle='#151019';ctx.fillRect(0,0,W,H);
    if(ready){
      const count=Math.floor(shown*tiles.length);
      if(finishing && (shown>=.98 || reduced.matches)){layer.drawImage(scene,0,0);painted=tiles.length;}
      let budget=320; while(painted<count && budget-->0){
        const p=tiles[painted++];
        layer.drawImage(scene,p.x,p.y,T,TH,p.x,p.y,T,TH);
      }
      ctx.drawImage(assembled,0,0);
      if(!reduced.matches){
        // Active tiles travel from all four edges toward their final positions.
        const active=Math.min(120,tiles.length-count);
        for(let j=0;j<active;j++){
          const p=tiles[count+j];
          const phase=Math.min(1,Math.max(0,((now-start)*0.00065+p.delay)%1.25/1.05));
          const d=(1-phase)*(1-phase);
          const sx=p.side===0?-T-4:p.side===1?W+4:p.x+(p.spread-.5)*60;
        const sy=p.side===2?-TH-4:p.side===3?H+4:p.y+(p.spread-.5)*60;
          const x=Math.round(p.x+(sx-p.x)*d);
          const y=Math.round(p.y+(sy-p.y)*d);
          ctx.drawImage(scene,p.x,p.y,T,TH,x,y,T,TH);
        }
        // A quiet moving sparkle keeps long waits alive even when downloads stall.
        for(let j=0;j<18;j++){
          const p=tiles[(j*157+31)%tiles.length];
          const x=(p.x+Math.floor(now/70+j*13))%W;
          const y=(p.y+Math.floor(now/130+j*7))%H;
          ctx.fillStyle=j%2?'#e9b871':'#a8b98a';ctx.fillRect(x,y,2,2);
        }
        if(pointer){ctx.fillStyle='#f5cb83';ctx.fillRect(pointer.x-2,pointer.y,5,1);ctx.fillRect(pointer.x,pointer.y-2,1,5);}
      }
    }
    if(progress){progress.value=shown;progress.max=1;}
    if(finishing && shown===1 && ready && painted===tiles.length){
      if(!finishAt) finishAt=now;
      const age=now-finishAt;
      if(!reduced.matches && age<480){
        const radius=age*.75;
        ctx.strokeStyle='#f6d69c';ctx.lineWidth=2;
        ctx.strokeRect(Math.round(W/2-radius),Math.round(H/2-radius),Math.round(radius*2),Math.round(radius*2));
      }
      if(age>=(reduced.matches?0:480)){resolveFinish?.();return;}
    }
    raf=requestAnimationFrame(draw);
  }
  let resolveFinish;
  canvas.addEventListener('pointermove',e=>{
    const r=canvas.getBoundingClientRect();
    const scale=Math.min(r.width/W,r.height/H);
    const left=r.left+(r.width-W*scale)/2, top=r.top+(r.height-H*scale)/2;
    pointer={x:Math.round((e.clientX-left)/scale),y:Math.round((e.clientY-top)/scale)};
  });
  canvas.addEventListener('pointerleave',()=>pointer=null);
  raf=requestAnimationFrame(draw);
  window.pixelLoad={
    progress(current,total){
      if(finishing||failed||!(total>0)||!Number.isFinite(current))return;
      target=Math.max(target,Math.min(.90,current/total*.90));
      stage.textContent=target<.33?'Descargando recursos':target<.75?'Preparando la escena':target<1?'Cargando recursos':'Iniciando la aplicación…';
    },
    finish(){
      finishing=true;target=1;stage.textContent='Completado';
      return new Promise(resolve=>{resolveFinish=resolve;});
    },
    stop(){failed=true;cancelAnimationFrame(raf);stage.textContent='No se pudo iniciar la aplicación';}
  };
})();
