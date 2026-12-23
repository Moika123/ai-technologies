(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillageIntent=factory();})(globalThis,function(){
  const words=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").match(/[a-z]+|\d+/g)||[];
  function features(text,vocab){
    const out=new Array(vocab.length).fill(0);
    for(const w of words(text)){const i=vocab.indexOf(w);if(i>=0)out[i]=1;}
    return out;
  }
  function predict(text,model){
    const x=features(text,model.vocab);
    const h=model.a.map((row,i)=>Math.tanh(row.reduce((s,w,j)=>s+w*x[j],model.c[i])));
    const z=model.b.map((row,i)=>row.reduce((s,w,j)=>s+w*h[j],model.d[i]));
    const max=Math.max(...z),p=z.map(v=>Math.exp(v-max)),sum=p.reduce((a,b)=>a+b,0);
    const best=p.indexOf(Math.max(...p));
    return {intent:model.labels[best],confidence:p[best]/sum};
  }
  function suggest(text,model,director){
    const clean=words(text).join(" ");
    if(/\b(no|nunca|tampoco|por que|como|cuanto|cuantos|cuantas|que pasa|quien)\b/.test(clean))return null;
    const {intent,confidence}=predict(text,model);
    if(confidence<.98||["unknown","status","help"].includes(intent))return null;
    const canonical={fire:"quema casa",blast:"explota casa",repair:"repara las casas",
      extinguish:"apaga todos los incendios",garden:"riega casa",meal:"reúne a todos a comer",
      gather:"reúne a los vecinos",day:"haz de día",night:"haz de noche",snow:"haz que nieve",
      clear:"despeja el cielo",lights:"enciende las luces"};
    if(!canonical[intent])return null;
    const number=clean.match(/\b(?:casa|cabana) (\d+)\b/);
    const target=number?" "+number[1]:/\b(todos|todas)\b/.test(clean)?" todas":"";
    return director.parse(canonical[intent]+(["fire","blast","garden"].includes(intent)?target:""));
  }
  return {words,features,predict,suggest};
});
