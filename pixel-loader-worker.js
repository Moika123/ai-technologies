// Small batches of cached landscape blocks keep loading inexpensive.
let ctx, image, layer, mask, maskCtx, tiles=[], painted=0, target=0, shown=0, done=false, last=0, finishAt=0;
const W=640,H=360,T=8;
function frame(){
 const now=performance.now(), dt=Math.min(50,now-(last||now-16));last=now;
 shown=reduced?target:shown+(target-shown)*(1-Math.exp(-dt/140));
 if(target-shown<.001)shown=target;
 if(image){
  const count=Math.floor(shown*tiles.length);
  if(done && shown>=.98 || reduced && done){painted=tiles.length;}
  else for(let n=0;n<96 && painted<count;n++){
   const i=painted++, x=tiles.positions[i*2], y=tiles.positions[i*2+1];
   maskCtx.fillRect(x/T,y/T,1,1);
  }
  ctx.clearRect(0,0,W,H);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(mask,0,0,W,H);
  ctx.globalCompositeOperation='source-in';
  ctx.drawImage(image,0,0);
  ctx.globalCompositeOperation='source-over';
  if(painted===tiles.length)ctx.drawImage(image,0,0);
  if(!reduced && !done){
   for(let i=0;i<8;i++){
    const id=(painted+i*97)%tiles.length, px=tiles.positions[id*2], py=tiles.positions[id*2+1];
    const side=tiles.sides[id], f=(now/900+tiles.phases[id])%1, d=(1-f)**2;
    const x=px+((side===0?-T:side===1?W:px)-px)*d;
    const y=py+((side===2?-T:side===3?H:py)-py)*d;
    if(x>-T && x<W && y>-T && y<H)
     ctx.drawImage(image,px,py,T,T,Math.round(x),Math.round(y),T,T);
   }
  }
 }
 if(done && image && painted===tiles.length){
  if(!finishAt)finishAt=now;
  if(reduced || now-finishAt>300){postMessage({type:'finished'});return;}
 }
 setTimeout(frame,50);
}
let reduced=false;
onmessage=async ({data})=>{
 if(data.type==='init'){
  try{
   data.canvas.width=W;data.canvas.height=H;ctx=data.canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
   layer=new OffscreenCanvas(W,H).getContext('2d');
   mask=new OffscreenCanvas(W/T,H/T);maskCtx=mask.getContext('2d');reduced=data.reduced;
   // Entities are indices into contiguous component arrays.
   const count=(W/T)*(H/T);
   const order=Array.from({length:count},(_,i)=>i);
   for(let i=count-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
   const positions=new Uint16Array(count*2), sides=new Uint8Array(count), phases=new Float32Array(count);
   for(let i=0;i<count;i++){
    const id=order[i];
    positions[i*2]=(id%(W/T))*T;
    positions[i*2+1]=Math.floor(id/(W/T))*T;
    sides[i]=Math.floor(Math.random()*4); phases[i]=Math.random();
   }
   tiles={length:count,positions,sides,phases};
   const res=await fetch(data.scene);if(!res.ok)throw Error();
   image=await createImageBitmap(await res.blob());frame();
  }catch{postMessage({type:'error'});}
 }else if(data.type==='progress')target=Math.max(target,Math.min(.9,data.value*.9));
 else if(data.type==='finish'){target=1;done=true;}
};
