// Rendering continues independently while the browser starts Godot.
let canvas, ctx, picture, layer, tiles=[], painted=0, target=0, shown=0;
let reduced=false, done=false, ending=0, last=0, timer=0;
const W=640,H=360,T=2,TH=4;
function frame(){
  const now=performance.now(), dt=Math.min(80, now-(last||now-16)); last=now;
  shown=reduced?target:shown+(target-shown)*(1-Math.exp(-dt/(done?65:180)));
  if(target-shown<.0005) shown=target;
  ctx.fillStyle='#151019'; ctx.fillRect(0,0,W,H);
  if(picture){
    const count=Math.floor(shown*tiles.length);
    if(done && !reduced && shown>=.98 || reduced && done){layer.drawImage(picture,0,0);painted=tiles.length;}
    let budget=160; while(painted<count && budget-->0){const p=tiles[painted++];layer.drawImage(picture,p.x,p.y,T,TH,p.x,p.y,T,TH);}
    ctx.drawImage(layer.canvas,0,0);
    if(!reduced){
      for(let i=0;i<Math.min(120,tiles.length-count);i++){
        const p=tiles[count+i], phase=Math.min(1,Math.max(0,((now*.00065+p.delay)%1.25)/1.05)),d=(1-phase)**2;
        const sx=p.side===0?-T-4:p.side===1?W+4:p.x+(p.spread-.5)*60;
        const sy=p.side===2?-TH-4:p.side===3?H+4:p.y+(p.spread-.5)*60;
        ctx.drawImage(picture,p.x,p.y,T,TH,Math.round(p.x+(sx-p.x)*d),Math.round(p.y+(sy-p.y)*d),T,TH);
      }
      for(let i=0;i<48;i++){const p=tiles[(i*157+31)%tiles.length];ctx.fillStyle=i%2?'#e9b871':'#a8b98a';ctx.fillRect((p.x+Math.floor(now/70+i*13))%W,(p.y+Math.floor(now/130+i*7))%H,2,2);}
    }
  }
  if(done && shown===1 && picture && painted===tiles.length){
    if(!ending)ending=now;
    if(now-ending>=(reduced?0:480)){postMessage({type:'finished'});return;}
  }
  timer=setTimeout(frame,33);
}
onmessage=async ({data})=>{
 if(data.type==='init'){
  try{
   canvas=data.canvas;canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
   layer=new OffscreenCanvas(W,H).getContext('2d');reduced=data.reduced;
   for(let y=0;y<H;y+=TH)for(let x=0;x<W;x+=T)tiles.push({x,y,order:Math.random(),side:Math.floor(Math.random()*4),delay:Math.random(),spread:Math.random()});
   tiles.sort((a,b)=>a.order-b.order);
   frame();
   const response=await fetch(data.scene);if(!response.ok)throw Error('scene');
   picture=await createImageBitmap(await response.blob());
  }catch(e){postMessage({type:'error'});}
 } else if(data.type==='progress') target=Math.max(target,Math.min(.90,data.value*.90));
 else if(data.type==='finish'){target=1;done=true;}
 else if(data.type==='stop')clearTimeout(timer);
};
