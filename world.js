(() => {
  "use strict";
  const canvas=document.querySelector(".world-canvas") || document.createElement("canvas");
  canvas.className="world-canvas";canvas.setAttribute("aria-hidden","true");
  const ctx=canvas.getContext("2d",{alpha:false});
  const W=480,H=270;canvas.width=W;canvas.height=H;
  if (!canvas.isConnected) document.body.prepend(canvas);
  const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));};
  const hash=(x,y)=>{let n=Math.imul(x+173,374761393)^Math.imul(y+97,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
  function tree(x,y,h,shade){
    r(x-1,y-h/3,3,h/3,"#59463e");
    for(let k=0;k<5;k++){
      const yy=y-h+k*h*.145,half=(k+1)*h*.055;
      for(let j=0;j<4;j++){
        const w=half*(j+1)/4;
        r(x-w,yy+j*h*.035,w*2,h*.04+1,shade);
        r(x-w,yy+j*h*.035,w*.8,2,"#648b86");
      }
      r(x-half*.72,yy+h*.11,half*1.3,2,"#a0b8b5");
    }
  }
  function cabin(x,y,s,t){
    const q=(a,b,w,h,c)=>r(x+a*s,y+b*s,w*s,h*s,c);
    q(-20,-19,40,20,"#493238");
    for(let j=0;j<5;j++){q(-19,-17+j*4,38,3,j%2?"#795348":"#896052");q(-18,-17+j*4,3,3,"#b17a60");}
    for(let j=0;j<9;j++){q(-3-j*2,-34+j*2,6+j*4,3,"#3e3441");q(-3-j*2,-35+j*2,6+j*4,2,j%2?"#a6bbd0":"#c3d1df");}
    q(10,-34,5,10,"#65545a");q(9,-35,7,2,"#a5afbf");
    q(-4,-12,8,13,"#352b32");q(-3,-11,6,12,"#62433b");
    const glow=Math.sin(t*.8+x)>-.5?"#f8c571":"#d89851";
    for(const xx of [-15,8]){q(xx,-14,7,8,"#352c35");q(xx+1,-13,5,6,glow);q(xx+3,-13,1,6,"#795344");q(xx+1,-10,5,1,"#795344");}
    for(let i=0;i<5;i++){const p=(t*.16+i/5)%1;const sx=x+12*s+p*15*s+Math.sin(p*5)*3*s,sy=y-36*s-p*20*s;r(sx,sy,(2+p*4)*s,(2+p*3)*s,"rgba(170,186,202,"+(0.4*(1-p))+")");}
  }
  function draw(t){
    for(let y=0;y<H;y+=3){const f=y/H;r(0,y,W,3, f<.2?"#101733":f<.4?"#22294b":f<.6?"#344268":"#26334b");}
    for(let i=0;i<180;i++){const x=hash(i,1)*W,y=hash(i,2)*100;const lit=Math.sin(t*.7+i)>0; r(x,y,lit?2:1,1,lit?"#b7c8dd":"#667caa");}
    for(let layer=0;layer<3;layer++){
      for(let x=0;x<W;x+=3){
        const y=65+layer*24+Math.sin(x/(22+layer*8)+layer)*12+Math.sin(x/11+layer)*5;
        r(x,y,3,H-y,["#39476b","#303d5a","#273850"][layer]);
        r(x,y,3,3,hash(x,layer)>.5?"#899ab7":"#7184a7");
      }
    }
    for(let i=0;i<110;i++){let x=hash(i,4)*W,y=135+hash(i,5)*45;tree(x,y,13+hash(i,6)*19,"#243e48");}
    // A frozen river between the terraces.
    for(let y=150;y<H;y+=3){
      const center=265+Math.sin(y/19)*15, half=(y-143)*.42;
      r(center-half,y,half*2,3,"#405c78");
      for(let j=0;j<5;j++){const x=center-half+hash(y,j)*half*2;r(x,y,3+hash(j,y)*7,1,j%2?"#83a5bf":"#5e829f");}
    }
    // Terraced cliffs, snow and exposed stone.
    for(let x=0;x<W;x+=4){
      const y=183+Math.round(12*Math.sin(x/46)+5*Math.sin(x/17));
      r(x,y,4,H-y,"#41435a");r(x,y,4,5,"#aebfd4");r(x,y+5,4,3,"#7c93b2");
      for(let yy=y+9;yy<H;yy+=5)r(x,yy,4,3,["#51536c","#36394d","#626079"][Math.floor(hash(x,yy)*3)]);
    }
    cabin(63,184,1.05,t);cabin(222,178,.72,t);cabin(371,188,1.12,t);
    for(const [x,y] of [[30,190],[108,187],[196,181],[249,181],[335,191],[411,190]]){
      r(x,y-13,2,14,"#765445");r(x-3,y-16,8,6,"#332f3b");
      r(x-2,y-15,6,4,Math.sin(t*1.7+x)>0?"#ffd28a":"#d49b58");
    }
    // Timber footbridge with snow on its rails.
    for(let x=252;x<297;x+=4){const y=176-Math.round(Math.sin((x-252)/45*Math.PI)*4);
      r(x,y,4,4,"#795744");r(x,y,3,1,"#c1a080");r(x,y-7,4,2,"#8c6651");r(x,y-8,4,1,"#b7c9d9");
      if(x%3===0)r(x,y-7,2,8,"#684b40");
    }
    for(let i=0;i<26;i++){const x=hash(i,12)*W;if((x>25&&x<100)||(x>195&&x<250)||(x>330&&x<410))continue;tree(x,195+hash(i,13)*15,15+hash(i,14)*22,"#34564e");}
    for(let i=0;i<110;i++){const x=hash(i,17)*W,y=215+hash(i,18)*55;r(x,y,2,2,hash(i,19)>.5?"#77758a":"#55546c");}
    for(let i=0;i<45;i++){const x=(hash(i,21)*W+t*(2+hash(i,22)*3))%W,y=(hash(i,23)*H+t*5)%H;r(x,y,2,2,"#c2d1e2");}
  }
  let last=-1;
  function frame(ms){const tick=Math.floor(ms/120);if(tick!==last){draw(tick*.12);last=tick;}if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!document.hidden)requestAnimationFrame(frame);}
  draw(0);requestAnimationFrame(frame);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)requestAnimationFrame(frame);});
})();
