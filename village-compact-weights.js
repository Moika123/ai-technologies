(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.CompactVillageWeights=factory();})(globalThis,function(){
  function decode(buffer){
    const v=new DataView(buffer);
    if(v.byteLength<32||v.getUint32(0,true)!==0x31524256)throw Error("Formato incorrecto");
    const H=v.getUint32(4,true),I=v.getUint32(8,true),O=v.getUint32(12,true);
    if(H!==64||I!==112||O!==76||v.byteLength!==32+2*(H*I+O*H+H+O))throw Error("Dimensiones incorrectas");
    let offset=32;
    function read(n,g){
      const scale=v.getFloat32(16+4*g,true),a=new Float32Array(n);
      for(let i=0;i<n;i++,offset+=2)a[i]=v.getInt16(offset,true)*scale;
      return a;
    }
    const A=read(H*I,0),B=read(O*H,1),c=read(H,2),d=read(O,3);
    return {a:Array.from({length:H},(_,i)=>A.subarray(i*I,(i+1)*I)),
      b:Array.from({length:O},(_,i)=>B.subarray(i*H,(i+1)*H)),c,d};
  }
  return {decode};
});
