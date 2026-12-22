(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.VillageWeights=factory();})(globalThis,function(){
  function decode(buffer){
    const view=new DataView(buffer);
    if(view.getUint32(0,true)!==0x31524256)throw Error("Formato de red incorrecto");
    const H=view.getUint32(4,true),I=view.getUint32(8,true),O=view.getUint32(12,true);
    if(H!==149976||I!==112||O!==76||buffer.byteLength!==32+2*(H*I+O*H+H+O))throw Error("Dimensiones de red incorrectas");
    let offset=32;
    function read(n,g){
      const scale=view.getFloat32(16+4*g,true),out=new Float32Array(n);
      for(let i=0;i<n;i++,offset+=2)out[i]=view.getInt16(offset,true)*scale;
      return out;
    }
    const A=read(H*I,0),B=read(O*H,1),c=read(H,2),d=read(O,3);
    return {a:Array.from({length:H},(_,i)=>A.subarray(i*I,(i+1)*I)),
      b:Array.from({length:O},(_,i)=>B.subarray(i*H,(i+1)*H)),c,d};
  }
  return {decode};
});
