(() => {
  const canvas = document.getElementById('pixel-loader');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const status = document.getElementById('loader-stage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let target = 0.02, shown = 0, frame = 0, raf = 0, done = false, pointer = null;
  function wake() { if (!raf) raf=requestAnimationFrame(draw); }
  const pixels = [];
  function block(x,y,w,h,color,group) {
    for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) {
      const hash = ((i*73856093 ^ j*19349663) >>> 0) / 4294967295;
      pixels.push({x:i,y:j,color,group,hash});
    }
  }
  block(19,12,58,34,'#584052',0);
  block(20,13,56,5,'#b96c58',0);
  block(22,15,2,2,'#f1cb83',0);
  block(26,15,2,2,'#e69c79',0);
  block(30,15,2,2,'#8cab82',0);
  block(22,20,52,23,'#2b2636',0);
  block(25,23,13,17,'#657e62',1);
  block(27,25,9,2,'#a5ba8b',1);
  block(27,29,7,2,'#a5ba8b',1);
  block(41,23,29,3,'#e1a867',2);
  block(41,29,23,2,'#a18a9d',2);
  block(41,33,28,2,'#a18a9d',2);
  block(41,37,17,2,'#a18a9d',2);
  block(26,48,44,2,'#705366',3);
  block(35,46,26,2,'#9c7180',3);
  function draw(t) {
    raf=0; frame++;
    shown = reduced.matches ? target : shown + (target-shown)*0.16;
    ctx.clearRect(0,0,96,60);
    for(const p of pixels) {
      const threshold = [0.04,0.34,0.67,0.94][p.group] + p.hash*0.055;
      if(shown >= threshold || done) {
        ctx.fillStyle=p.color; ctx.fillRect(p.x,p.y,1,1);
      } else if (shown > threshold-0.09 && !reduced.matches) {
        const travel = Math.min(1,Math.max(0,(shown-threshold+0.09)/0.09));
        const side = p.hash > .5 ? 1 : -1;
        const x = Math.round(p.x + side*(1-travel)*(5+p.hash*13));
        const y = Math.round(p.y - (1-travel)*(4+p.hash*8));
        ctx.fillStyle=p.color; ctx.fillRect(x,y,1,1);
      }
    }
    if(pointer && !reduced.matches) {
      ctx.fillStyle='#f3c986';
      for(let k=0;k<5;k++) {
        const a=frame*.09+k*1.256;
        ctx.fillRect(Math.round(pointer.x+Math.cos(a)*3),Math.round(pointer.y+Math.sin(a)*3),1,1);
      }
    }
    if(done && !reduced.matches) {
      ctx.fillStyle='#f4d69c';
      for(let k=0;k<12;k++) {
        const a=k*Math.PI/6, r=5+((frame-doneFrame)%35)*.55;
        ctx.fillRect(Math.round(48+Math.cos(a)*r*1.5),Math.round(29+Math.sin(a)*r),1,1);
      }
    }
    if (done || pointer || Math.abs(target-shown) > 0.001) wake();
  }
  let doneFrame=0;
  canvas.addEventListener('pointermove', e => {
    const r=canvas.getBoundingClientRect();
    pointer={x:(e.clientX-r.left)*96/r.width,y:(e.clientY-r.top)*60/r.height}; wake();
  });
  canvas.addEventListener('pointerleave',()=>{ pointer=null; wake(); });
  wake();
  window.pixelLoad = {
    progress(current,total) {
      if(done) return;
      if(total>0 && current>=0) target=Math.max(target,Math.min(.98,current/total*.96));
      wake();
      const text = target<.33 ? 'Preparando el motor' : target<.66 ? 'Cargando recursos' : 'Preparando la interfaz';
      if(status.textContent!==text) status.textContent=text;
    },
    finish() {
      done=true; doneFrame=frame; target=1; status.textContent='Listo'; wake();
      document.getElementById('status').classList.add('loader-done');
      return new Promise(resolve => setTimeout(()=>{
        cancelAnimationFrame(raf); raf=0; resolve();
      }, reduced.matches ? 0 : 520));
    },
    stop() { cancelAnimationFrame(raf); raf=0; }
  };
})();
