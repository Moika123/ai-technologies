(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillagePolicy=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
  const actions=["walk","eat","build","chat","play","rest","decorate","dance","visit","home","gift","receive","hang","sing"];
  function targets(x){
    const [h,f,s,fest,so,en,cr,du,crowd,home,tree,n]=x;
    return [
      .25+.35*en+.18*n-.15*f,
      .12+.95*h-.15*f,
      .12+.45*du+.25*en+.15*n-.2*f,
      .1+.55*s+.32*so-.3*crowd,
      .12+.45*en+.3*n-.25*f,
      .08+.95*f-.18*en,
      .1+.48*fest+.3*cr-.15*tree,
      .08+.4*fest+.3*en+.2*so,
      .1+.48*s+.24*so-.15*home,
      .08+.5*f+.3*home,
      .1+.43*so+.25*fest-.18*crowd,
      .1+.38*s+.25*n,
      .1+.45*fest+.3*du-.15*tree,
      .1+.4*fest+.3*so+.15*en
    ];
  }
  function infer(brain,x){
    const h=brain.a.map((w,j)=>Math.tanh(brain.c[j]+w.reduce((s,v,k)=>s+v*x[k],0)));
    return brain.b.map((w,j)=>brain.d[j]+w.reduce((s,v,k)=>s+v*h[k],0));
  }
  return {actions,targets,infer};
});
