(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillagePlanner=factory();})(globalThis,function(){
  // A bounded plan uses simulator actions only. No generated JavaScript is executed.
  function plan(text,director){
    if(/\b(no|nunca|tampoco|simula que no)\b/i.test(text))return null;
    const parts=String(text).split(/\s+(?:y luego|luego|despu[eé]s|a continuaci[oó]n)\s+/i);
    if(parts.length>5)return null;
    const orders=parts.map(s=>director.parse(s));
    if(orders.some(o=>!o||["help","status","sequence"].includes(o.type)))return null;
    return orders.length===1?orders[0]:{type:"sequence",orders,line:"Ejecutaré los pasos en orden."};
  }
  function rescue(places){
    const orders=[];
    if(places.some(s=>s.fire>0))orders.push({type:"extinguish",all:true,line:"Apagaré los incendios."});
    if(places.some(s=>s.damage>0||s.fire>0))orders.push({type:"repair",all:true,line:"Prepararé las reparaciones."});
    return orders.length?{type:"sequence",orders,line:"Coordinaré el rescate."}:null;
  }
  return {plan,rescue};
});
