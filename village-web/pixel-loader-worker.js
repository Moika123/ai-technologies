// Small batches of cached landscape blocks keep loading inexpensive.
let ctx, image, layer, tiles=[], painted=0, target=0, shown=0, done=false, last=0, finishAt=0;
const W=640,H=360,T=8;
function frame(){
 const now=performance.now(), dt=Math.min(50,now-(last||now-16));last=now;
 shown=reduced?target:shown+(target-shown)*(1-Math.exp(-dt/140));
 if(target-shown<.001)shown=target;
 if(image){
  const count=Math.floor(shown*tiles.length);
  if(done && shown>=.98 || reduced && done){layer.drawImage(image,0,0);painted=tiles.length;}
  else for(let n=0;n<24 && painted<count;n++){
   const p=tiles[painted++];layer.drawImage(image,p.x,p.y,T,T,p.x,p.y,T,T);
  }
  ctx.drawImage(layer.canvas,0,0);
  if(!reduced && !done){
   for(let i=0;i<12;i++){
    const p=tiles[(painted+i*97)%tiles.length], f=(now/900+p.r)%1, d=(1-f)**2;
    const x=p.x+((p.side===0?-T:p.side===1?W:p.x)-p.x)*d;
    const y=p.y+((p.side===2?-T:p.side===3?H:p.y)-p.y)*d;
    ctx.drawImage(image,p.x,p.y,T,T,Math.round(x),Math.round(y),T,T);
   }
  }
 }
 if(done && image && painted===tiles.length){
  if(!finishAt)finishAt=now;
  if(reduced || now-finishAt>300){postMessage({type:'finished'});return;}
 }
 setTimeout(frame,40);
}
let reduced=false;
onmessage=async ({data})=>{
 if(data.type==='init'){
  try{
   data.canvas.width=W;data.canvas.height=H;ctx=data.canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
   layer=new OffscreenCanvas(W,H).getContext('2d');reduced=data.reduced;
   for(let y=0;y<H;y+=T)for(let x=0;x<W;x+=T)tiles.push({x,y,r:Math.random(),side:Math.floor(Math.random()*4)});
   tiles.sort((a,b)=>a.r-b.r);
   const res=await fetch(data.scene);if(!res.ok)throw Error();
   image=await createImageBitmap(await res.blob());frame();
  }catch{postMessage({type:'error'});}
 }else if(data.type==='progress')target=Math.max(target,Math.min(.9,data.value*.9));
 else if(data.type==='finish'){target=1;done=true;}
};
