"""Train a compact behavior network against the simulator's target function."""
import os
os.environ["OPENBLAS_NUM_THREADS"]="2"
os.environ["OMP_NUM_THREADS"]="2"
import subprocess, argparse, time
import numpy as np
from village_weights import save
p=argparse.ArgumentParser()
p.add_argument("--epochs",type=int,default=100)
p.add_argument("--output",default="village-behavior.bin")
a=p.parse_args()
start=time.perf_counter()
raw=subprocess.check_output(["node","village-examples.cjs","8256"])
data=np.frombuffer(raw,dtype="<f4").reshape(-1,188)
train=data[:8192]; test=data[8192:]
rng=np.random.default_rng(81)
I,O,H=112,76,64
A=rng.normal(0,.08,(I,H)).astype("float32")
W=rng.normal(0,.08,(H,O)).astype("float32")
C=np.zeros(H,np.float32);D=np.zeros(O,np.float32)
params=[A,W,C,D]
m=[np.zeros_like(v) for v in params];v=[np.zeros_like(z) for z in params]
step=0
def loss(x):
 return float(np.mean((np.tanh(x[:,:I]@A+C)@W+D-x[:,I:])**2))
for epoch in range(a.epochs):
 for idx in np.array_split(rng.permutation(len(train)),32):
  b=train[idx]; x=b[:,:I]; y=b[:,I:]
  h=np.tanh(x@A+C); err=(h@W+D-y)/len(x)
  dh=(err@W.T)*(1-h*h)
  grads=[x.T@dh,h.T@err,dh.sum(axis=0),err.sum(axis=0)]
  step+=1
  lr=.003*(1-.8*epoch/max(1,a.epochs))
  for j,(param,g) in enumerate(zip(params,grads)):
   m[j]*=.9;m[j]+=.1*g;v[j]*=.999;v[j]+=.001*g*g
   param-=lr*(m[j]/(1-.9**step))/(np.sqrt(v[j]/(1-.999**step))+1e-8)
print(f"Validation MSE {loss(test):.6f}; train {loss(train):.6f}; {time.perf_counter()-start:.1f}s")
save(a.output,A,W,C,D)
