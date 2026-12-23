"""Train a compact action-value network on simulated village needs."""
import os
os.environ["OPENBLAS_NUM_THREADS"]="2"
import json,time
from pathlib import Path
import numpy as np
rng=np.random.default_rng(20261223)
labels=["extinguish","repair","water","plant","cook","rest","chat","build","light","explore"]
# Inputs: fire, damage, dryness, plants, food shortage, fatigue, loneliness,
# wood, light shortage, curiosity, nearby help, skill, distance, recent failure.
def examples(n):
 x=rng.random((n,14),dtype=np.float32)
 x[:,0]=(x[:,0]>.83)*x[:,0]
 x[:,1]=(x[:,1]>.6)*x[:,1]
 f,d,dry,plants,food,tired,lonely,wood,dark,cur,help,skill,dist,fail=x.T
 y=np.stack([4*f,2*d*(.5+wood*.5),1.5*dry*plants,
   .8*(1-plants)*wood,1.8*food,1.7*tired,1.1*lonely,
   .9*wood*(1-d),1.1*dark,.7*cur],axis=1)
 y+=skill[:,None]*.08-dist[:,None]*.25-fail[:,None]*.15
 return x,y.astype(np.float32)
x,y=examples(32768);xt,yt=examples(4096)
A=rng.normal(0,.15,(14,128)).astype("float32");C=np.zeros(128,np.float32)
B=rng.normal(0,.15,(128,10)).astype("float32");D=np.zeros(10,np.float32)
params=[A,C,B,D];m=[np.zeros_like(p) for p in params];v=[np.zeros_like(p) for p in params];step=0
for epoch in range(130):
 for ids in np.array_split(rng.permutation(len(x)),64):
  h=np.tanh(x[ids]@A+C);e=(h@B+D-y[ids])/len(ids)
  dh=(e@B.T)*(1-h*h)
  for i,(p,g) in enumerate(zip(params,[x[ids].T@dh,dh.sum(0),h.T@e,e.sum(0)])):
   if i==0:step+=1
   m[i]*=.9;m[i]+=.1*g;v[i]*=.999;v[i]+=.001*g*g
   p-=.003*(1-.8*epoch/130)*(m[i]/(1-.9**step))/(np.sqrt(v[i]/(1-.999**step))+1e-8)
pred=np.tanh(xt@A+C)@B+D
print("Validation MSE",float(np.mean((pred-yt)**2)),"top action",float(np.mean(pred.argmax(1)==yt.argmax(1))))
model=dict(labels=labels,a=A.T.round(6).tolist(),c=C.round(6).tolist(),b=B.T.round(6).tolist(),d=D.round(6).tolist())
Path("village-values.js").write_text("(function(root,factory){if(typeof module===\"object\"&&module.exports)module.exports=factory();else root.VillageValues=factory();})(globalThis,function(){return "+json.dumps(model,separators=(",",":"))+";});\n",encoding="utf-8")
