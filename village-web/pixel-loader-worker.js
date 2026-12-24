// Render at a capped cadence. The persistent layer receives each tile once.
const W=640,H=360,T=8,C=W/T,N=C*(H/T);
let ctx,layer,paint,image,order,sides,phase,reduced=false;
let painted=0,target=0,shown=0,done=false,last=0,finishAt=0,timer=0;
function schedule(){ if(!timer) timer=setTimeout(frame,50); }
function frame(){
 timer=0;
 if(!image)return;
 const now=performance.now(),dt=Math.min(100,now-(last||now-50));last=now;
 shown=reduced?target:shown+(target-shown)*(1-Math.exp(-dt/140));
 if(target-shown<.001)shown=target;
 const count=Math.floor(shown*N);
 let changed=false;
 if(done && shown===1){
   if(painted!==N){paint.drawImage(image,0,0);painted=N;changed=true;}
 } else {
   // Bounded work even after a large download progress jump.
   for(let budget=48;painted<count && budget-->0;painted++){
     const id=order[painted],x=id%C*T,y=Math.floor(id/C)*T;
     paint.drawImage(image,x,y,T,T,x,y,T,T);changed=true;
   }
 }
 if(changed || !reduced){
   ctx.drawImage(layer,0,0);
   if(!reduced && !done && painted<N){
     for(let j=0;j<8;j++){
       const i=Math.min(N-1,painted+j),id=order[i],x=id%C*T,y=Math.floor(id/C)*T;
       const d=(1-((now/1100+phase[i])%1))**2,side=sides[i];
       const sx=side===0?-T:side===1?W:x,sy=side===2?-T:side===3?H:y;
       const px=Math.round(x+(sx-x)*d),py=Math.round(y+(sy-y)*d);
       if(px>-T && px<W && py>-T && py<H)ctx.drawImage(image,x,y,T,T,px,py,T,T);
     }
   }
 }
 if(done && painted===N){
   if(!finishAt)finishAt=now;
   if(reduced || now-finishAt>=160){postMessage({type:'finished'});return;}
 }
 // No animation loop for reduced motion while waiting for progress.
 if(done || shown!==target || painted<Math.floor(shown*N) || !reduced)schedule();
}
onmessage=async ({data})=>{
 if(data.type==='init'){
   try{
     reduced=!!data.reduced;
     data.canvas.width=W;data.canvas.height=H;
     ctx=data.canvas.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=false;
     layer=new OffscreenCanvas(W,H);paint=layer.getContext('2d',{alpha:false});
     paint.fillStyle='#151019';paint.fillRect(0,0,W,H);
     order=new Uint16Array(N);sides=new Uint8Array(N);phase=new Float32Array(N);
     for(let i=0;i<N;i++)order[i]=i;
     for(let i=N-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const tmp=order[i];order[i]=order[j];order[j]=tmp;}
     for(let i=0;i<N;i++){sides[i]=Math.floor(Math.random()*4);phase[i]=Math.random();}
     const res=await fetch(data.scene);if(!res.ok)throw Error('scene');
     image=await createImageBitmap(await res.blob());
     ctx.drawImage(layer,0,0);schedule();
   }catch{postMessage({type:'error'});}
 }else if(data.type==='progress'){
   target=Math.max(target,Math.min(.9,data.value));if(image)schedule();
 }else if(data.type==='finish'){
   target=1;done=true;if(image)schedule();
 }
};
