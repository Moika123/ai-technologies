(() => {
  const canvas = document.getElementById('pixel-loader');
  if (!canvas) return;
  const stage = document.getElementById('loader-stage');
  const bar = document.getElementById('status-progress');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let worker = null, fallback = null, target = 0, finishing = false, ended = false;
  let finishPromise, resolveFinish, timeout;
  let lastStage = '', lastValue = -1, lastUpdate = 0;
  function settle() {
    if (ended) return;
    ended = true;
    clearTimeout(timeout);
    worker?.terminate();
    fallback?.stop();
    resolveFinish?.();
  }
  function sendProgress() {
    if (worker) worker.postMessage({type:'progress', value:target});
    else fallback?.progress(target);
  }
  // A failed transfer leaves the original canvas unusable. Replace it before
  // starting the lightweight main-thread fallback.
  function startFallback() {
    if (ended || fallback) return;
    worker?.terminate(); worker = null;
    const replacement = canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    const ctx = replacement.getContext('2d', {alpha:false});
    if (!ctx) { settle(); return; }
    const W=640,H=360,T=8, cols=W/T, count=cols*(H/T);
    replacement.width=W; replacement.height=H;
    ctx.imageSmoothingEnabled=false;
    const layer=document.createElement('canvas'); layer.width=W; layer.height=H;
    const paint=layer.getContext('2d',{alpha:false});
    paint.fillStyle='#151019'; paint.fillRect(0,0,W,H);
    const order=Array.from({length:count},(_,i)=>i);
    for(let i=count-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
    const img=new Image();
    let ready=false, painted=0, raf=0, last=0, finishAt=0, value=target, shown=0;
    function frame(now) {
      if(ended) return;
      raf=requestAnimationFrame(frame);
      if(!ready || now-last<50) return;
      const dt=Math.min(100,now-(last||now-50)); last=now;
      shown=reduced?value:shown+(value-shown)*(1-Math.exp(-dt/140));
      if(value-shown<0.001) shown=value;
      const limit=Math.floor(shown*count);
      if(finishing && shown===1){paint.drawImage(img,0,0);painted=count;}
      else for(let budget=48;painted<limit&&budget-->0;painted++){
        const id=order[painted], x=id%cols*T, y=Math.floor(id/cols)*T;
        paint.drawImage(img,x,y,T,T,x,y,T,T);
      }
      ctx.drawImage(layer,0,0);
      if(!reduced && !finishing && painted<count){
        ctx.fillStyle='#e9b871';
        const t=Math.floor(now/90);
        for(let j=0;j<6;j++){const id=order[(painted+j*97)%count];ctx.fillRect((id%cols*T+t+j*9)%W,Math.floor(id/cols)*T,2,2);}
      }
      if(finishing && painted===count){
        if(!finishAt) finishAt=now;
        if(reduced || now-finishAt>160){cancelAnimationFrame(raf);settle();}
      }
    }
    img.onload=()=>{ready=true;};
    img.onerror=()=>{ready=true; if(finishing) settle();};
    // If the decorative image fails, do not block the engine.
    img.src=new URL('loading-scene.webp',location.href).href;
    fallback={progress(v){value=v;},finish(){value=1;},stop(){cancelAnimationFrame(raf);}};
    raf=requestAnimationFrame(frame);
    if(finishing) fallback.finish();
  }
  try {
    if(!canvas.transferControlToOffscreen || !window.Worker) throw Error('unsupported');
    worker=new Worker('pixel-loader-worker.js');
    const offscreen=canvas.transferControlToOffscreen();
    worker.onmessage=({data})=>{
      if(data.type==='finished') settle();
      else if(data.type==='error') startFallback();
    };
    worker.onerror=startFallback;
    worker.postMessage({type:'init',canvas:offscreen,reduced,scene:new URL('loading-scene.webp',location.href).href},[offscreen]);
  } catch { startFallback(); }
  window.pixelLoad={
    progress(current,total) {
      if(ended || finishing || !(total>0) || !Number.isFinite(current)) return;
      const next=Math.max(target,Math.min(.90,current/total*.90));
      const now=performance.now();
      if(next-target<.005 && now-lastUpdate<100) return;
      target=next; lastUpdate=now; sendProgress();
      const label=target<.33?'Descargando recursos':target<.75?'Preparando la escena':'Iniciando la aplicación…';
      if(stage && label!==lastStage){stage.textContent=label;lastStage=label;}
      if(bar && Math.abs(target-lastValue)>=.01){bar.max=1;bar.value=target;lastValue=target;}
    },
    finish() {
      if(ended) return Promise.resolve();
      if(finishPromise) return finishPromise;
      finishing=true;
      if(stage) stage.textContent='Completado';
      finishPromise=new Promise(resolve=>{resolveFinish=resolve;});
      if(worker) worker.postMessage({type:'finish'});
      else fallback?.finish();
      timeout=setTimeout(settle,1500);
      return finishPromise;
    },
    stop(){settle();if(stage)stage.textContent='No se pudo iniciar la aplicación';}
  };
})();
