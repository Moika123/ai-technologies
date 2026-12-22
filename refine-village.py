"""Refine output weights on simulated situations, keeping the feature layer fixed."""
import os
os.environ["OPENBLAS_NUM_THREADS"]="4"
os.environ["OMP_NUM_THREADS"]="4"
import argparse,subprocess,time
import numpy as np
from village_weights import load,save
p=argparse.ArgumentParser()
p.add_argument("--input",default="village-brain.bin")
p.add_argument("--output",default="village-brain-refined.bin")
p.add_argument("--steps",type=int,default=32)
a=p.parse_args()
start=time.perf_counter()
A,W,C,D=load(a.input)
I,H=A.shape;O=W.shape[1];B=16
raw=subprocess.check_output(["node","village-examples.cjs",str((a.steps+4)*B)])
samples=np.frombuffer(raw,dtype="<f4").reshape(-1,I+O)
test=samples[-4*B:]
def error():
    pred=np.tanh(test[:,:I]@A+C)@W+D
    return float(np.mean((pred-test[:,I:])**2))
before=error()
for i in range(a.steps):
    batch=samples[i*B:(i+1)*B]
    h=np.tanh(batch[:,:I]@A+C)
    err=np.clip(h@W+D-batch[:,I:],-1,1)
    lr=np.float32(.2/H*(1-.5*i/max(1,a.steps)))
    W-=lr*(h.T@err)/B
    D-=lr*err.mean(axis=0)
after=error()
print(f"Output refinement: {before:.6f} -> {after:.6f} MSE, {a.steps} batches, {time.perf_counter()-start:.1f}s",flush=True)
if after<=before: save(a.output,A,W,C,D)
else: raise SystemExit("Validation worsened; original retained.")
