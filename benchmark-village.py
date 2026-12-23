import os
os.environ["OPENBLAS_NUM_THREADS"]="2"
import subprocess,time,numpy as np
from village_weights import load
raw=subprocess.check_output(["node","village-examples.cjs","8256"])
data=np.frombuffer(raw,dtype="<f4").reshape(-1,188)[-64:]
x,y=data[:,:112],data[:,112:]
import sys
for path in (sys.argv[1:] or ["village-behavior.bin"]):
 start=time.perf_counter()
 A,W,C,D=load(path)
 loadtime=time.perf_counter()-start
 start=time.perf_counter()
 pred=np.tanh(x@A+C)@W+D
 print(path, "hidden",A.shape[1],"MSE",float(np.mean((pred-y)**2)),
       "load",round(loadtime,3),"inference 64",round(time.perf_counter()-start,3))
 del A,W,C,D
