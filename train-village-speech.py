import json,subprocess
from pathlib import Path
import numpy as np
raw=subprocess.check_output(["node","-e","process.stdout.write(JSON.stringify(require('./village-speech').corpus()))"])
rows=json.loads(raw)
import re
def tokens(s):return re.sub(r"[¡!¿?,.]", "",s.lower()).split()
vocab=["<s>","</s>"]+sorted(set(w for r in rows for w in tokens(r["text"])))
tasks=sorted(set(r["task"] for r in rows))
pairs=[]
for r in rows:
 seq=[0]+[vocab.index(w) for w in tokens(r["text"])]+[1]
 pairs.extend((tasks.index(r["task"]),a,b) for a,b in zip(seq,seq[1:]))
rng=np.random.default_rng(42);N=len(vocab);D=24
emb=rng.normal(0,.1,(N,D));out=rng.normal(0,.1,(N,D));ctx=rng.normal(0,.1,(len(tasks),D));bias=np.zeros(N)
for epoch in range(100):
 for i in rng.permutation(len(pairs)):
  task,prev,nxt=pairs[i]
  h=np.tanh(emb[prev]+ctx[task]);z=out@h+bias;z-=z.max()
  prob=np.exp(z);prob/=prob.sum();prob[nxt]-=1
  dh=(out.T@prob)*(1-h*h);lr=.025
  out-=lr*prob[:,None]*h[None,:];bias-=lr*prob
  emb[prev]-=lr*dh;ctx[task]-=lr*dh
model={"vocab":vocab,"emb":emb.round(5).tolist(),"out":out.round(5).tolist(),"bias":bias.round(5).tolist(),"context":{t:ctx[i].round(5).tolist() for i,t in enumerate(tasks)}}
Path("village-language-model.js").write_text("globalThis.VillageLanguageModel="+json.dumps(model,separators=(",",":"))+";\n",encoding="utf-8")
print(len(pairs),"pares de palabras entrenados")
