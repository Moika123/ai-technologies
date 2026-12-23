"""Train a small Spanish village intent classifier, with held-out paraphrases."""
import os
os.environ["OPENBLAS_NUM_THREADS"]="2"
import json, re, unicodedata
import numpy as np
from pathlib import Path
groups={
"fire":["quema la casa","incendia las casas","prende fuego a la cabaña","haz que arda la casa"],
"blast":["explota la casa","provoca una explosión","haz explotar la cabaña","crea una explosión en casa"],
"repair":["repara las casas","arregla la cabaña","reconstruye la casa","arregla los daños"],
"extinguish":["apaga los incendios","extingue el fuego","quita las llamas","apaga el fuego"],
"garden":["riega las plantas","planta flores","riega el jardín","cuida los jardines"],
"meal":["reúne a todos a comer","prepara una comida","organiza un banquete","que todos almuercen"],
"gather":["reúne a los vecinos","junta a todos","congrega a la gente","reúne a los habitantes"],
"day":["haz de día","que salga el sol","pon el amanecer","cambia a día"],
"night":["haz de noche","que salga la luna","oscurece el cielo","cambia a noche"],
"snow":["haz que nieve","quiero nieve","que caiga nieve","pon una nevada"],
"clear":["despeja el cielo","para la nieve","quita la nevada","pon el cielo despejado"],
"lights":["enciende las luces","ilumina el pueblo","prende las luces","aumenta la iluminación"],
"status":["cuantas casas hay","que pasa en el pueblo","cuantos incendios hay","que hacen los habitantes"],
"help":["que puedes hacer","ayuda","que sabes hacer","cuales son los comandos"],
"unknown":["hola como estas","cuentame un chiste","que hora es","habla conmigo"]}
prefix=["","por favor ","quiero que ","puedes ","haz que ","ahora ","necesito que "]
suffix=[""," por favor"," en el pueblo"," ahora"," en la villa"]
def words(s):
 return re.findall(r"[a-z]+|\d+",unicodedata.normalize("NFD",s.lower()).encode("ascii","ignore").decode())
train=[];test=[]
for label,phrases in groups.items():
 for j,phrase in enumerate(phrases):
  for pre in prefix:
   for post in suffix:
    (test if j==3 else train).append((pre+phrase+post,label))
vocab=sorted(set(w for s,_ in train for w in words(s) if not w.isdigit()))
def encode(rows):
 x=np.zeros((len(rows),len(vocab)),np.float32)
 for i,(s,_) in enumerate(rows):
  for w in words(s):
   if w in vocab:x[i,vocab.index(w)]=1
 return x,np.array([list(groups).index(y) for _,y in rows])
x,y=encode(train);xt,yt=encode(test)
rng=np.random.default_rng(42);H=48;N=len(groups)
A=rng.normal(0,.12,(len(vocab),H)).astype("float32");C=np.zeros(H,np.float32)
B=rng.normal(0,.12,(H,N)).astype("float32");D=np.zeros(N,np.float32)
params=[A,C,B,D];m=[np.zeros_like(p) for p in params];v=[np.zeros_like(p) for p in params];step=0
for epoch in range(140):
 for ids in np.array_split(rng.permutation(len(x)),24):
  h=np.tanh(x[ids]@A+C);z=h@B+D;z-=z.max(axis=1,keepdims=True)
  e=np.exp(z);e/=e.sum(axis=1,keepdims=True);e[np.arange(len(ids)),y[ids]]-=1;e/=len(ids)
  dh=(e@B.T)*(1-h*h);grads=[x[ids].T@dh,dh.sum(axis=0),h.T@e,e.sum(axis=0)]
  step+=1
  for i,(p,g) in enumerate(zip(params,grads)):
   m[i]*=.9;m[i]+=.1*g;v[i]*=.999;v[i]+=.001*g*g
   p-=.003*(m[i]/(1-.9**step))/(np.sqrt(v[i]/(1-.999**step))+1e-8)
pred=(np.tanh(xt@A+C)@B+D).argmax(axis=1)
model=dict(vocab=vocab,labels=list(groups),a=A.T.round(5).tolist(),c=C.round(5).tolist(),b=B.T.round(5).tolist(),d=D.round(5).tolist())
Path("village-intent-model.js").write_text("globalThis.VillageIntentModel="+json.dumps(model,separators=(",",":"))+";\n",encoding="utf-8")
print(f"Intentos reservados: {len(test)}, precisión {(pred==yt).mean():.1%}; entrenamiento {len(train)}")
